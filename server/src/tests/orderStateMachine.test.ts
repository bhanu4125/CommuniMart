import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  assertValidOrderTransition,
  canTransitionOrderStatus,
  normalizeOrderStage
} from '../modules/orders/orderStateMachine';

describe('Order Status State-Machine', () => {
  it('normalizes Placed -> Packed -> Out -> Delivered stages and permits sequential transitions', () => {
    const placed = normalizeOrderStage('Placed');
    const packed = normalizeOrderStage('Packed');
    const out = normalizeOrderStage('Out');
    const delivered = normalizeOrderStage('Delivered');

    assert.strictEqual(canTransitionOrderStatus(placed, packed), true);
    assert.strictEqual(canTransitionOrderStatus(packed, out), true);
    assert.strictEqual(canTransitionOrderStatus(out, delivered), true);

    assert.doesNotThrow(() => assertValidOrderTransition(placed, packed, 'seller'));
    assert.doesNotThrow(() => assertValidOrderTransition(out, delivered, 'buyer'));
  });

  it('rejects skipped stages, terminal mutations, and unauthorized buyer transitions', () => {
    assert.strictEqual(canTransitionOrderStatus('Requested', 'Completed'), false);
    assert.strictEqual(canTransitionOrderStatus('Completed', 'Cancelled'), false);

    assert.throws(
      () => assertValidOrderTransition('Requested', 'Completed', 'seller'),
      /Invalid order transition/
    );
    assert.throws(
      () => assertValidOrderTransition('Requested', 'Accepted by Neighbor', 'buyer'),
      /Buyers cannot move/
    );
  });
});
