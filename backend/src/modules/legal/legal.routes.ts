import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { authMiddleware, adminGuard, AuthRequest } from '../../middleware/auth';
import { legalPageSchema } from '../../utils/validation';

const router = Router();
const prisma = new PrismaClient();

const DEFAULT_PAGES = [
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

router.get('/', async (req: AuthRequest, res: Response, next) => {
  try {
    const pages = await prisma.legalPage.findMany({
      orderBy: { title: 'asc' },
    });

    if (pages.length === 0) {
      await prisma.legalPage.createMany({
        data: DEFAULT_PAGES,
      });
      const newPages = await prisma.legalPage.findMany();
      return res.json(newPages);
    }

    res.json(pages);
  } catch (error) {
    next(error);
  }
});

router.get('/:slug', async (req: AuthRequest, res: Response, next) => {
  try {
    const page = await prisma.legalPage.findUnique({
      where: { slug: req.params.slug },
    });

    if (!page) {
      throw new AppError('Sayfa bulunamadı', 404);
    }

    res.json(page);
  } catch (error) {
    next(error);
  }
});

router.post('/', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const data = legalPageSchema.parse(req.body);

    const existing = await prisma.legalPage.findUnique({
      where: { slug: data.slug },
    });

    if (existing) {
      throw new AppError('Bu slug zaten kullanılıyor', 400);
    }

    const page = await prisma.legalPage.create({
      data,
    });

    res.status(201).json(page);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    const { title, content } = req.body;

    const page = await prisma.legalPage.update({
      where: { id: req.params.id },
      data: {
        title,
        content,
      },
    });

    res.json(page);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authMiddleware, adminGuard, async (req: AuthRequest, res: Response, next) => {
  try {
    await prisma.legalPage.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Sayfa silindi' });
  } catch (error) {
    next(error);
  }
});

export default router;
