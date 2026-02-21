import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { authMiddleware, adminGuard, AuthRequest } from '../../middleware/auth';
import { chatMessageSchema } from '../../utils/validation';

const router = Router();
const prisma = new PrismaClient();

router.get('/admin/conversations', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const messages = await prisma.chatMessage.findMany({
      orderBy: { createdAt: 'desc' },
    });

    const userIds = new Set<string>();
    messages.forEach(m => {
      userIds.add(m.senderId);
      userIds.add(m.receiverId);
    });

    const users = await prisma.user.findMany({
      where: { id: { in: Array.from(userIds) } },
      select: {
        id: true,
        username: true,
        email: true,
      },
    });

    const userMap = new Map(users.map(u => [u.id, u]));

    const conversations = new Map<string, {
      userId: string;
      username: string;
      lastMessage: string;
      lastMessageTime: Date;
      unreadCount: number;
    }>();

    messages.forEach(m => {
      const otherUserId = m.senderId === 'admin' ? m.receiverId : m.senderId;
      const otherUser = userMap.get(otherUserId);
      
      if (!otherUser) return;

      if (!conversations.has(otherUserId)) {
        conversations.set(otherUserId, {
          userId: otherUserId,
          username: otherUser.username,
          lastMessage: m.message,
          lastMessageTime: m.createdAt,
          unreadCount: m.receiverId === 'admin' && !m.isRead ? 1 : 0,
        });
      } else {
        const conv = conversations.get(otherUserId)!;
        if (m.receiverId === 'admin' && !m.isRead) {
          conv.unreadCount++;
        }
      }
    });

    res.json(Array.from(conversations.values()).sort((a, b) => 
      b.lastMessageTime.getTime() - a.lastMessageTime.getTime()
    ));
  } catch (error) {
    next(error);
  }
});

router.get('/admin/user/:userId', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const messages = await prisma.chatMessage.findMany({
      where: {
        OR: [
          { senderId: req.params.userId, receiverId: 'admin' },
          { senderId: 'admin', receiverId: req.params.userId },
        ],
      },
      orderBy: { createdAt: 'asc' },
    });

    await prisma.chatMessage.updateMany({
      where: {
        senderId: req.params.userId,
        receiverId: 'admin',
        isRead: false,
      },
      data: { isRead: true },
    });

    res.json(messages);
  } catch (error) {
    next(error);
  }
});

router.get('/my/:userId', authMiddleware, async (req: AuthRequest, res: Response, next) => {
  try {
    const currentUserId = req.user!.userId;

    const messages = await prisma.chatMessage.findMany({
      where: {
        OR: [
          { senderId: currentUserId, receiverId: req.params.userId },
          { senderId: req.params.userId, receiverId: currentUserId },
        ],
      },
      orderBy: { createdAt: 'asc' },
    });

    await prisma.chatMessage.updateMany({
      where: {
        senderId: req.params.userId,
        receiverId: currentUserId,
        isRead: false,
      },
      data: { isRead: true },
    });

    res.json(messages);
  } catch (error) {
    next(error);
  }
});

router.post('/', authMiddleware, async (req: AuthRequest, res: Response, next) => {
  try {
    const data = chatMessageSchema.parse(req.body);

    const message = await prisma.chatMessage.create({
      data: {
        senderId: req.user!.userId,
        receiverId: data.receiverId,
        message: data.message,
        isRead: false,
      },
    });

    res.status(201).json(message);
  } catch (error) {
    next(error);
  }
});

router.get('/unread-count', authMiddleware, async (req: AuthRequest, res: Response, next) => {
  try {
    const count = await prisma.chatMessage.count({
      where: {
        receiverId: req.user!.userId,
        isRead: false,
      },
    });

    res.json({ count });
  } catch (error) {
    next(error);
  }
});

export default router;
