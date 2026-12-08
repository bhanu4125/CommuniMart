import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { OfferService } from './offer.service';

export class OfferController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    try {
      const offers = await OfferService.listForUser(req.user._id.toString());
      res.json({ success: true, count: offers.length, data: offers });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const offer = await OfferService.create(req.user._id.toString(), req.body);
      res.status(201).json({ success: true, data: offer });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async respond(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const offer = await OfferService.respond(
        req.user._id.toString(),
        req.params.id as string,
        req.body
      );
      res.json({ success: true, data: offer });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
