import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, adminGuard, AuthRequest } from '../../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.get('/dashboard', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalUsers,
      totalOrders,
      todayOrders,
      monthOrders,
      todayRevenue,
      monthRevenue,
      todayCompletedOrders,
      monthCompletedOrders,
      pendingPayments,
      totalProducts,
      activeProducts,
      totalSponsors,
      activeGiveaways,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.order.count(),
      prisma.order.count({
        where: { createdAt: { gte: todayStart } },
      }),
      prisma.order.count({
        where: { createdAt: { gte: monthStart } },
      }),
      prisma.order.aggregate({
        where: { createdAt: { gte: todayStart } },
        _sum: { totalAmount: true },
      }),
      prisma.order.aggregate({
        where: { createdAt: { gte: monthStart } },
        _sum: { totalAmount: true },
      }),
      prisma.order.count({
        where: { 
          createdAt: { gte: todayStart },
          status: 'COMPLETED',
        },
      }),
      prisma.order.count({
        where: { 
          createdAt: { gte: monthStart },
          status: 'COMPLETED',
        },
      }),
      prisma.paymentNotification.count({
        where: { status: 'PENDING' },
      }),
      prisma.product.count(),
      prisma.product.count({ where: { isActive: true } }),
      prisma.sponsor.count(),
      prisma.giveaway.count({ where: { isActive: true } }),
    ]);

    res.json({
      users: {
        total: totalUsers,
      },
      orders: {
        total: totalOrders,
        today: todayOrders,
        month: monthOrders,
        todayCompleted: todayCompletedOrders,
        monthCompleted: monthCompletedOrders,
      },
      revenue: {
        today: Number(todayRevenue._sum.totalAmount || 0),
        month: Number(monthRevenue._sum.totalAmount || 0),
      },
      payments: {
        pending: pendingPayments,
      },
      products: {
        total: totalProducts,
        active: activeProducts,
      },
      sponsors: {
        total: totalSponsors,
      },
      giveaways: {
        active: activeGiveaways,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/revenue-chart', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const days = parseInt(req.query.days as string) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const orders = await prisma.order.findMany({
      where: {
        createdAt: { gte: startDate },
        status: 'COMPLETED',
      },
      select: {
        totalAmount: true,
        createdAt: true,
      },
    });

    const chartData = new Map<string, number>();

    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const key = date.toISOString().split('T')[0];
      chartData.set(key, 0);
    }

    orders.forEach(order => {
      const key = order.createdAt.toISOString().split('T')[0];
      chartData.set(key, (chartData.get(key) || 0) + Number(order.totalAmount));
    });

    const result = Array.from(chartData.entries())
      .map(([date, revenue]) => ({ date, revenue }))
      .sort((a, b) => a.date.localeCompare(b.date));

    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/recent-orders', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const orders = await prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    res.json(orders.map(o => ({
      ...o,
      totalAmount: Number(o.totalAmount),
    })));
  } catch (error) {
    next(error);
  }
});

export default router;
