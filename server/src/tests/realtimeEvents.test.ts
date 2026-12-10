import { describe, it } from 'node:test';
import assert from 'node:assert';
import { emitGroupBuyProgress, emitOrderStatusUpdate } from '../socket/realtimeEvents';

describe('Socket.io Realtime Order & GroupBuy Events', () => {
  it('emits order_status_changed to both buyer and seller user rooms', () => {
    const emitted: Array<{ room: string; event: string; payload: any }> = [];
    const mockIo: any = {
      to(room: string) {
        return {
          emit(event: string, payload: any) {
            emitted.push({ room, event, payload });
          }
        };
      }
    };

    emitOrderStatusUpdate(mockIo, {
      orderId: 'ord-1',
      buyerId: 'buyer-1',
      sellerId: 'seller-1',
      status: 'Ready for Handover'
    });

    assert.strictEqual(emitted.length, 2);
    assert.strictEqual(emitted[0].room, 'user_buyer-1');
    assert.strictEqual(emitted[1].room, 'user_seller-1');
    assert.strictEqual(emitted[0].event, 'order_status_changed');
  });

  it('emits groupbuy_progress to groupbuy_<poolId> room', () => {
    const emitted: Array<{ room: string; event: string; payload: any }> = [];
    const mockIo: any = {
      to(room: string) {
        return {
          emit(event: string, payload: any) {
            emitted.push({ room, event, payload });
          }
        };
      }
    };

    emitGroupBuyProgress(mockIo, {
      poolId: 'pool-99',
      currentUnits: 8,
      targetUnits: 10,
      status: 'open',
      unlockedDiscountPercent: 10
    });

    assert.strictEqual(emitted.length, 1);
    assert.strictEqual(emitted[0].room, 'groupbuy_pool-99');
    assert.strictEqual(emitted[0].event, 'groupbuy_progress');
    assert.strictEqual(emitted[0].payload.currentUnits, 8);
  });
});
