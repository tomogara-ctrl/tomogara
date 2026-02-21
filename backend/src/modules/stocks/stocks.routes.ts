import { Router, Response } from 'express';
import { PrismaClient, Prisma } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { authMiddleware, adminGuard, AuthRequest } from '../../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.get('/product/:productId', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const skip = (page - 1) * limit;
    const filter = req.query.filter as string;

    const where: any = { productId: req.params.productId };
    if (filter === 'available') where.isSold = false;
    if (filter === 'sold') where.isSold = true;

    const [stocks, total] = await Promise.all([
      prisma.productStock.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.productStock.count({ where }),
    ]);

    res.json({
      data: stocks,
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

router.post('/product/:productId', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const { codes } = req.body;

    if (!codes || !Array.isArray(codes) || codes.length === 0) {
      throw new AppError('En az bir kod girmelisiniz', 400);
    }

    const product = await prisma.product.findUnique({
      where: { id: req.params.productId },
    });

    if (!product) {
      throw new AppError('Ürün bulunamadı', 404);
    }

    const stocks = await prisma.productStock.createMany({
      data: codes.map((code: string) => ({
        productId: req.params.productId,
        code: code.trim(),
        isSold: false,
      })),
    });

    res.status(201).json({
      message: `${stocks.count} kod eklendi`,
      added: stocks.count,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const stock = await prisma.productStock.findUnique({
      where: { id: req.params.id },
    });

    if (!stock) {
      throw new AppError('Stok bulunamadı', 404);
    }

    if (stock.isSold) {
      throw new AppError('Satılmış stok silinemez', 400);
    }

    await prisma.productStock.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Stok silindi' });
  } catch (error) {
    next(error);
  }
});

router.post('/bulk-delete', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const { productId, onlyUnsold = true } = req.body;

    const where: any = { productId };
    if (onlyUnsold) where.isSold = false;

    const result = await prisma.productStock.deleteMany({
      where,
    });

    res.json({
      message: `${result.count} stok silindi`,
      deleted: result.count,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
