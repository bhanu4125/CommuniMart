import { describe, it } from 'node:test';
import assert from 'node:assert';
import { deliverySlotSchema, getAvailableDeliverySlots } from '../modules/orders/deliverySlots';

describe('Community Delivery Slot Selection', () => {
  it('computes same-day availability before and after slot cutoffs', () => {
    const earlyMorning = new Date(2026, 11, 9, 6, 30, 0);
    const slotsEarly = getAvailableDeliverySlots(earlyMorning);
    assert.strictEqual(slotsEarly.length, 2);
    assert.strictEqual(slotsEarly[0].id, 'morning');
    assert.strictEqual(slotsEarly[0].sameDayAvailable, true);
    assert.strictEqual(slotsEarly[1].sameDayAvailable, true);

    const afternoon = new Date(2026, 11, 9, 14, 0, 0);
    const slotsAfternoon = getAvailableDeliverySlots(afternoon);
    assert.strictEqual(slotsAfternoon[0].sameDayAvailable, false);
    assert.strictEqual(slotsAfternoon[1].sameDayAvailable, true);
  });

  it('validates morning and evening slot identifiers', () => {
    assert.strictEqual(deliverySlotSchema.safeParse('morning').success, true);
    assert.strictEqual(deliverySlotSchema.safeParse('evening').success, true);
    assert.strictEqual(deliverySlotSchema.safeParse('midnight').success, false);
  });
});
