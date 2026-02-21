import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../../utils/auth';
import { AppError } from '../../middleware/errorHandler';
import { authMiddleware, adminGuard, AuthRequest } from '../../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.get('/', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          balance: true,
          isActive: true,
          createdAt: true,
        },
      }),
      prisma.user.count(),
    ]);

    res.json({
      data: users.map(u => ({ ...u, balance: Number(u.balance) })),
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

router.get('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        balance: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        orders: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!user) {
      throw new AppError('Kullanıcı bulunamadı', 404);
    }

    res.json({ ...user, balance: Number(user.balance) });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const { username, email, role, isActive, balance } = req.body;

    const updateData: any = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (role) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (balance !== undefined) updateData.balance = balance;

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: updateData,
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        balance: true,
        isActive: true,
      },
    });

    res.json({ ...user, balance: Number(user.balance) });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    await prisma.user.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Kullanıcı silindi' });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/reset-password', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      throw new AppError('Şifre en az 6 karakter olmalı', 400);
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: req.params.id },
      data: { passwordHash },
    });

    res.json({ message: 'Şifre sıfırlandı' });
  } catch (error) {
    next(error);
  }
});

export default router;
