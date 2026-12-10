import { NextFunction, Request, Response } from 'express';

function stripDangerousKeys(obj: Record<string, unknown>): Record<string, unknown> {
  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.includes('.')) {
      const safeKey = key.replace(/^\$+/, '_').replace(/\./g, '_');
      obj[safeKey] = obj[key];
      delete obj[key];
      const value = obj[safeKey];
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        stripDangerousKeys(value as Record<string, unknown>);
      }
    } else {
      const value = obj[key];
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        stripDangerousKeys(value as Record<string, unknown>);
      }
    }
  }
  return obj;
}

export const sanitizePayload = <T>(payload: T): T => {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return payload;
  }
  return stripDangerousKeys(payload as Record<string, unknown>) as T;
};

export const mongoSanitizeMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.body && typeof req.body === 'object') {
    sanitizePayload(req.body);
  }
  if (req.params && typeof req.params === 'object') {
    sanitizePayload(req.params);
  }
  if (req.query && typeof req.query === 'object') {
    sanitizePayload(req.query);
  }
  next();
};
