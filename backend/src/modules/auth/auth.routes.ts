import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { hashPassword, comparePassword, generateTokens, verifyRefreshToken, TokenPayload } from '../../utils/auth';
import { registerSchema, loginSchema, refreshTokenSchema } from '../../utils/validation';
import { AppError } from '../../middleware/errorHandler';
import { authMiddleware, AuthRequest } from '../../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.post('/register', async (req: Request, res: Response, next) => {
  try {
    const data = registerSchema.parse(req.body);

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: data.email }, { username: data.username }],
      },
    });

    if (existingUser) {
      throw new AppError('Kullanıcı adı veya email zaten kullanılıyor', 400);
    }

    const passwordHash = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        username: data.username,
        email: data.email,
        passwordHash,
        role: 'USER',
        balance: 0,
      },
    });

    const tokens = generateTokens({
      userId: user.id,
      role: user.role,
      username: user.username,
    });

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: tokens.refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    res.status(201).json({
      message: 'Kayıt başarılı',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        balance: user.balance,
      },
      ...tokens,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req: Request, res: Response, next) => {
  try {
    const data = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new AppError('Email veya şifre hatalı', 401);
    }

    if (!user.isActive) {
      throw new AppError('Hesabınız askıya alınmış', 401);
    }

    const isValidPassword = await comparePassword(data.password, user.passwordHash);

    if (!isValidPassword) {
      throw new AppError('Email veya şifre hatalı', 401);
    }

    const tokens = generateTokens({
      userId: user.id,
      role: user.role,
      username: user.username,
    });

    await prisma.refreshToken.deleteMany({
      where: { userId: user.id },
    });

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: tokens.refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    res.json({
      message: 'Giriş başarılı',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        balance: Number(user.balance),
      },
      ...tokens,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/refresh', async (req: Request, res: Response, next) => {
  try {
    const data = refreshTokenSchema.parse(req.body);

    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: data.refreshToken },
      include: { user: true },
    });

    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new AppError('Geçersiz refresh token', 401);
    }

    const payload: TokenPayload = {
      userId: storedToken.user.id,
      role: storedToken.user.role,
      username: storedToken.user.username,
    };

    const tokens = generateTokens(payload);

    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: {
        token: tokens.refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    res.json({
      ...tokens,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', authMiddleware, async (req: AuthRequest, res: Response, next) => {
  try {
    await prisma.refreshToken.deleteMany({
      where: { userId: req.user!.userId },
    });

    res.json({ message: 'Çıkış başarılı' });
  } catch (error) {
    next(error);
  }
});

router.get('/me', authMiddleware, async (req: AuthRequest, res: Response, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        balance: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new AppError('Kullanıcı bulunamadı', 404);
    }

    res.json({
      ...user,
      balance: Number(user.balance),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
