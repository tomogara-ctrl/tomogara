import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { authMiddleware, adminGuard, AuthRequest } from '../../middleware/auth';
import { giveawaySchema } from '../../utils/validation';
import logger from '../../config/logger';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req: AuthRequest, res: Response, next) => {
  try {
    const giveaways = await prisma.giveaway.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: { participants: true },
        },
      },
      orderBy: { endDate: 'asc' },
    });

    res.json(giveaways.map(g => ({
      ...g,
      participantCount: g._count.participants,
    })));
  } catch (error) {
    next(error);
  }
});

router.get('/all', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const giveaways = await prisma.giveaway.findMany({
      include: {
        winnerUser: {
          select: {
            id: true,
            username: true,
          },
        },
        _count: {
          select: { participants: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(giveaways.map(g => ({
      ...g,
      participantCount: g._count.participants,
    })));
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req: AuthRequest, res: Response, next) => {
  try {
    const giveaway = await prisma.giveaway.findUnique({
      where: { id: req.params.id },
      include: {
        winnerUser: {
          select: {
            id: true,
            username: true,
          },
        },
        _count: {
          select: { participants: true },
        },
      },
    });

    if (!giveaway) {
      throw new AppError('Çekiliş bulunamadı', 404);
    }

    res.json({
      ...giveaway,
      participantCount: giveaway._count.participants,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const data = giveawaySchema.parse(req.body);

    const giveaway = await prisma.giveaway.create({
      data: {
        title: data.title,
        description: data.description,
        prize: data.prize,
        imageUrl: data.imageUrl,
        endDate: new Date(data.endDate),
        isActive: true,
      },
    });

    res.status(201).json(giveaway);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const { title, description, prize, imageUrl, endDate, isActive } = req.body;

    const updateData: any = {};
    if (title) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (prize) updateData.prize = prize;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    if (endDate) updateData.endDate = new Date(endDate);
    if (isActive !== undefined) updateData.isActive = isActive;

    const giveaway = await prisma.giveaway.update({
      where: { id: req.params.id },
      data: updateData,
    });

    res.json(giveaway);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    await prisma.giveaway.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Çekiliş silindi' });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/join', authMiddleware, async (req: AuthRequest, res: Response, next) => {
  try {
    const giveaway = await prisma.giveaway.findUnique({
      where: { id: req.params.id },
    });

    if (!giveaway) {
      throw new AppError('Çekiliş bulunamadı', 404);
    }

    if (!giveaway.isActive) {
      throw new AppError('Bu çekiliş aktif değil', 400);
    }

    if (new Date() > giveaway.endDate) {
      throw new AppError('Çekiliş süresi dolmuş', 400);
    }

    const existing = await prisma.giveawayParticipant.findUnique({
      where: {
        giveawayId_userId: {
          giveawayId: req.params.id,
          userId: req.user!.userId,
        },
      },
    });

    if (existing) {
      throw new AppError('Zaten bu çekilişe katıldınız', 400);
    }

    await prisma.giveawayParticipant.create({
      data: {
        giveawayId: req.params.id,
        userId: req.user!.userId,
      },
    });

    res.json({ message: 'Çekilişe katıldınız' });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/draw', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const giveaway = await prisma.giveaway.findUnique({
      where: { id: req.params.id },
      include: {
        participants: true,
      },
    });

    if (!giveaway) {
      throw new AppError('Çekiliş bulunamadı', 404);
    }

    if (giveaway.winnerUserId) {
      throw new AppError('Bu çekilişin kazananı zaten belirlenmiş', 400);
    }

    if (giveaway.participants.length === 0) {
      throw new AppError('Çekilişe katılım yok', 400);
    }

    const randomIndex = Math.floor(Math.random() * giveaway.participants.length);
    const winner = giveaway.participants[randomIndex];

    const updated = await prisma.giveaway.update({
      where: { id: req.params.id },
      data: {
        winnerUserId: winner.userId,
      },
      include: {
        winnerUser: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    logger.info(`Giveaway ${giveaway.id} winner: ${winner.userId}`);

    res.json({
      message: 'Kazanan belirlendi',
      winner: updated.winnerUser,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
