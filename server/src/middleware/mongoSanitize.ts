import { NextFunction, Request, Response } from 'express';
import mongoSanitize from 'express-mongo-sanitize';

export const sanitizePayload = <T>(payload: T): T => {
  if (!payload || typeof payload !== 'object') {
    return payload;
  }
  return mongoSanitize.sanitize(payload as Record<string, unknown>, {
    replaceWith: '_'
  }) as T;
};

export const mongoSanitizeMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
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
