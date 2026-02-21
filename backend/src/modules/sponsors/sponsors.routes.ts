import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { authMiddleware, adminGuard, AuthRequest } from '../../middleware/auth';
import { sponsorSchema } from '../../utils/validation';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req: AuthRequest, res: Response, next) => {
  try {
    const sponsors = await prisma.sponsor.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json(sponsors);
  } catch (error) {
    next(error);
  }
});

router.get('/all', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const sponsors = await prisma.sponsor.findMany({
      orderBy: { createdAt: 'desc' },
    });

    res.json(sponsors);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const sponsor = await prisma.sponsor.findUnique({
      where: { id: req.params.id },
    });

    if (!sponsor) {
      throw new AppError('Sponsor bulunamadı', 404);
    }

    res.json(sponsor);
  } catch (error) {
    next(error);
  }
});

router.post('/', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const data = sponsorSchema.parse(req.body);

    const sponsor = await prisma.sponsor.create({
      data,
    });

    res.status(201).json(sponsor);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const { name, logoUrl, redirectUrl, isActive } = req.body;

    const updateData: any = {};
    if (name) updateData.name = name;
    if (logoUrl !== undefined) updateData.logoUrl = logoUrl;
    if (redirectUrl !== undefined) updateData.redirectUrl = redirectUrl;
    if (isActive !== undefined) updateData.isActive = isActive;

    const sponsor = await prisma.sponsor.update({
      where: { id: req.params.id },
      data: updateData,
    });

    res.json(sponsor);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    await prisma.sponsor.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Sponsor silindi' });
  } catch (error) {
    next(error);
  }
});

export default router;
