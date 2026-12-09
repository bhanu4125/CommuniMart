import { z } from 'zod';
import { Product } from '../../models/Product';
import { User } from '../../models/User';

export const addToCartSchema = z.object({
  productId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid productId'),
  quantity: z.number().int().min(1).max(50).default(1)
});

export const updateCartQtySchema = z.object({
  quantity: z.number().int().min(0).max(50)
});

export interface CartEntry {
  product: any;
  quantity: number;
  lineTotal: number;
}

const userCartQuantities = new Map<string, Map<string, number>>();

export class CartService {
  static async getCart(userId: string) {
    const user = await User.findById(userId).select('cart');
    if (!user) throw new Error('User not found');

    const ids = user.cart.map((id) => id.toString());
    if (ids.length === 0) {
      return { items: [], subtotal: 0, itemCount: 0 };
    }

    const products = await Product.find({
      _id: { $in: ids },
      deletedAt: null,
      status: { $nin: ['archived', 'sold', 'draft'] }
    }).lean();

    const qtyMap = userCartQuantities.get(userId) || new Map<string, number>();
    const byId = new Map(products.map((p: any) => [p._id.toString(), p]));

    const items: CartEntry[] = ids
      .map((id) => {
        const product = byId.get(id);
        if (!product) return null;
        const quantity = qtyMap.get(id) || 1;
        return {
          product,
          quantity,
          lineTotal: Number(product.price || 0) * quantity
        };
      })
      .filter((entry): entry is CartEntry => Boolean(entry));

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    return { items, subtotal, itemCount };
  }

  static async addItem(userId: string, productId: string, quantity = 1) {
    const product = await Product.findOne({
      _id: productId,
      deletedAt: null,
      available: true,
      status: { $nin: ['archived', 'sold', 'draft'] }
    });
    if (!product) throw new Error('Product not found or unavailable');
    if (product.seller.toString() === userId) {
      throw new Error('You cannot add your own listing to cart');
    }

    await User.findByIdAndUpdate(userId, { $addToSet: { cart: productId } });
    if (!userCartQuantities.has(userId)) {
      userCartQuantities.set(userId, new Map());
    }
    const qtyMap = userCartQuantities.get(userId)!;
    qtyMap.set(productId, Math.min(50, (qtyMap.get(productId) || 0) + quantity));

    return this.getCart(userId);
  }

  static async updateQuantity(userId: string, productId: string, quantity: number) {
    if (quantity === 0) {
      return this.removeItem(userId, productId);
    }

    const product = await Product.findOne({
      _id: productId,
      deletedAt: null,
      available: true
    });
    if (!product) throw new Error('Product not found or unavailable');

    await User.findByIdAndUpdate(userId, { $addToSet: { cart: productId } });
    if (!userCartQuantities.has(userId)) {
      userCartQuantities.set(userId, new Map());
    }
    userCartQuantities.get(userId)!.set(productId, quantity);

    return this.getCart(userId);
  }

  static async removeItem(userId: string, productId: string) {
    await User.findByIdAndUpdate(userId, { $pull: { cart: productId } });
    userCartQuantities.get(userId)?.delete(productId);
    return this.getCart(userId);
  }
}
