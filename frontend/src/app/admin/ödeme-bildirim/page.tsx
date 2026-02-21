'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { Order, PaymentNotification } from '@/types';
import toast from 'react-hot-toast';
import { Check, X, Eye } from 'lucide-react';

export default function AdminPaymentsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState<PaymentNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      router.push('/');
      return;
    }

    api.get('/payments?status=PENDING').then((res) => {
      setNotifications(res.data.data || res.data);
      setLoading(false);
    });
  }, [user, router]);

  const handleApprove = async (id: string) => {
    try {
      await api.post(`/payments/${id}/approve`);
      toast.success('Ödeme onaylandı');
      setNotifications(notifications.filter((n) => n.id !== id));
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'İşlem başarısız');
    }
  };

  const handleReject = async (id: string) => {
    try {
      await api.post(`/payments/${id}/reject`);
      toast.success('Ödeme reddedildi');
      setNotifications(notifications.filter((n) => n.id !== id));
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'İşlem başarısız');
    }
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
        <h1 className="text-3xl font-bold mb-8">Ödeme Bildirimleri</h1>

        {notifications.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-textSecondary">Bekleyen ödeme bildirimi yok</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((n) => (
              <div key={n.id} className="card flex justify-between items-center">
                <div>
                  <p className="font-semibold text-lg">
                    {Number(n.amount).toFixed(2)} TL
                  </p>
                  <p className="text-textSecondary text-sm">
                    Kullanıcı ID: {n.userId.slice(0, 8)}...
                  </p>
                  {n.note && (
                    <p className="text-textSecondary text-sm mt-1">Not: {n.note}</p>
                  )}
                  <p className="text-textSecondary text-xs mt-1">
                    {new Date(n.createdAt).toLocaleString('tr-TR')}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleApprove(n.id)}
                    className="p-2 bg-success/20 text-success rounded hover:bg-success/30"
                  >
                    <Check className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleReject(n.id)}
                    className="p-2 bg-error/20 text-error rounded hover:bg-error/30"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
