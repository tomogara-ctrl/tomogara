'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { Order } from '@/types';
import { Package, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function OrdersPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.push('/giris');
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders/my');
        setOrders(res.data.data || res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, router]);

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    toast.success('Kod kopyalandı!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">Siparişlerim</h1>

        {orders.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-textSecondary mx-auto mb-4" />
            <p className="text-textSecondary">Henüz siparişiniz yok</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="card">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-sm text-textSecondary">
                      Sipariş No: {order.id.slice(0, 8)}
                    </p>
                    <p className="text-xs text-textSecondary">
                      {new Date(order.createdAt).toLocaleString('tr-TR')}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded text-sm ${
                      order.status === 'COMPLETED'
                        ? 'bg-success/20 text-success'
                        : order.status === 'PENDING'
                        ? 'bg-warning/20 text-warning'
                        : 'bg-error/20 text-error'
                    }`}
                  >
                    {order.status === 'COMPLETED'
                      ? 'Tamamlandı'
                      : order.status === 'PENDING'
                      ? 'Bekliyor'
                      : 'Başarısız'}
                  </span>
                </div>

                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center py-2 border-t border-border"
                    >
                      <div>
                        <p className="font-semibold">{item.product?.name}</p>
                        {item.deliveredCode && (
                          <div className="flex items-center gap-2 mt-1">
                            <code className="bg-surfaceLight px-2 py-1 rounded text-sm">
                              {item.deliveredCode}
                            </code>
                            <button
                              onClick={() =>
                                copyCode(item.deliveredCode!, item.id)
                              }
                              className="p-1 hover:text-primary"
                            >
                              {copiedId === item.id ? (
                                <Check className="w-4 h-4 text-success" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                      <span className="font-semibold">
                        {Number(item.priceAtPurchase).toFixed(2)} TL
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
                  <span className="font-bold text-lg">Toplam</span>
                  <span className="font-bold text-xl text-primary">
                    {Number(order.totalAmount).toFixed(2)} TL
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
