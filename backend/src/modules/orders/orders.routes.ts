import { Router, Response } from 'express';
import { PrismaClient, Prisma } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { authMiddleware, adminGuard, AuthRequest } from '../../middleware/auth';
import logger from '../../config/logger';

const router = Router();
const prisma = new PrismaClient();

router.post('/purchase', authMiddleware, async (req: AuthRequest, res: Response, next) => {
  const { productId, quantity = 1 } = req.body;
  const userId = req.user!.userId;

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('Kullanıcı bulunamadı', 404);
    }

    if (!user.isActive) {
      throw new AppError('Hesabınız askıya alınmış', 403);
    }

    const product = await tx.product.findUnique({
      where: { id: productId },
    });

    if (!product || !product.isActive) {
      throw new AppError('Ürün bulunamadı veya satışa kapalı', 404);
    }

    const availableStocks = await tx.productStock.findMany({
      where: {
        productId,
        isSold: false,
      },
      take: quantity,
    });

    if (availableStocks.length < quantity) {
      throw new AppError('Yeterli stok yok', 400);
    }

    const totalAmount = Number(product.price) * quantity;

    if (Number(user.balance) < totalAmount) {
      throw new AppError('Yetersiz bakiye', 400);
    }

    await tx.user.update({
      where: { id: userId },
      data: {
        balance: {
          decrement: totalAmount,
        },
      },
    });

    const stockIds = availableStocks.map(s => s.id);
    await tx.productStock.updateMany({
      where: {
        id: { in: stockIds },
      },
      data: {
        isSold: true,
        soldAt: new Date(),
      },
    });

    const order = await tx.order.create({
      data: {
        userId,
        totalAmount,
        status: 'COMPLETED',
      },
    });

    const orderItems = await tx.orderItem.createMany({
      data: availableStocks.map(stock => ({
        orderId: order.id,
        productId,
        deliveredCode: stock.code,
        priceAtPurchase: product.price,
      })),
    });

    logger.info(`Purchase completed: User ${userId} bought ${quantity}x ${product.name} for ${totalAmount} TL`);

    return {
      order,
      codes: availableStocks.map(s => s.code),
      productName: product.name,
      totalAmount,
    };
  });

  res.status(201).json({
    message: 'Satın alma başarılı',
    orderId: result.order.id,
    productName: result.productName,
    codes: result.codes,
    totalAmount: result.totalAmount,
  });
});

router.get('/my', authMiddleware, async (req: AuthRequest, res: Response, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const userId = req.user!.userId;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      }),
      prisma.order.count({ where: { userId } }),
    ]);

    res.json({
      data: orders.map(o => ({
        ...o,
        totalAmount: Number(o.totalAmount),
        items: o.items.map(i => ({
          ...i,
          priceAtPurchase: Number(i.priceAtPurchase),
        })),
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

router.get('/my/:id', authMiddleware, async (req: AuthRequest, res: Response, next) => {
  try {
    const userId = req.user!.userId;

    const order = await prisma.order.findFirst({
      where: {
        id: req.params.id,
        userId,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      throw new AppError('Sipariş bulunamadı', 404);
    }

    res.json({
      ...order,
      totalAmount: Number(order.totalAmount),
      items: order.items.map(i => ({
        ...i,
        priceAtPurchase: Number(i.priceAtPurchase),
      })),
    });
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

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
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
          items: {
            include: {
              product: true,
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    res.json({
      data: orders.map(o => ({
        ...o,
        totalAmount: Number(o.totalAmount),
        items: o.items.map(i => ({
          ...i,
          priceAtPurchase: Number(i.priceAtPurchase),
        })),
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

router.get('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      throw new AppError('Sipariş bulunamadı', 404);
    }

    res.json({
      ...order,
      totalAmount: Number(order.totalAmount),
      items: order.items.map(i => ({
        ...i,
        priceAtPurchase: Number(i.priceAtPurchase),
      })),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
