import { Order } from '../../models/Order';
import { Product } from '../../models/Product';
import { User } from '../../models/User';
import { Offer } from '../../models/Offer';
import { NotificationService } from '../notifications/notification.service';
import { logger } from '../../utils/logger';
import { OrderStatus, HandoverOption, PaymentMethod } from '../../types';

export class OrderService {
  static async createOrder(data: {
    productId: string;
    buyerId: string;
    paymentMethod: PaymentMethod;
    handoverOption: HandoverOption;
    handoverNote?: string;
    requestedDates?: { startDate?: Date; endDate?: Date };
    offerId?: string;
  }) {
    const product = await Product.findOne({
      _id: data.productId,
      deletedAt: null,
      status: { $nin: ['sold', 'archived', 'draft'] }
    }).populate('seller');
    if (!product) throw new Error('Product not found');
    if (!product.available) throw new Error('This item is no longer available');

    if (product.seller._id.toString() === data.buyerId) {
      throw new Error('You cannot purchase or rent your own listing');
    }

    const acceptedOffer = data.offerId
      ? await Offer.findOne({
          _id: data.offerId,
          product: product._id,
          buyer: data.buyerId,
          seller: product.seller._id,
          status: 'accepted',
          order: { $exists: false }
        })
      : null;
    if (data.offerId && !acceptedOffer) {
      throw new Error('Accepted offer not found or already used');
    }

    const reservedProduct = await Product.findOneAndUpdate(
      {
        _id: product._id,
        available: true,
        deletedAt: null,
        status: { $nin: ['sold', 'archived', 'draft'] }
      },
      { $set: { available: false } },
      { new: true }
    );
    if (!reservedProduct) throw new Error('This item is no longer available');

    const upiRef = `CM-ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    let order;
    try {
      order = await Order.create({
        product: product._id,
        buyer: data.buyerId,
        seller: product.seller._id,
        status: 'Requested',
        paymentMethod: data.paymentMethod,
        paymentStatus: 'pending',
        handoverOption: data.handoverOption,
        handoverNote: data.handoverNote || '',
        totalAmount: acceptedOffer?.acceptedAmount ?? product.price,
        offer: acceptedOffer?._id,
        upiReference: upiRef,
        requestedDates: data.requestedDates,
        timeline: [
          {
            status: 'Requested',
            timestamp: new Date(),
            note: `Order placed via ${data.handoverOption} using ${data.paymentMethod}`
          }
        ]
      });
    } catch (error) {
      await Product.findOneAndUpdate(
        { _id: product._id, deletedAt: null, status: { $nin: ['sold', 'archived'] } },
        { $set: { available: true } }
      );
      throw error;
    }

    if (acceptedOffer) {
      const updatedOffer = await Offer.findOneAndUpdate(
        { _id: acceptedOffer._id, status: 'accepted', order: { $exists: false } },
        { $set: { status: 'fulfilled', order: order._id } },
        { new: true }
      );
      if (!updatedOffer) {
        await Order.findByIdAndDelete(order._id);
        await Product.findOneAndUpdate(
          { _id: product._id, deletedAt: null, status: { $nin: ['sold', 'archived'] } },
          { $set: { available: true } }
        );
        throw new Error('Accepted offer changed before the order was saved');
      }
    }

    try {
      await NotificationService.create({
        recipient: product.seller._id.toString(),
        actor: data.buyerId,
        type: 'order',
        title: 'New order request',
        body: `A neighbor requested ${product.title.slice(0, 100)}`,
        resourceType: 'order',
        resourceId: order._id.toString()
      });
    } catch (error) {
      logger.error('notification_create_failed', {
        type: 'order',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
    try {
      await User.updateOne({ _id: data.buyerId }, { $pull: { cart: product._id } });
    } catch (error) {
      logger.error('cart_cleanup_failed', {
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    return Order.findById(order._id)
      .populate('product')
      .populate('buyer', 'name email phone block flatNumber hideFlatNumber avatar upiId')
      .populate('seller', 'name email phone block flatNumber hideFlatNumber avatar upiId');
  }

  static async updateOrderStatus(
    userId: string,
    orderId: string,
    newStatus: OrderStatus,
    note?: string,
    userRole?: string
  ) {
    const order = await Order.findById(orderId);
    if (!order) throw new Error('Order not found');

    const isBuyer = order.buyer.toString() === userId;
    const isSeller = order.seller.toString() === userId;
    const isAdmin = userRole === 'committee_admin';

    if (!isBuyer && !isSeller && !isAdmin) {
      throw new Error('Unauthorized to update this order');
    }

    // Status transition validation
    const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
      Requested: ['Accepted by Neighbor', 'Cancelled'],
      'Accepted by Neighbor': ['Ready for Handover', 'Cancelled'],
      'Ready for Handover': ['Completed', 'Cancelled'],
      Completed: [],
      Cancelled: []
    };

    if (!allowedTransitions[order.status]?.includes(newStatus)) {
      throw new Error(`Invalid transition from "${order.status}" to "${newStatus}"`);
    }

    // Role-specific constraints
    if (newStatus === 'Accepted by Neighbor' && !isSeller && !isAdmin) {
      throw new Error('Only the seller can accept the order request');
    }

    if (newStatus === 'Ready for Handover' && !isSeller && !isAdmin) {
      throw new Error('Only the seller can mark the item as ready for handover');
    }

    const update: Record<string, unknown> = { status: newStatus };

    const updatedOrder = await Order.findOneAndUpdate(
      { _id: orderId, status: order.status },
      {
        $set: update,
        $push: {
          timeline: {
            status: newStatus,
            timestamp: new Date(),
            note: note || `Order updated to ${newStatus}`
          }
        }
      },
      { new: true, runValidators: true }
    );
    if (!updatedOrder) throw new Error('Order changed while the update was being processed');

    if (newStatus === 'Completed') {
      const product = await Product.findById(order.product).select('listingMode');
      if (product && product.listingMode === 'rent') {
        await Product.findOneAndUpdate(
          { _id: order.product, deletedAt: null, status: { $nin: ['sold', 'archived'] } },
          { $set: { available: true, status: 'active' } }
        );
      } else {
        await Product.findByIdAndUpdate(order.product, {
          $set: { available: false, status: 'sold' }
        });
      }
    } else if (newStatus === 'Cancelled') {
      await Product.findOneAndUpdate(
        { _id: order.product, deletedAt: null, status: { $nin: ['sold', 'archived'] } },
        { $set: { available: true, status: 'active' } }
      );
    }

    const recipientIds = isAdmin
      ? [order.buyer.toString(), order.seller.toString()]
      : [isBuyer ? order.seller.toString() : order.buyer.toString()];
    for (const recipient of recipientIds) {
      try {
        await NotificationService.create({
          recipient,
          actor: userId,
          type: 'order',
          title: 'Order status updated',
          body: `Order status changed to ${newStatus}`,
          resourceType: 'order',
          resourceId: order._id.toString()
        });
      } catch (error) {
        logger.error('notification_create_failed', {
          type: 'order',
          message: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return Order.findById(order._id)
      .populate('product')
      .populate('buyer', 'name email phone block flatNumber hideFlatNumber avatar upiId')
      .populate('seller', 'name email phone block flatNumber hideFlatNumber avatar upiId');
  }

  static async markPaymentPaid(
    userId: string,
    orderId: string,
    upiReference?: string,
    userRole?: string
  ) {
    if (
      upiReference !== undefined &&
      (typeof upiReference !== 'string' || upiReference.trim().length > 100)
    ) {
      throw new Error('UPI reference must be 100 characters or fewer');
    }

    const order = await Order.findById(orderId);
    if (!order) throw new Error('Order not found');

    if (order.seller.toString() !== userId && userRole !== 'committee_admin') {
      throw new Error('Only the seller or a committee admin can verify payment');
    }

    const updated = await Order.findOneAndUpdate(
      { _id: orderId, paymentStatus: 'pending' },
      {
        $set: { paymentStatus: 'paid', ...(upiReference ? { upiReference } : {}) },
        $push: {
          timeline: {
            status: order.status,
            timestamp: new Date(),
            note: `Payment confirmed via UPI/Escrow (Ref: ${upiReference || order.upiReference || 'not provided'})`
          }
        }
      },
      { new: true }
    );
    if (!updated) throw new Error('Payment has already been confirmed');
    return updated;
  }

  static async addReview(
    userId: string,
    orderId: string,
    rating: number,
    comment: string,
    badgesAwarded: string[] = []
  ) {
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error('Review rating must be an integer from 1 to 5');
    }
    if (typeof comment !== 'string' || comment.trim().length > 1000) {
      throw new Error('Review comment must be 1000 characters or fewer');
    }
    if (!Array.isArray(badgesAwarded) || badgesAwarded.length > 10) {
      throw new Error('Review badges are invalid');
    }

    const order = await Order.findById(orderId);
    if (!order) throw new Error('Order not found');

    if (order.buyer.toString() !== userId) {
      throw new Error('Only the buyer can review this order');
    }

    if (order.status !== 'Completed') {
      throw new Error('Only completed orders can be reviewed');
    }

    const reviewedOrder = await Order.findOneAndUpdate(
      {
        _id: orderId,
        buyer: userId,
        status: 'Completed',
        review: { $exists: false }
      },
      {
        $set: {
          review: {
            rating,
            comment: comment.trim(),
            badgesAwarded,
            createdAt: new Date()
          }
        }
      },
      { new: true }
    );

    if (!reviewedOrder) {
      throw new Error('This order has already been reviewed');
    }

    // Update seller's rating & badges
    const seller = await User.findById(order.seller);
    if (seller) {
      const newCount = (seller.ratingCount || 1) + 1;
      const newRating = Number(
        (((seller.rating || 5) * (seller.ratingCount || 1) + rating) / newCount).toFixed(1)
      );
      seller.rating = newRating;
      seller.ratingCount = newCount;

      if (badgesAwarded && badgesAwarded.length > 0) {
        const set = new Set([...(seller.badges || []), ...badgesAwarded]);
        seller.badges = Array.from(set);
      }
      await seller.save();
    }

    return reviewedOrder;
  }

  static async getOrderById(userId: string, orderId: string, userRole?: string) {
    const order = await Order.findById(orderId)
      .populate('product')
      .populate('buyer', 'name email phone block flatNumber avatar upiId role')
      .populate('seller', 'name email phone block flatNumber avatar upiId role');

    if (!order) throw new Error('Order not found');

    const isParty =
      order.buyer._id.toString() === userId ||
      order.seller._id.toString() === userId ||
      userRole === 'committee_admin';

    if (!isParty) {
      throw new Error('Unauthorized to view this order');
    }

    return order;
  }

  static async getMyOrders(userId: string) {
    const orders = await Order.find({
      $or: [{ buyer: userId }, { seller: userId }]
    })
      .populate('product')
      .populate('buyer', 'name email phone block flatNumber avatar')
      .populate('seller', 'name email phone block flatNumber avatar upiId')
      .sort({ createdAt: -1 });

    return orders;
  }

  static async cancelOrder(userId: string, orderId: string, reason?: string, userRole?: string) {
    const order = await Order.findById(orderId);
    if (!order) throw new Error('Order not found');

    const isBuyer = order.buyer.toString() === userId;
    const isSeller = order.seller.toString() === userId;
    const isAdmin = userRole === 'committee_admin';

    if (!isBuyer && !isSeller && !isAdmin) {
      throw new Error('Unauthorized to cancel this order');
    }

    if (order.status === 'Completed' || order.status === 'Cancelled') {
      throw new Error(`Order cannot be cancelled once ${order.status}`);
    }

    const cancelled = await Order.findOneAndUpdate(
      {
        _id: orderId,
        status: { $in: ['Requested', 'Accepted by Neighbor', 'Ready for Handover'] }
      },
      {
        $set: { status: 'Cancelled' },
        $push: {
          timeline: {
            status: 'Cancelled',
            timestamp: new Date(),
            note: reason?.trim() || 'Order cancelled by participant'
          }
        }
      },
      { new: true }
    );

    if (!cancelled) {
      throw new Error('Order status changed concurrently and could not be cancelled');
    }

    const restoreQty = Math.max(1, (order as any).quantity ?? 1);
    await Product.findOneAndUpdate(
      { _id: order.product, deletedAt: null, status: { $nin: ['sold', 'archived'] } },
      {
        $set: { available: true, status: 'active' },
        $inc: { stock: restoreQty }
      }
    );

    return cancelled;
  }
}
