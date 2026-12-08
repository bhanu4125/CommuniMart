import { Request, Response } from 'express';

export const isValidGateCode = (code?: unknown): boolean =>
  Boolean(
    typeof code === 'string' &&
    process.env.SOCIETY_VERIFICATION_CODES?.split(',')
      .map((value) => value.trim().toUpperCase())
      .filter(Boolean)
      .includes(code.trim().toUpperCase())
  );

export const verifyGateCode = (req: Request, res: Response) => {
  const { code } = req.body;
  if (!isValidGateCode(code)) {
    res.status(400).json({ success: false, message: 'Invalid society verification pass code' });
    return;
  }
  res.json({ success: true, message: 'Society unit verification approved' });
};
