'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { DashboardStats } from '@/types';
import { Users, Package, ShoppingCart, DollarSign, Gift, Activity } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      router.push('/');
      return;
    }

    const fetchStats = async () => {
      try {
        const res = await api.get('/stats/dashboard');
        setStats(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user, router]);

  if (loading || !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const cards = [
    {
      title: 'Toplam Kullanıcı',
      value: stats.users.total,
      icon: Users,
      color: 'text-blue-500',
    },
    {
      title: 'Toplam Sipariş',
      value: stats.orders.total,
      icon: ShoppingCart,
      color: 'text-purple-500',
    },
    {
      title: 'Bugün Gelir',
      value: `${stats.revenue.today.toFixed(2)} TL`,
      icon: DollarSign,
      color: 'text-green-500',
    },
    {
      title: 'Bu Ay Gelir',
      value: `${stats.revenue.month.toFixed(2)} TL`,
      icon: Activity,
      color: 'text-yellow-500',
    },
    {
      title: 'Bekleyen Ödeme',
      value: stats.payments.pending,
      icon: Gift,
      color: 'text-orange-500',
    },
    {
      title: 'Aktif Ürün',
      value: `${stats.products.active}/${stats.products.total}`,
      icon: Package,
      color: 'text-red-500',
    },
  ];

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">Admin Panel</h1>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {cards.map((card, i) => (
            <div key={i} className="card">
              <div className="flex items-center justify-between mb-2">
                <span className="text-textSecondary text-sm">{card.title}</span>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <p className="text-2xl font-bold">{card.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/admin/kullanıcılar" className="card hover:border-primary">
            <h3 className="font-semibold mb-2">Kullanıcılar</h3>
            <p className="text-textSecondary text-sm">Kullanıcıları yönet</p>
          </Link>
          <Link href="/admin/ürünler" className="card hover:border-primary">
            <h3 className="font-semibold mb-2">Ürünler</h3>
            <p className="text-textSecondary text-sm">Ürün ve stok yönetimi</p>
          </Link>
          <Link href="/admin/siparişler" className="card hover:border-primary">
            <h3 className="font-semibold mb-2">Siparişler</h3>
            <p className="text-textSecondary text-sm">Siparişleri görüntüle</p>
          </Link>
          <Link href="/admin/ödeme-bildirim" className="card hover:border-primary">
            <h3 className="font-semibold mb-2">Ödeme Bildirimleri</h3>
            <p className="text-textSecondary text-sm">Bekleyen: {stats.payments.pending}</p>
          </Link>
          <Link href="/admin/kategoriler" className="card hover:border-primary">
            <h3 className="font-semibold mb-2">Kategoriler</h3>
            <p className="text-textSecondary text-sm">Kategori yönetimi</p>
          </Link>
          <Link href="/admin/sponsorlar" className="card hover:border-primary">
            <h3 className="font-semibold mb-2">Sponsorlar</h3>
            <p className="text-textSecondary text-sm">Sponsor yönetimi</p>
          </Link>
          <Link href="/admin/çekilişler" className="card hover:border-primary">
            <h3 className="font-semibold mb-2">Çekilişler</h3>
            <p className="text-textSecondary text-sm">Aktif: {stats.giveaways.active}</p>
          </Link>
          <Link href="/admin/ayarlar" className="card hover:border-primary">
            <h3 className="font-semibold mb-2">Site Ayarları</h3>
            <p className="text-textSecondary text-sm">Site ve yasal sayfalar</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
