import { Request, Response } from 'express';
import { ProductQueryError, ProductService } from './product.service';
import { AuthRequest } from '../../middleware/auth';
import {
  generateSignedUploadParams,
  ImageUploadValidationError,
  saveListingImage
} from './imageUpload';
import multer from 'multer';

export class ProductController {
  static async getCart(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const products = await ProductService.getCart(req.user._id.toString());
      res.json({ success: true, count: products.length, data: products });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async addToCart(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const cart = await ProductService.addToCart(req.user._id.toString(), req.params.id as string);
      res.json({ success: true, data: cart });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async removeFromCart(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const cart = await ProductService.removeFromCart(
        req.user._id.toString(),
        req.params.id as string
      );
      res.json({ success: true, data: cart });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async getRecentlyViewed(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const products = await ProductService.getRecentlyViewed(req.user._id.toString());
      res.json({ success: true, count: products.length, data: products });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async recordRecentlyViewed(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      await ProductService.recordRecentlyViewed(req.user._id.toString(), req.params.id as string);
      res.status(204).end();
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async uploadImages(req: AuthRequest, res: Response): Promise<void> {
    try {
      const files = req.files;
      if (!Array.isArray(files) || files.length === 0) {
        res.status(400).json({ success: false, message: 'Select at least one image to upload' });
        return;
      }
      const images = [];
      for (const file of files) images.push(await saveListingImage(file));
      res.status(201).json({ success: true, data: images });
    } catch (error) {
      const status =
        error instanceof ImageUploadValidationError || error instanceof multer.MulterError
          ? 400
          : 500;
      res.status(status).json({
        success: false,
        message: status === 400 ? (error as Error).message : 'Image upload failed'
      });
    }
  }

  static async getSignedUploadUrl(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    const { folder, publicId } = req.body || {};
    const signed = generateSignedUploadParams({
      folder: typeof folder === 'string' ? folder : undefined,
      publicId: typeof publicId === 'string' ? publicId : undefined
    });
    res.json({ success: true, data: signed });
  }

  static async getWishlist(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const products = await ProductService.getWishlist(req.user._id.toString());
      res.json({
        success: true,
        count: products.length,
        data: products,
        ids: products.map((item: any) => item._id?.toString())
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async clearWishlist(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const result = await ProductService.clearWishlist(req.user._id.toString());
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async toggleWishlist(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const result = await ProductService.toggleWishlist(
        req.user._id.toString(),
        req.params.id as string
      );
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async list(req: Request, res: Response): Promise<void> {
    try {
      const { products, nextCursor } = await ProductService.listProducts(req.query as any);
      res.json({ success: true, count: products.length, data: products, nextCursor });
    } catch (error: any) {
      res.status(error instanceof ProductQueryError ? 400 : 500).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const product = await ProductService.getProductById(req.params.id as string);
      res.json({ success: true, data: product });
    } catch (error: any) {
      res.status(404).json({ success: false, message: error.message });
    }
  }

  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const product = await ProductService.createProduct(req.user._id.toString(), req.body);
      res.status(201).json({ success: true, data: product });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const updated = await ProductService.updateProduct(
        req.user._id.toString(),
        req.params.id as string,
        req.body,
        req.user.role
      );
      res.json({ success: true, data: updated });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async delete(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      await ProductService.deleteProduct(
        req.user._id.toString(),
        req.params.id as string,
        req.user.role
      );
      res.json({ success: true, message: 'Product listing removed' });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async toggleAvailability(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const product = await ProductService.toggleAvailability(
        req.user._id.toString(),
        req.params.id as string
      );
      res.json({ success: true, data: product });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async listNeighborhoodSellers(req: Request, res: Response): Promise<void> {
    try {
      const block = typeof req.query.block === 'string' ? req.query.block : undefined;
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const sellers = await ProductService.listNeighborhoodSellers({ block, category });
      res.json({ success: true, count: sellers.length, data: sellers });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
