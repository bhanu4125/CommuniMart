import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { addToCartSchema, CartService, updateCartQtySchema } from './cart.service';

export class CartController {
  static async getCart(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const cart = await CartService.getCart(req.user._id.toString());
      res.json({ success: true, data: cart });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async addItem(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const parsed = addToCartSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, message: parsed.error.issues[0].message });
        return;
      }
      const cart = await CartService.addItem(
        req.user._id.toString(),
        parsed.data.productId,
        parsed.data.quantity
      );
      res.status(201).json({ success: true, data: cart });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async updateQuantity(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const parsed = updateCartQtySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, message: parsed.error.issues[0].message });
        return;
      }
      const cart = await CartService.updateQuantity(
        req.user._id.toString(),
        req.params.productId as string,
        parsed.data.quantity
      );
      res.json({ success: true, data: cart });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async removeItem(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const cart = await CartService.removeItem(
        req.user._id.toString(),
        req.params.productId as string
      );
      res.json({ success: true, data: cart });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
