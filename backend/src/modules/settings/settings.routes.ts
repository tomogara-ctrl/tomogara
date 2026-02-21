import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { authMiddleware, adminGuard, AuthRequest } from '../../middleware/auth';
import { siteSettingsSchema } from '../../utils/validation';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req: AuthRequest, res: Response, next) => {
  try {
    let settings = await prisma.siteSettings.findFirst();

    if (!settings) {
      settings = await prisma.siteSettings.create({
        data: {
          siteName: 'Hesap Sepetim',
          footerText: '© 2024 Hesap Sepetim - Tüm hakları saklıdır.',
        },
      });
    }

    res.json(settings);
  } catch (error) {
    next(error);
  }
});

router.put('/', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const data = siteSettingsSchema.parse(req.body);

    let settings = await prisma.siteSettings.findFirst();

    if (settings) {
      settings = await prisma.siteSettings.update({
        where: { id: settings.id },
        data,
      });
    } else {
      settings = await prisma.siteSettings.create({
        data,
      });
    }

    res.json(settings);
  } catch (error) {
    next(error);
  }
});

export default router;
