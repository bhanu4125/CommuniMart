import { z } from 'zod';

export interface DeliverySlotConfig {
  id: 'morning' | 'evening';
  label: string;
  window: string;
  cutoffHour: number;
}

export const COMMUNITY_DELIVERY_SLOTS: DeliverySlotConfig[] = [
  {
    id: 'morning',
    label: 'Morning Community Run',
    window: '7:30 AM – 10:00 AM',
    cutoffHour: 7
  },
  {
    id: 'evening',
    label: 'Evening Community Run',
    window: '5:30 PM – 8:30 PM',
    cutoffHour: 17
  }
];

export const deliverySlotSchema = z.enum(['morning', 'evening']);

export const getAvailableDeliverySlots = (referenceDate = new Date()) => {
  const currentHour = referenceDate.getHours();
  return COMMUNITY_DELIVERY_SLOTS.map((slot) => ({
    ...slot,
    sameDayAvailable: currentHour < slot.cutoffHour
  }));
};
