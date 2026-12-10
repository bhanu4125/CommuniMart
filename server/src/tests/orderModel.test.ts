import { describe, it } from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import { Order, resolveDeliveryMode } from '../models/Order';

describe('Order Schema & Delivery Modes', () => {
  it('maps handover options to deliveryMode and validates Doorstep vs Main Gate Pickup', async () => {
    assert.strictEqual(resolveDeliveryMode('Doorstep Delivery'), 'doorstep');
    assert.strictEqual(
      resolveDeliveryMode('Club House / Security Gate Drop-box'),
      'main_gate_pickup'
    );
    assert.strictEqual(resolveDeliveryMode('Direct Pickup from Seller Flat'), 'seller_flat_pickup');

    const order = new Order({
      product: new mongoose.Types.ObjectId(),
      buyer: new mongoose.Types.ObjectId(),
      seller: new mongoose.Types.ObjectId(),
      paymentMethod: 'direct_upi',
      handoverOption: 'Club House / Security Gate Drop-box',
      deliveryMode: 'main_gate_pickup',
      deliverySlot: 'morning',
      quantity: 2,
      gatePassCode: 'GM-402',
      totalAmount: 500
    });

    await assert.doesNotReject(() => order.validate());
    assert.strictEqual(order.deliveryMode, 'main_gate_pickup');
    assert.strictEqual(order.deliverySlot, 'morning');
  });

  it('rejects unsupported deliveryMode or quantity < 1', async () => {
    const invalid = new Order({
      product: new mongoose.Types.ObjectId(),
      buyer: new mongoose.Types.ObjectId(),
      seller: new mongoose.Types.ObjectId(),
      paymentMethod: 'cash_on_handover',
      handoverOption: 'Doorstep Delivery',
      deliveryMode: 'drone_drop' as any,
      quantity: 0,
      totalAmount: 100
    });

    await assert.rejects(() => invalid.validate());
  });
});
