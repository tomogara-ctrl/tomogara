import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { authMiddleware, adminGuard, AuthRequest } from '../../middleware/auth';
import { productSchema } from '../../utils/validation';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (req: AuthRequest, res: Response, next) => {
  try {
    const categorySlug = req.query.category as string;
    const search = req.query.search as string;

    const where: any = { isActive: true };

    if (categorySlug) {
      where.category = { slug: categorySlug };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        _count: {
          select: { stocks: { where: { isSold: false } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(products.map(p => ({
      ...p,
      price: Number(p.price),
      stockCount: p._count.stocks,
    })));
  } catch (error) {
    next(error);
  }
});

router.get('/all', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
        _count: {
          select: { stocks: { where: { isSold: false } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(products.map(p => ({
      ...p,
      price: Number(p.price),
      stockCount: p._count.stocks,
    })));
  } catch (error) {
    next(error);
  }
});

router.get('/:slug', async (req: AuthRequest, res: Response, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: {
        category: true,
        _count: {
          select: { stocks: { where: { isSold: false } } },
        },
      },
    });

    if (!product) {
      throw new AppError('Ürün bulunamadı', 404);
    }

    res.json({
      ...product,
      price: Number(product.price),
      stockCount: product._count.stocks,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const data = productSchema.parse(req.body);

    const existing = await prisma.product.findUnique({
      where: { slug: data.slug },
    });

    if (existing) {
      throw new AppError('Bu slug zaten kullanılıyor', 400);
    }

    const product = await prisma.product.create({
      data: {
        categoryId: data.categoryId,
        name: data.name,
        slug: data.slug,
        description: data.description,
        price: data.price,
        imageUrl: data.imageUrl,
      },
    });

    res.status(201).json({ ...product, price: Number(product.price) });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const { name, description, price, imageUrl, isActive, categoryId } = req.body;

    const updateData: any = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price) updateData.price = price;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (categoryId) updateData.categoryId = categoryId;

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: updateData,
    });

    res.json({ ...product, price: Number(product.price) });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    await prisma.product.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Ürün silindi' });
  } catch (error) {
    next(error);
  }
});

export default router;
