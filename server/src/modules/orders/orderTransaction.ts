import mongoose from 'mongoose';
import { Order } from '../../models/Order';
import { Product } from '../../models/Product';
import { HandoverOption, PaymentMethod } from '../../types';

export const runWithTransaction = async <T>(
  work: (session: mongoose.ClientSession) => Promise<T>
): Promise<T> => {
  const session = await mongoose.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
};

export interface AtomicOrderInput {
  productId: string;
  buyerId: string;
  paymentMethod: PaymentMethod;
  handoverOption: HandoverOption;
  handoverNote?: string;
}

export const createOrderAtomically = async (input: AtomicOrderInput) => {
  return runWithTransaction(async (session) => {
    const reservedProduct = await Product.findOneAndUpdate(
      {
        _id: input.productId,
        available: true,
        deletedAt: null,
        status: { $nin: ['sold', 'archived', 'draft'] }
      },
      { $set: { available: false } },
      { new: true, session }
    );

    if (!reservedProduct) {
      throw new Error('This item is no longer available');
    }

    if (reservedProduct.seller.toString() === input.buyerId) {
      throw new Error('You cannot purchase or rent your own listing');
    }

    const upiRef = `CM-ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const [created] = await Order.create(
      [
        {
          product: reservedProduct._id,
          buyer: input.buyerId,
          seller: reservedProduct.seller,
          status: 'Requested',
          paymentMethod: input.paymentMethod,
          paymentStatus: 'pending',
          handoverOption: input.handoverOption,
          handoverNote: input.handoverNote || '',
          totalAmount: reservedProduct.price,
          upiReference: upiRef,
          timeline: [
            {
              status: 'Requested',
              timestamp: new Date(),
              note: `Order placed via ${input.handoverOption} using ${input.paymentMethod}`
            }
          ]
        }
      ],
      { session }
    );

    return created;
  });
};
