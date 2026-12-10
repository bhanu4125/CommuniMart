import { Request, Response } from 'express';

export const normalizeInviteCode = (code: string): string => code.trim().toUpperCase();

export const getConfiguredInviteCodes = (): string[] => {
  return (process.env.SOCIETY_VERIFICATION_CODES || '')
    .split(',')
    .map((value) => value.trim().toUpperCase())
    .filter(Boolean);
};

export const isValidGateCode = (code?: unknown): boolean => {
  if (typeof code !== 'string' || !code.trim()) {
    return false;
  }
  const configured = getConfiguredInviteCodes();
  return configured.includes(normalizeInviteCode(code));
};

export const verifyGateCode = (req: Request, res: Response): void => {
  const { code } = req.body || {};
  if (!isValidGateCode(code)) {
    res.status(400).json({
      success: false,
      verified: false,
      message: 'Invalid society verification pass code'
    });
    return;
  }

  res.json({
    success: true,
    verified: true,
    message: 'Society unit verification approved'
  });
};
