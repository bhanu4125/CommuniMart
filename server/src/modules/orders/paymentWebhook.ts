import crypto from 'crypto';

const safeCompareHex = (a: string, b: string): boolean => {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
};

export const verifyRazorpaySignature = (
  rawBody: string | Buffer,
  signature: string,
  secret = process.env.RAZORPAY_WEBHOOK_SECRET || ''
): boolean => {
  if (!secret || !signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  return safeCompareHex(expected, signature.trim());
};

export const verifyStripeSignature = (
  rawBody: string | Buffer,
  stripeSigHeader: string,
  secret = process.env.STRIPE_WEBHOOK_SECRET || ''
): boolean => {
  if (!secret || !stripeSigHeader) return false;
  const parts = Object.fromEntries(
    stripeSigHeader.split(',').map((segment) => {
      const [key, val] = segment.split('=');
      return [key?.trim(), val?.trim()];
    })
  );
  if (!parts.t || !parts.v1) return false;
  const signedPayload = `${parts.t}.${typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8')}`;
  const expected = crypto.createHmac('sha256', secret).update(signedPayload).digest('hex');
  return safeCompareHex(expected, parts.v1);
};

export const isCodEligible = (options: {
  totalAmount: number;
  codEnabled: boolean;
  maxCodAmount?: number;
}): boolean => {
  if (!options.codEnabled) return false;
  const cap = options.maxCodAmount ?? 5000;
  return options.totalAmount >= 0 && options.totalAmount <= cap;
};
