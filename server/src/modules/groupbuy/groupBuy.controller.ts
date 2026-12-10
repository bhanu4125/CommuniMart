import { Request, Response } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { GroupBuy } from '../../models/GroupBuy';
import { evaluateGroupBuyPricing } from './tierPricing';
import { createGroupBuySchema, GroupBuyService, joinGroupBuySchema } from './groupBuy.service';

export class GroupBuyController {
  static async list(req: Request, res: Response): Promise<void> {
    try {
      const communityId =
        typeof req.query.communityId === 'string' ? req.query.communityId : undefined;
      const pools = await GroupBuyService.listPools(communityId);
      res.json({ success: true, count: pools.length, data: pools });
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
      const parsed = createGroupBuySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, message: parsed.error.issues[0].message });
        return;
      }
      const pool = await GroupBuyService.createPool(req.user._id.toString(), parsed.data);
      res.status(201).json({ success: true, data: pool });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async join(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const parsed = joinGroupBuySchema.safeParse(req.body || {});
      if (!parsed.success) {
        res.status(400).json({ success: false, message: parsed.error.issues[0].message });
        return;
      }
      const pool = await GroupBuyService.joinPool(
        req.user._id.toString(),
        req.params.id as string,
        parsed.data.units
      );
      res.json({ success: true, data: pool });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async getPricing(req: Request, res: Response): Promise<void> {
    try {
      const pool = await GroupBuy.findById(req.params.id).lean();
      if (!pool) {
        res.status(404).json({ success: false, message: 'Group-buy pool not found' });
        return;
      }
      const pricing = evaluateGroupBuyPricing({
        basePrice: pool.basePrice,
        currentUnits: pool.currentUnits,
        targetUnits: pool.targetUnits,
        tiers: pool.tiers
      });
      res.json({ success: true, data: pricing });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
