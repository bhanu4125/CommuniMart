import { Server as SocketIOServer } from 'socket.io';

export interface OrderStatusBroadcast {
  orderId: string;
  buyerId: string;
  sellerId: string;
  status: string;
}

export interface GroupBuyProgressBroadcast {
  poolId: string;
  currentUnits: number;
  targetUnits: number;
  status: string;
  unlockedDiscountPercent?: number;
}

export const emitOrderStatusUpdate = (
  io: Pick<SocketIOServer, 'to'>,
  payload: OrderStatusBroadcast
): void => {
  io.to(`user_${payload.buyerId}`).emit('order_status_changed', payload);
  io.to(`user_${payload.sellerId}`).emit('order_status_changed', payload);
};

export const emitGroupBuyProgress = (
  io: Pick<SocketIOServer, 'to'>,
  payload: GroupBuyProgressBroadcast
): void => {
  io.to(`groupbuy_${payload.poolId}`).emit('groupbuy_progress', payload);
};
