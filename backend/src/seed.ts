import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const adminPassword = await bcrypt.hash('admin123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@hesapsepetim.com' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@hesapsepetim.com',
      passwordHash: adminPassword,
      role: 'ADMIN',
      balance: 0,
      isActive: true,
    },
  });

  console.log('Admin created:', admin.email);

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'valorant-hesap' },
      update: {},
      create: {
        name: 'Valorant Hesap',
        slug: 'valorant-hesap',
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'lol-hesap' },
      update: {},
      create: {
        name: 'League of Legends Hesap',
        slug: 'lol-hesap',
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'fortnite-skin' },
      update: {},
      create: {
        name: 'Fortnite Skin',
        slug: 'fortnite-skin',
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'steam-hesap' },
      update: {},
      create: {
        name: 'Steam Hesap',
        slug: 'steam-hesap',
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'epic-games-hesap' },
      update: {},
      create: {
        name: 'Epic Games Hesap',
        slug: 'epic-games-hesap',
        isActive: true,
      },
    }),
  ]);

  console.log('Categories created');

  const products = await Promise.all([
    prisma.product.upsert({
      where: { slug: 'valorant-diamond-hesap' },
      update: {},
      create: {
        categoryId: categories[0].id,
        name: 'Valorant Diamond Hesap',
        slug: 'valorant-diamond-hesap',
        description: 'Valorant Diamond rank hesap, tüm ajanlar açık, skinleri mevcut',
        price: 250,
        isActive: true,
      },
    }),
    prisma.product.upsert({
      where: { slug: 'valorant-ascendant-hesap' },
      update: {},
      create: {
        categoryId: categories[0].id,
        name: 'Valorant Ascendant Hesap',
        slug: 'valorant-ascendant-hesap',
        description: 'Valorant Ascendant rank hesap',
        price: 150,
        isActive: true,
      },
    }),
    prisma.product.upsert({
      where: { slug: 'lol-diamond-hesap' },
      update: {},
      create: {
        categoryId: categories[1].id,
        name: 'League of Legends Diamond Hesap',
        slug: 'lol-diamond-hesap',
        description: 'LOL Diamond rank hesap, tüm şampiyonlar açık',
        price: 500,
        isActive: true,
      },
    }),
    prisma.product.upsert({
      where: { slug: 'fortnite-battle-pass-hesap' },
      update: {},
      create: {
        categoryId: categories[2].id,
        name: 'Fortnite Battle Pass Hesap',
        slug: 'fortnite-battle-pass-hesap',
        description: 'Fortnite tüm sezon Battle Pass açık hesap',
        price: 200,
        isActive: true,
      },
    }),
  ]);

  console.log('Products created');

  const codes = [
    'VAL-ABCD-1234-EFGH',
    'VAL-IJKL-5678-MNOP',
    'VAL-QRST-9012-UVWX',
    'VAL-YZAB-3456-CDEF',
    'VAL-GHIJ-7890-KLMN',
  ];

  await prisma.productStock.createMany({
    data: codes.map(code => ({
      productId: products[0].id,
      code,
      isSold: false,
    })),
  });

  console.log('Stocks created');

  await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      siteName: 'Hesap Sepetim',
      footerText: '© 2024 Hesap Sepetim - Tüm hakları saklıdır.',
    },
  });

  console.log('Site settings created');

  const legalPages = [
    {
      slug: 'kullanim-sartlari',
      title: 'Kullanım Şartları',
      content: `
# Kullanım Şartları

Hesap Sepetim'i kullanmadan önce lütfen bu kullanım şartlarını dikkatlice okuyun.

## Genel Koşullar

1. Hesap Sepetim'i yalnızca yasal amaçlar için kullanabilirsiniz.
2. Hesap oluşturarak bu şartları kabul etmiş sayılırsınız.
3. Hesabınızın güvenliğinden siz sorumlusunuz.

## Hesap Güvenliği

- Şifrenizi başkalarıyla paylaşmayın.
- Hesabınızda şüpheli aktivite fark ederseniz bizimle iletişime geçin.

## Yasaklı Aktiviteler

- Hesap satın almak için sahte ödeme yapmak
- Sistemde manipülasyon yapmak
- Başka kullanıcılara zarar vermek

Herhangi bir ihlal tespit edilirse hesabınız askıya alınabilir.
      `.trim(),
    },
    {
      slug: 'gizlilik-politikasi',
      title: 'Gizlilik Politikası',
      content: `
# Gizlilik Politikası

Bu gizlilik politikası, Hesap Sepetim'in kullanıcı verilerini nasıl topladığını, kullandığını ve koruduğunu açıklar.

## Toplanan Veriler

- Kullanıcı adı ve e-posta
- Sipariş geçmişi
- Ödeme bilgileri (güvenli şekilde işlenir)

## Verilerin Kullanımı

- Siparişlerinizi işlemek için
- Müşteri desteği sağlamak için
- Hizmetlerimizi geliştirmek için

## Veri Güvenliği

Tüm verileriniz şifrelenmiş bağlantılar üzerinden aktarılır ve güvenli sunucularda saklanır.
      `.trim(),
    },
    {
      slug: 'mesafeli-satis-sozlesmesi',
      title: 'Mesafeli Satış Sözleşmesi',
      content: `
# Mesafeli Satış Sözleşmesi

## Sözleşmenin Konusu

İşbu sözleşme, Hesap Sepetim üzerinden yapılan dijital ürün satışlarına ilişkin koşulları belirler.

## Dijital Ürünler

- Satın alınan dijital kodlar anında teslim edilir.
- Kodlar bir kez kullanıldığında iade edilemez.
- Stok durumu satın alma anında kontrol edilir.

## Ödeme

- Tüm ödemeler TL cinsindendir.
- Ödeme bildirimi onaylandıktan sonra bakiye eklenir.

## Sorumluluklar

- Satıcı, ürünün doğru şekilde tesliminden sorumludur.
- Alıcı, satın alma işleminden önce ürün açıklamalarını incelemelidir.
      `.trim(),
    },
  ];

  for (const page of legalPages) {
    await prisma.legalPage.upsert({
      where: { slug: page.slug },
      update: {},
      create: page,
    });
  }

  console.log('Legal pages created');

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
