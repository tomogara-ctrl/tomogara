# Hesap Sepetim - Gaming E-Ticaret Platformu

Production-ready, güvenli, ölçeklenebilir gaming hesap ve dijital ürün satış platformu.

## 🚀 Teknolojiler

### Backend
- **Node.js** + **Express**
- **PostgreSQL** + **Prisma ORM**
- **JWT** Authentication (Access + Refresh Token)
- **Socket.io** (Gerçek zamanlı destek)
- **Winston** Logging
- Security: Helmet, Rate Limiting, Input Validation

### Frontend
- **Next.js 14** (App Router)
- **TailwindCSS** (Neon Gaming Theme)
- **Socket.io Client**
- **Axios** + Interceptors

## 📋 Özellikler

- ✅ Kullanıcı sistemi (Kayıt/Giriş/JWT)
- ✅ Bakiye sistemi
- ✅ Otomatik dijital kod teslimatı
- ✅ Transaction-based stok düşme
- ✅ Admin Panel
- ✅ Sponsor modülü
- ✅ Çekiliş sistemi
- ✅ Gerçek zamanlı canlı destek (Socket.io)
- ✅ Yasal sayfalar (CMS)
- ✅ Site ayarları

## 🗄️ Veritabanı Şeması

```
users, categories, products, product_stocks
orders, order_items, payment_notifications
sponsors, giveaways, giveaway_participants
chat_messages, site_settings, legal_pages
refresh_tokens
```

## 📦 Kurulum

### Gereksinimler
- Node.js 18+
- PostgreSQL 14+

### 1. Backend Kurulumu

```bash
cd backend

# Env dosyasını düzenleyin
cp .env.example .env
# DATABASE_URL, JWT_SECRET'leri güncelleyin

# Bağımlılıkları yükle
npm install

# Prisma generate
npx prisma generate

# Veritabanı migrate
npx prisma migrate dev

# Seed verileri ekle
npm run seed

# Development sunucu başlat
npm run dev
```

Backend http://localhost:5000 çalışacak.

### 2. Frontend Kurulumu

```bash
cd frontend

# Bağımlılıkları yükle
npm install

# Development sunucu başlat
npm run dev
```

Frontend http://localhost:3000 çalışacak.

## 👤 Varsayılan Admin Hesabı

```
E-posta: admin@hesapsepetim.com
Şifre: admin123
```

## 🔌 API Endpoints

### Auth
- `POST /api/auth/register` - Kayı ol
- `POST /api/auth/login` - Giriş yap
- `POST /api/auth/refresh` - Token yenile
- `POST /api/auth/logout` - Çıkış yap
- `GET /api/auth/me` - Profil bilgisi

### Users (Admin)
- `GET /api/users` - Tüm kullanıcılar
- `GET /api/users/:id` - Kullanıcı detay
- `PATCH /api/users/:id` - Kullanıcı güncelle
- `DELETE /api/users/:id` - Kullanıcı sil

### Categories
- `GET /api/categories` - Aktif kategoriler
- `GET /api/categories/all` - Tüm kategoriler (Admin)
- `POST /api/categories` - Yeni kategori (Admin)
- `PATCH /api/categories/:id` - Güncelle (Admin)
- `DELETE /api/categories/:id` - Sil (Admin)

### Products
- `GET /api/products` - Aktif ürünler
- `GET /api/products/all` - Tüm ürünler (Admin)
- `GET /api/products/:slug` - Ürün detay
- `POST /api/products` - Yeni ürün (Admin)
- `PATCH /api/products/:id` - Güncelle (Admin)
- `DELETE /api/products/:id` - Sil (Admin)

### Stocks
- `GET /api/stocks/product/:productId` - Ürün stokları
- `POST /api/stocks/product/:productId` - Stok ekle (Admin)

### Orders
- `POST /api/orders/purchase` - Satın alma
- `GET /api/orders/my` - Kullanıcı siparişleri
- `GET /api/orders` - Tüm siparişler (Admin)

### Payments
- `POST /api/payments/notify` - Ödeme bildirimi
- `GET /api/payments/my` - Bildirimlerim
- `GET /api/payments` - Tüm bildirimler (Admin)
- `POST /api/payments/:id/approve` - Onayla (Admin)
- `POST /api/payments/:id/reject` - Reddet (Admin)

### Sponsors
- `GET /api/sponsors` - Aktif sponsorlar
- `GET /api/sponsors/all` - Tüm sponsorlar (Admin)
- `POST /api/sponsors` - Yeni sponsor (Admin)
- `DELETE /api/sponsors/:id` - Sil (Admin)

### Giveaways
- `GET /api/giveaways` - Aktif çekilişler
- `GET /api/giveaways/all` - Tüm çekilişler (Admin)
- `POST /api/giveaways` - Yeni çekiliş (Admin)
- `POST /api/giveaways/:id/join` - Katıl
- `POST /api/giveaways/:id/draw` - Çekiliş yap (Admin)

### Chat
- `GET /api/chat/admin/conversations` - Konuşmalar (Admin)
- `GET /api/chat/admin/user/:userId` - Kullanıcı mesajları (Admin)
- `GET /api/chat/my/:userId` - Mesajlar
- `POST /api/chat` - Mesaj gönder
- `GET /api/chat/unread-count` - Okunmamış sayısı

### Settings
- `GET /api/settings` - Site ayarları
- `PUT /api/settings` - Ayarları güncelle (Admin)

### Legal
- `GET /api/legal` - Tüm sayfalar
- `GET /api/legal/:slug` - Sayfa içeriği
- `POST /api/legal` - Yeni sayfa (Admin)
- `PUT /api/legal/:id` - Güncelle (Admin)

### Stats
- `GET /api/stats/dashboard` - Dashboard istatistikleri (Admin)
- `GET /api/stats/revenue-chart` - Gelir grafiği (Admin)
- `GET /api/stats/recent-orders` - Son siparişler (Admin)

## 🔐 Güvenlik

- JWT Access Token (15dk) + Refresh Token (7 gün)
- Bcrypt password hashing (salt 12)
- Rate Limiting (100 istek/15dk)
- Helmet.js
- CORS kontrolü
- SQL Injection koruması (Prisma ORM)
- Input validation (Zod)
- Global error handler
- Winston logging

## 📁 Proje Yapısı

```
hesap-sepetim/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.ts
│   │   │   └── logger.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   └── errorHandler.ts
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── categories/
│   │   │   ├── products/
│   │   │   ├── stocks/
│   │   │   ├── orders/
│   │   │   ├── payments/
│   │   │   ├── sponsors/
│   │   │   ├── giveaways/
│   │   │   ├── chat/
│   │   │   ├── settings/
│   │   │   ├── legal/
│   │   │   └── stats/
│   │   ├── utils/
│   │   │   ├── auth.ts
│   │   │   └── validation.ts
│   │   ├── index.ts
│   │   └── seed.ts
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── (admin)/page.tsx
    │   │   ├── (auth)/giris/page.tsx
    │   │   ├── (auth)/kayit/page.tsx
    │   │   ├── (main)/page.tsx
    │   │   ├── admin/
    │   │   ├── ürünler/
    │   │   ├── siparişlerim/
    │   │   ├── bakiye/
    │   │   └── çekilişler/
    │   ├── components/
    │   │   └── layout/
    │   ├── hooks/
    │   │   └── useAuth.ts
    │   ├── lib/
    │   │   ├── api.ts
    │   │   └── socket.ts
    │   └── types/
    │       └── index.ts
    ├── package.json
    └── tailwind.config.js
```

## ⚙️ Production Build

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm start
```

## 📝 Environment Variables

### Backend (.env)
```env
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://user:pass@localhost:5432/hesapsepetim
JWT_SECRET=your-super-secret-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPLIRES_IN=7d
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
CORS_ORIGIN=https://your-domain.com
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=https://api.your-domain.com
NEXT_PUBLIC_SOCKET_URL=https://api.your-domain.com
```

## 📄 Lisans

MIT
