import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { authMiddleware, adminGuard, AuthRequest } from '../../middleware/auth';
import { paymentNotificationSchema } from '../../utils/validation';
import logger from '../../config/logger';

const router = Router();
const prisma = new PrismaClient();

router.post('/notify', authMiddleware, async (req: AuthRequest, res: Response, next) => {
  try {
    const data = paymentNotificationSchema.parse(req.body);

    const notification = await prisma.paymentNotification.create({
      data: {
        userId: req.user!.userId,
        amount: data.amount,
        note: data.note,
        status: 'PENDING',
      },
    });

    res.status(201).json({
      message: 'Ödeme bildirimi gönderildi',
      notification: {
        ...notification,
        amount: Number(notification.amount),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/my', authMiddleware, async (req: AuthRequest, res: Response, next) => {
  try {
    const notifications = await prisma.paymentNotification.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
    });

    res.json(notifications.map(n => ({
      ...n,
      amount: Number(n.amount),
    })));
  } catch (error) {
    next(error);
  }
});

router.get('/', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status as string;

    const where: any = {};
    if (status) where.status = status;

    const [notifications, total] = await Promise.all([
      prisma.paymentNotification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
      }),
      prisma.paymentNotification.count({ where }),
    ]);

    res.json({
      data: notifications.map(n => ({
        ...n,
        amount: Number(n.amount),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/approve', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const notification = await prisma.paymentNotification.findUnique({
      where: { id: req.params.id },
    });

    if (!notification) {
      throw new AppError('Bildirim bulunamadı', 404);
    }

    if (notification.status !== 'PENDING') {
      throw new AppError('Bu bildirim zaten işlenmiş', 400);
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: notification.userId },
        data: {
          balance: {
            increment: Number(notification.amount),
          },
        },
      });

      const updated = await tx.paymentNotification.update({
        where: { id: req.params.id },
        data: {
          status: 'APPROVED',
          reviewedAt: new Date(),
        },
      });

      logger.info(`Payment approved: User ${notification.userId} received ${notification.amount} TL`);

      return updated;
    });

    res.json({
      message: 'Ödeme onaylandı',
      notification: {
        ...result,
        amount: Number(result.amount),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/reject', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const notification = await prisma.paymentNotification.findUnique({
      where: { id: req.params.id },
    });

    if (!notification) {
      throw new AppError('Bildirim bulunamadı', 404);
    }

    if (notification.status !== 'PENDING') {
      throw new AppError('Bu bildirim zaten işlenmiş', 400);
    }

    const updated = await prisma.paymentNotification.update({
      where: { id: req.params.id },
      data: {
        status: 'REJECTED',
        reviewedAt: new Date(),
      },
    });

    res.json({
      message: 'Ödeme reddedildi',
      notification: {
        ...updated,
        amount: Number(updated.amount),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    await prisma.paymentNotification.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Bildirim silindi' });
  } catch (error) {
    next(error);
  }
});

export default router;
