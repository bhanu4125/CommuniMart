import express, { Application } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { env } from './config/env';
import authRoutes from './modules/auth/auth.routes';
import productRoutes from './modules/products/product.routes';
import orderRoutes from './modules/orders/order.routes';
import chatRoutes from './modules/chat/chat.routes';
import noticeRoutes from './modules/notices/notice.routes';
import adminRoutes from './modules/admin/admin.routes';
import { healthCheckHandler } from './modules/health';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { apiLimiter } from './middleware/rateLimiter';
import { getUploadDirectory } from './modules/products/imageUpload';
import categoryRoutes from './modules/categories/category.routes';
import offerRoutes from './modules/offers/offer.routes';
import notificationRoutes from './modules/notifications/notification.routes';
import cartRoutes from './modules/cart/cart.routes';
import groupBuyRoutes from './modules/groupbuy/groupBuy.routes';
import reviewRoutes from './modules/reviews/review.routes';

const app: Application = express();
app.use(requestLogger);

const clientUrl = env.CLIENT_URL;

app.use(
  helmet({
    crossOriginResourcePolicy: false,
    contentSecurityPolicy: false
  })
);

app.use(
  cors({
    origin: [clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(
  '/api/uploads',
  express.static(getUploadDirectory(), {
    dotfiles: 'deny',
    index: false,
    maxAge: '7d',
    immutable: true
  })
);
app.use('/api', apiLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/group-buys', groupBuyRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/admin', adminRoutes);
app.get('/api/health', healthCheckHandler);
app.get('/health', healthCheckHandler);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
