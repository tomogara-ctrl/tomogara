import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { authMiddleware, adminGuard, AuthRequest } from '../../middleware/auth';
import { categorySchema } from '../../utils/validation';
import { z } from 'zod';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req: AuthRequest, res: Response, next) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(categories);
  } catch (error) {
    next(error);
  }
});

router.get('/all', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(categories);
  } catch (error) {
    next(error);
  }
});

router.get('/:slug', async (req: AuthRequest, res: Response, next) => {
  try {
    const category = await prisma.category.findUnique({
      where: { slug: req.params.slug },
      include: {
        products: {
          where: { isActive: true },
          include: {
            _count: {
              select: { stocks: { where: { isSold: false } } },
            },
          },
        },
      },
    });

    if (!category) {
      throw new AppError('Kategori bulunamadı', 404);
    }

    res.json(category);
  } catch (error) {
    next(error);
  }
});

router.post('/', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const data = categorySchema.parse(req.body);

    const existing = await prisma.category.findUnique({
      where: { slug: data.slug },
    });

    if (existing) {
      throw new AppError('Bu slug zaten kullanılıyor', 400);
    }

    const category = await prisma.category.create({
      data,
    });

    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const data = categorySchema.partial().parse(req.body);

    const category = await prisma.category.update({
      where: { id: req.params.id },
      data,
    });

    res.json(category);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    await prisma.category.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Kategori silindi' });
  } catch (error) {
    next(error);
  }
});

export default router;
