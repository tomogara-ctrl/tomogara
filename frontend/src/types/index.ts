export interface User {
  id: string;
  username: string;
  email: string;
  role: 'USER' | 'ADMIN';
  balance: number;
  isActive: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  createdAt: string;
  _count?: {
    products: number;
  };
}

export interface Product {
  id: string;
  categoryId: string;
  category?: Category;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  stockCount?: number;
  _count?: {
    stocks: number;
  };
}

export interface Order {
  id: string;
  userId: string;
  user?: User;
  totalAmount: number;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  createdAt: string;
  items: OrderItem[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  product?: Product;
  deliveredCode: string | null;
  priceAtPurchase: number;
  createdAt: string;
}

export interface PaymentNotification {
  id: string;
  userId: string;
  amount: number;
  note: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  reviewedAt: string | null;
}

export interface Sponsor {
  id: string;
  name: string;
  logoUrl: string | null;
  redirectUrl: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface Giveaway {
  id: string;
  title: string;
  description: string | null;
  prize: string;
  imageUrl: string | null;
  endDate: string;
  isActive: boolean;
  winnerUserId: string | null;
  winnerUser?: User;
  createdAt: string;
  participantCount?: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface SiteSettings {
  id: string;
  siteName: string;
  logoDark: string | null;
  logoLight: string | null;
  instagramUrl: string | null;
  whatsappNumber: string | null;
  footerText: string | null;
}

export interface LegalPage {
  id: string;
  slug: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  users: {
    total: number;
  };
  orders: {
    total: number;
    today: number;
    month: number;
    todayCompleted: number;
    monthCompleted: number;
  };
  revenue: {
    today: number;
    month: number;
  };
  payments: {
    pending: number;
  };
  products: {
    total: number;
    active: number;
  };
  sponsors: {
    total: number;
  };
  giveaways: {
    active: number;
  };
}
