import { Request, Response } from 'express';
import { CategoryService } from './category.service';

export class CategoryController {
  static async listActive(_req: Request, res: Response): Promise<void> {
    const categories = await CategoryService.listActive();
    res.json({ success: true, count: categories.length, data: categories });
  }

  static async listAll(_req: Request, res: Response): Promise<void> {
    const categories = await CategoryService.listAll();
    res.json({ success: true, count: categories.length, data: categories });
  }

  static async create(req: Request, res: Response): Promise<void> {
    try {
      const category = await CategoryService.create(req.body);
      res.status(201).json({ success: true, data: category });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const category = await CategoryService.update(req.params.id as string, req.body);
      res.json({ success: true, data: category });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async deactivate(req: Request, res: Response): Promise<void> {
    try {
      const category = await CategoryService.deactivate(req.params.id as string);
      res.json({ success: true, data: category });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
