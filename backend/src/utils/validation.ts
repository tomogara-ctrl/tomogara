import { z } from 'zod';

export const registerSchema = z.object({
  username: z.string().min(3).max(30),
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const categorySchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(100),
});

export const productSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(200),
  description: z.string().optional(),
  price: z.number().positive(),
  imageUrl: z.string().url().optional(),
});

export const stockSchema = z.object({
  productId: z.string().uuid(),
  codes: z.array(z.string()).min(1),
});

export const orderSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive().max(10),
});

export const paymentNotificationSchema = z.object({
  amount: z.number().positive(),
  note: z.string().max(500).optional(),
});

export const sponsorSchema = z.object({
  name: z.string().min(1).max(100),
  logoUrl: z.string().url().optional(),
  redirectUrl: z.string().url().optional(),
});

export const giveawaySchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  prize: z.string().min(1).max(200),
  imageUrl: z.string().url().optional(),
  endDate: z.string().datetime(),
});

export const siteSettingsSchema = z.object({
  siteName: z.string().min(1).max(100),
  logoDark: z.string().url().optional(),
  logoLight: z.string().url().optional(),
  instagramUrl: z.string().url().optional(),
  whatsappNumber: z.string().optional(),
  footerText: z.string().max(500).optional(),
});

export const legalPageSchema = z.object({
  slug: z.string().min(1).max(100),
  title: z.string().min(1).max(200),
  content: z.string().min(1),
});

export const chatMessageSchema = z.object({
  receiverId: z.string().uuid(),
  message: z.string().min(1).max(2000),
});

export const updateBalanceSchema = z.object({
  userId: z.string().uuid(),
  amount: z.number(),
  action: z.enum(['add', 'subtract']),
});
