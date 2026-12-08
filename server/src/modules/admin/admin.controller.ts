import { Response } from 'express';
import { AdminService } from './admin.service';
import { AuthRequest } from '../../middleware/auth';
import { z } from 'zod';

const residentUpdateSchema = z
  .object({
    verificationStatus: z.enum(['pending', 'verified', 'rejected']).optional(),
    role: z.enum(['resident', 'verified_seller', 'committee_admin']).optional(),
    badges: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
    isSuspended: z.boolean().optional()
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0);

export class AdminController {
  static async getStats(_req: AuthRequest, res: Response): Promise<void> {
    try {
      const stats = await AdminService.getCommunityStats();
      res.json({ success: true, data: stats });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getResidents(_req: AuthRequest, res: Response): Promise<void> {
    try {
      const residents = await AdminService.getResidents();
      res.json({ success: true, count: residents.length, data: residents });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateResident(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = residentUpdateSchema.safeParse(req.body);
      if (!input.success) {
        res.status(400).json({
          success: false,
          message: input.error.issues[0]?.message || 'Invalid resident update'
        });
        return;
      }
      const { verificationStatus, role, badges, isSuspended } = input.data;
      const resident = await AdminService.updateResidentStatus(
        req.params.id as string,
        verificationStatus,
        role,
        badges,
        isSuspended
      );
      res.json({ success: true, data: resident });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
