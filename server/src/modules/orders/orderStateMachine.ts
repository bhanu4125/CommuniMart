import { OrderStatus } from '../../types';

export const ORDER_STAGE_ALIASES: Record<string, OrderStatus> = {
  placed: 'Requested',
  requested: 'Requested',
  packed: 'Accepted by Neighbor',
  'accepted by neighbor': 'Accepted by Neighbor',
  out: 'Ready for Handover',
  'out for delivery': 'Ready for Handover',
  'ready for handover': 'Ready for Handover',
  delivered: 'Completed',
  completed: 'Completed',
  cancelled: 'Cancelled'
};

export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  Requested: ['Accepted by Neighbor', 'Cancelled'],
  'Accepted by Neighbor': ['Ready for Handover', 'Cancelled'],
  'Ready for Handover': ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: []
};

export const normalizeOrderStage = (stage: string): OrderStatus => {
  const mapped = ORDER_STAGE_ALIASES[stage.trim().toLowerCase()];
  if (!mapped) {
    throw new Error(`Unsupported order status: ${stage}`);
  }
  return mapped;
};

export const canTransitionOrderStatus = (from: OrderStatus, to: OrderStatus): boolean => {
  return ALLOWED_ORDER_TRANSITIONS[from]?.includes(to) ?? false;
};

export const assertValidOrderTransition = (
  from: OrderStatus,
  to: OrderStatus,
  actor: 'buyer' | 'seller' | 'committee_admin'
): void => {
  if (!canTransitionOrderStatus(from, to)) {
    throw new Error(`Invalid order transition from "${from}" to "${to}"`);
  }

  if (actor === 'buyer' && to !== 'Cancelled' && to !== 'Completed') {
    throw new Error(`Buyers cannot move an order to "${to}"`);
  }
};
