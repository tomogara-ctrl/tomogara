'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/api';
import { useEffect, useState } from 'react';
import { SiteSettings } from '@/types';
import { ShoppingCart, User, LogOut, Menu, X, MessageCircle } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    api.get('/settings').then((res) => setSettings(res.data));
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-surface border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-glow">
                <ShoppingCart className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold neon-text">
                {settings?.siteName || 'Hesap Sepetim'}
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <Link
                href="/"
                className={`hover:text-primary transition-colors ${pathname === '/' ? 'text-primary' : ''}`}
              >
                Ana Sayfa
              </Link>
              <Link
                href="/ürünler"
                className={`hover:text-primary transition-colors ${pathname === '/ürünler' ? 'text-primary' : ''}`}
              >
                Ürünler
              </Link>
              <Link
                href="/çekilişler"
                className={`hover:text-primary transition-colors ${pathname === '/çekilişler' ? 'text-primary' : ''}`}
              >
                Çekilişler
              </Link>
            </nav>

            <div className="flex items-center gap-4">
              {user ? (
                <div className="flex items-center gap-4">
                  <Link href="/siparişlerim" className="text-textSecondary hover:text-primary transition-colors">
                    Siparişlerim
                  </Link>
                  <Link href="/bakiye" className="text-primary font-semibold">
                    {user.balance.toFixed(2)} TL
                  </Link>
                  {user.role === 'ADMIN' && (
                    <Link href="/admin" className="btn-secondary text-sm">
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={logout}
                    className="p-2 hover:text-primary transition-colors"
                    title="Çıkış yap"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link href="/giris" className="btn-secondary">
                    Giriş
                  </Link>
                  <Link href="/kayit" className="btn-primary">
                    Kayıt Ol
                  </Link>
                </div>
              )}

              <button
                className="md:hidden p-2"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border p-4 space-y-4">
            <Link href="/" className="block py-2">
              Ana Sayfa
            </Link>
            <Link href="/ürünler" className="block py-2">
              Ürünler
            </Link>
            <Link href="/çekilişler" className="block py-2">
              Çekilişler
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-surface border-t border-border py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Hesap Sepetim</h3>
              <p className="text-textSecondary text-sm">
                Gaming dünyasının en güvenilir dijital ürün ve hesap satış platformu.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Hızlı Linkler</h3>
              <ul className="space-y-2 text-textSecondary">
                <li><Link href="/ürünler" className="hover:text-primary">Ürünler</Link></li>
                <li><Link href="/çekilişler" className="hover:text-primary">Çekilişler</Link></li>
                <li><Link href="/iletisim" className="hover:text-primary">İletişim</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Yasal</h3>
              <ul className="space-y-2 text-textSecondary">
                <li><Link href="/kullanim-sartlari" className="hover:text-primary">Kullanım Şartları</Link></li>
                <li><Link href="/gizlilik-politikasi" className="hover:text-primary">Gizlilik Politikası</Link></li>
                <li><Link href="/mesafeli-satis-sozlesmesi" className="hover:text-primary">Mesafeli Satış Sözleşmesi</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">İletişim</h3>
              {settings?.whatsappNumber && (
                <a
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-textSecondary hover:text-primary"
                >
                  <MessageCircle className="w-5 h-5" />
                  WhatsApp
                </a>
              )}
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-border text-center text-textSecondary">
            <p>{settings?.footerText || '© 2024 Hesap Sepetim - Tüm hakları saklıdır.'}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
