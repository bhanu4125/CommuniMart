import { describe, it } from 'node:test';
import assert from 'node:assert';
import crypto from 'crypto';
import {
  isCodEligible,
  verifyRazorpaySignature,
  verifyStripeSignature
} from '../modules/orders/paymentWebhook';

describe('Payment Webhook Verification & COD Support', () => {
  it('verifies Razorpay HMAC-SHA256 webhook signatures', () => {
    const secret = 'rzp_test_secret_123';
    const payload = JSON.stringify({ event: 'payment.captured', order_id: 'ord_1' });
    const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');

    assert.strictEqual(verifyRazorpaySignature(payload, sig, secret), true);
    assert.strictEqual(verifyRazorpaySignature(payload, 'tampered_sig', secret), false);
  });

  it('verifies Stripe t/v1 webhook signatures and COD eligibility toggle', () => {
    const secret = 'whsec_test_456';
    const ts = '1700000100';
    const payload = JSON.stringify({ type: 'checkout.session.completed' });
    const v1 = crypto.createHmac('sha256', secret).update(`${ts}.${payload}`).digest('hex');

    assert.strictEqual(verifyStripeSignature(payload, `t=${ts},v1=${v1}`, secret), true);
    assert.strictEqual(verifyStripeSignature(payload, `t=${ts},v1=bad`, secret), false);

    assert.strictEqual(isCodEligible({ totalAmount: 800, codEnabled: true }), true);
    assert.strictEqual(isCodEligible({ totalAmount: 800, codEnabled: false }), false);
    assert.strictEqual(isCodEligible({ totalAmount: 7500, codEnabled: true }), false);
  });
});
