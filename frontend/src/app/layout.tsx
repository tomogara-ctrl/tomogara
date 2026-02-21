import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/hooks/useAuth';
import MainLayout from '@/components/layout/MainLayout';

export const metadata: Metadata = {
  title: 'Hesap Sepetim - Gaming Dijital Ürün & Hesap Satış Platformu',
  description: 'Valorant, League of Legends, Fortnite ve daha fazlası için hesap ve dijital kod satın alın.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body>
        <AuthProvider>
          <MainLayout>{children}</MainLayout>
        </AuthProvider>
      </body>
    </html>
  );
}
