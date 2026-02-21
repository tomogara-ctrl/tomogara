import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import logger from './config/logger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';
import categoriesRoutes from './modules/categories/categories.routes';
import productsRoutes from './modules/products/products.routes';
import stocksRoutes from './modules/stocks/stocks.routes';
import ordersRoutes from './modules/orders/orders.routes';
import paymentsRoutes from './modules/payments/payments.routes';
import sponsorsRoutes from './modules/sponsors/sponsors.routes';
import giveawaysRoutes from './modules/giveaways/giveaways.routes';
import chatRoutes from './modules/chat/chat.routes';
import settingsRoutes from './modules/settings/settings.routes';
import legalRoutes from './modules/legal/legal.routes';
import statsRoutes from './modules/stats/stats.routes';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined'));

const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: { message: 'Çok fazla istek, lütfen daha sonra tekrar deneyin' },
});
app.use('/api', limiter);

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/stocks', stocksRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/sponsors', sponsorsRoutes);
app.use('/api/giveaways', giveawaysRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/legal', legalRoutes);
app.use('/api/stats', statsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(notFoundHandler);
app.use(errorHandler);

const onlineUsers = new Map<string, string>();

io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);

  socket.on('join', (userId: string) => {
    onlineUsers.set(userId, socket.id);
    socket.join(`user:${userId}`);
    io.emit('users:online', Array.from(onlineUsers.keys()));
  });

  socket.on('chat:message', (data: { senderId: string; receiverId: string; message: string }) => {
    const receiverSocket = onlineUsers.get(data.receiverId);
    
    socket.to(`user:${data.receiverId}`).emit('chat:new', {
      senderId: data.senderId,
      message: data.message,
      createdAt: new Date().toISOString(),
    });

    if (receiverSocket) {
      io.to(receiverSocket).emit('chat:notification', {
        from: data.senderId,
        message: data.message,
      });
    }
  });

  socket.on('chat:read', (data: { userId: string; senderId: string }) => {
    socket.to(`user:${data.senderId}`).emit('chat:read-confirm', {
      userId: data.userId,
    });
  });

  socket.on('disconnect', () => {
    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        break;
      }
    }
    io.emit('users:online', Array.from(onlineUsers.keys()));
    logger.info(`Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});

export { io };
