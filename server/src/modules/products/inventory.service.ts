import mongoose from 'mongoose';
import { Product, IProductDocument } from '../../models/Product';

export interface StockDecrementResult {
  product: IProductDocument;
  remainingStock: number;
  lowStockAlert: boolean;
}

export class InventoryService {
  static async decrementStockAtomically(
    productId: string,
    quantity: number,
    session?: mongoose.ClientSession
  ): Promise<StockDecrementResult> {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error('Quantity must be a positive integer');
    }

    const updated = await Product.findOneAndUpdate(
      {
        _id: productId,
        deletedAt: null,
        available: true,
        stock: { $gte: quantity }
      },
      { $inc: { stock: -quantity } },
      { new: true, session }
    );

    if (!updated) {
      throw new Error('Insufficient stock or product is no longer available');
    }

    const remainingStock = (updated as any).stock ?? 0;
    const threshold = (updated as any).lowStockThreshold ?? 2;

    if (remainingStock === 0 && updated.available) {
      await Product.updateOne({ _id: productId }, { $set: { available: false } }, { session });
      updated.available = false;
    }

    return {
      product: updated,
      remainingStock,
      lowStockAlert: remainingStock <= threshold
    };
  }

  static async restoreStockAtomically(
    productId: string,
    quantity: number,
    session?: mongoose.ClientSession
  ): Promise<IProductDocument | null> {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error('Quantity must be a positive integer');
    }

    return Product.findOneAndUpdate(
      { _id: productId, deletedAt: null },
      { $inc: { stock: quantity }, $set: { available: true } },
      { new: true, session }
    );
  }
}
