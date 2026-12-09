import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { ChatService } from '../modules/chat/chat.service';
import { User } from '../models/User';
import { Product } from '../models/Product';
import { Order } from '../models/Order';
import { getJwtSecret } from '../utils/jwt';
import { emitGroupBuyProgress, emitOrderStatusUpdate } from './realtimeEvents';

interface SocketTokenPayload extends jwt.JwtPayload {
  id: string;
  tokenVersion?: number;
}

export const initSocketServer = (httpServer: HttpServer, clientUrl: string) => {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: [clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  const onlineUsers = new Map<string, Set<string>>();

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (typeof token !== 'string') {
      next(new Error('Authentication required'));
      return;
    }

    try {
      const payload = jwt.verify(token, getJwtSecret());
      if (typeof payload === 'string' || typeof payload.id !== 'string') {
        next(new Error('Invalid authentication token'));
        return;
      }
      const claims = payload as SocketTokenPayload;
      const user = await User.findById(claims.id).select('tokenVersion isSuspended');
      if (
        !user ||
        user.isSuspended ||
        (claims.tokenVersion ?? 0) !== user.tokenVersion ||
        !claims.exp
      ) {
        next(new Error('Session is invalid'));
        return;
      }
      socket.data.userId = user._id.toString();
      socket.data.tokenVersion = claims.tokenVersion ?? 0;
      socket.data.tokenExpiresAt = claims.exp * 1000;
      next();
    } catch {
      next(new Error('Invalid or expired authentication token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const userId = socket.data.userId as string;
    socket.join(`user_${userId}`);
    if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
    onlineUsers.get(userId)?.add(socket.id);
    io.emit('online_residents', Array.from(onlineUsers.keys()));

    socket.use((packet, next) => {
      const expiresAt = socket.data.tokenExpiresAt as number;
      if (expiresAt <= Date.now()) {
        next(new Error('Authentication expired'));
        socket.emit('auth_expired');
        socket.disconnect(true);
        return;
      }
      User.findById(userId)
        .select('tokenVersion isSuspended')
        .then((user) => {
          if (!user || user.isSuspended || user.tokenVersion !== socket.data.tokenVersion) {
            next(new Error('Session is invalid'));
            socket.emit('auth_expired');
            socket.disconnect(true);
            return;
          }
          next();
        })
        .catch(next);
    });

    socket.on('join_user', () => {
      socket.join(`user_${userId}`);
    });

    socket.on(
      'send_message',
      async (data: {
        recipientId: string;
        text: string;
        productId?: string;
        orderId?: string;
        isQuickReply?: boolean;
      }) => {
        try {
          const savedMessage = await ChatService.sendMessage({
            ...data,
            senderId: userId
          });
          io.to(`user_${data.recipientId}`).emit('new_message', savedMessage);
          socket.emit('message_sent', savedMessage);
        } catch (error) {
          socket.emit('error', {
            message: error instanceof Error ? error.message : 'Failed to send message'
          });
        }
      }
    );

    socket.on('typing', async (data: { recipientId: string; isTyping: boolean }) => {
      try {
        await ChatService.assertConversationAllowed(userId, data.recipientId);
        io.to(`user_${data.recipientId}`).emit('user_typing', {
          senderId: userId,
          recipientId: data.recipientId,
          isTyping: Boolean(data.isTyping)
        });
      } catch {
        socket.emit('error', { message: 'Messaging is unavailable for this resident' });
      }
    });

    socket.on('order_update', async (data: { orderId: string }) => {
      const order = await Order.findById(data.orderId).select('buyer seller status');
      if (!order || ![order.buyer.toString(), order.seller.toString()].includes(userId)) return;
      const update = {
        orderId: order._id.toString(),
        buyerId: order.buyer.toString(),
        sellerId: order.seller.toString(),
        status: order.status
      };
      emitOrderStatusUpdate(io, update);
    });

    socket.on('join_groupbuy', (poolId: string) => {
      if (typeof poolId === 'string' && /^[a-f\d]{24}$/i.test(poolId)) {
        socket.join(`groupbuy_${poolId}`);
      }
    });

    socket.on(
      'groupbuy_progress',
      (data: {
        poolId: string;
        currentUnits: number;
        targetUnits: number;
        status: string;
        unlockedDiscountPercent?: number;
      }) => {
        if (!data?.poolId) return;
        emitGroupBuyProgress(io, data);
      }
    );

    socket.on('item_ping', async (data: { productId: string }) => {
      const [product, buyer] = await Promise.all([
        Product.findOne({
          _id: data.productId,
          available: true,
          deletedAt: null,
          status: 'active'
        }).select('seller title'),
        User.findById(userId).select('name')
      ]);
      if (!product || !buyer || product.seller.toString() === userId) return;
      io.to(`user_${product.seller.toString()}`).emit('availability_ping', {
        productId: product._id.toString(),
        buyerName: buyer.name,
        title: product.title,
        message: `${buyer.name} just checked availability for "${product.title}"`
      });
    });

    socket.on('disconnect', () => {
      const sessions = onlineUsers.get(userId);
      sessions?.delete(socket.id);
      if (sessions?.size === 0) onlineUsers.delete(userId);
      io.emit('online_residents', Array.from(onlineUsers.keys()));
    });
  });

  return io;
};
