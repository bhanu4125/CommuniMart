import { Offer } from '../../models/Offer';
import { Product } from '../../models/Product';
import { createOfferSchema, offerResponseSchema } from './offer.validation';
import { NotificationService } from '../notifications/notification.service';
import { logger } from '../../utils/logger';

const offerLifetimeMs = 7 * 24 * 60 * 60 * 1000;
const maximumOfferTurns = 10;

export class OfferService {
  static async listForUser(userId: string) {
    return Offer.find({ $or: [{ buyer: userId }, { seller: userId }] })
      .populate({
        path: 'product',
        populate: {
          path: 'seller',
          select: 'name email phone avatar block flatNumber hideFlatNumber upiId'
        }
      })
      .populate('buyer', 'name avatar block flatNumber hideFlatNumber')
      .populate('seller', 'name avatar block flatNumber hideFlatNumber')
      .sort({ updatedAt: -1 })
      .limit(100);
  }

  static async create(userId: string, data: unknown) {
    const parsed = createOfferSchema.safeParse(data);
    if (!parsed.success) throw new Error(parsed.error.issues[0].message);

    const product = await Product.findOne({
      _id: parsed.data.productId,
      available: true,
      deletedAt: null,
      status: 'active',
      listingMode: { $in: ['sell', 'rent'] }
    });
    if (!product) throw new Error('This listing is not available for offers');
    if (product.seller.toString() === userId)
      throw new Error('You cannot offer on your own listing');
    if (parsed.data.amount >= product.price) {
      throw new Error('Offer must be lower than the current listing price');
    }

    const existing = await Offer.findOne({
      product: product._id,
      buyer: userId,
      status: 'pending'
    });
    if (existing) throw new Error('You already have an active offer for this listing');

    const offer = await Offer.create({
      product: product._id,
      buyer: userId,
      seller: product.seller,
      amount: parsed.data.amount,
      status: 'pending',
      lastActor: userId,
      expiresAt: new Date(Date.now() + offerLifetimeMs),
      timeline: [
        {
          actor: userId,
          action: 'offer',
          amount: parsed.data.amount,
          message: parsed.data.message
        }
      ]
    });
    await this.notify({
      recipient: product.seller.toString(),
      actor: userId,
      title: 'New offer received',
      body: `A neighbor made an offer on ${product.title.slice(0, 100)}`,
      offerId: offer._id.toString()
    });
    return offer;
  }

  static async respond(userId: string, offerId: string, data: unknown) {
    const parsed = offerResponseSchema.safeParse(data);
    if (!parsed.success) throw new Error(parsed.error.issues[0].message);

    const offer = await Offer.findById(offerId);
    if (!offer) throw new Error('Offer not found');
    if (offer.status !== 'pending') throw new Error('This offer is no longer active');

    const isBuyer = offer.buyer.toString() === userId;
    const isSeller = offer.seller.toString() === userId;
    if (!isBuyer && !isSeller) throw new Error('You are not a participant in this offer');

    const now = new Date();
    if (offer.expiresAt <= now) {
      await Offer.findOneAndUpdate(
        { _id: offer._id, status: 'pending', expiresAt: { $lte: now } },
        { $set: { status: 'expired' } }
      );
      throw new Error('This offer has expired');
    }

    const action = parsed.data.action;
    if (action === 'withdraw' && !isBuyer) {
      throw new Error('Only the buyer can withdraw an offer');
    }
    if (action !== 'withdraw' && offer.lastActor.toString() === userId) {
      throw new Error('Wait for the other participant to respond');
    }
    if (offer.timeline.length >= maximumOfferTurns) {
      throw new Error('This offer has reached its negotiation limit');
    }

    const update: Record<string, unknown> = {
      $push: {
        timeline: {
          actor: userId,
          action,
          amount: action === 'counter' ? parsed.data.amount : offer.amount,
          message: parsed.data.message
        }
      }
    };
    const filter: Record<string, unknown> = {
      _id: offer._id,
      status: 'pending',
      expiresAt: { $gt: now }
    };

    if (action === 'withdraw') {
      Object.assign(filter, { buyer: userId });
      Object.assign(update, { $set: { status: 'withdrawn' } });
    } else {
      Object.assign(filter, { lastActor: { $ne: userId } });
      if (action === 'counter') {
        const product = await Product.findById(offer.product).select('price');
        if (!product || parsed.data.amount > product.price) {
          throw new Error('Counteroffer cannot exceed the listing price');
        }
        Object.assign(update, {
          $set: { amount: parsed.data.amount, lastActor: userId }
        });
      } else if (action === 'accept') {
        Object.assign(update, {
          $set: { status: 'accepted', acceptedAmount: offer.amount }
        });
      } else {
        Object.assign(update, { $set: { status: 'rejected' } });
      }
    }

    const updated = await Offer.findOneAndUpdate(filter, update, {
      new: true,
      runValidators: true
    })
      .populate('product')
      .populate('buyer', 'name avatar block flatNumber hideFlatNumber')
      .populate('seller', 'name avatar block flatNumber hideFlatNumber');
    if (!updated) throw new Error('Offer changed before your response was saved');
    const recipient = isBuyer ? offer.seller.toString() : offer.buyer.toString();
    const actionLabel: Record<string, string> = {
      accept: 'accepted',
      reject: 'rejected',
      withdraw: 'withdrawn',
      counter: 'countered'
    };
    await this.notify({
      recipient,
      actor: userId,
      title: 'Offer updated',
      body: `Your listing offer was ${actionLabel[action]}`,
      offerId: offer._id.toString()
    });
    return updated;
  }

  private static async notify(input: {
    recipient: string;
    actor: string;
    title: string;
    body: string;
    offerId: string;
  }): Promise<void> {
    try {
      await NotificationService.create({
        ...input,
        type: 'offer',
        resourceType: 'offer',
        resourceId: input.offerId
      });
    } catch (error) {
      logger.error('notification_create_failed', {
        type: 'offer',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}
