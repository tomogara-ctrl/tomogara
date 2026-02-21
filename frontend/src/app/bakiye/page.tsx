'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { PaymentNotification } from '@/types';
import toast from 'react-hot-toast';
import { Wallet, Send, History } from 'lucide-react';

export default function BalancePage() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState<PaymentNotification[]>([]);

  useEffect(() => {
    if (!user) {
      router.push('/giris');
      return;
    }

    const fetchNotifications = async () => {
      try {
        const res = await api.get('/payments/my');
        setNotifications(res.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchNotifications();
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Geçerli bir tutar girin');
      return;
    }

    setLoading(true);
    try {
      await api.post('/payments/notify', {
        amount: parseFloat(amount),
        note: note || null,
      });

      toast.success('Ödeme bildirimi gönderildi');
      setAmount('');
      setNote('');

      const res = await api.get('/payments/my');
      setNotifications(res.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Bildirim gönnerilemedi');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">Bakiye Yönetimi</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <div className="card">
              <div className="flex items-center gap-3 mb-6">
                <Wallet className="w-6 h-6 text-primary" />
                <h2 className="text-xl font-semibold">Mevcut Bakiye</h2>
              </div>
              <p className="text-5xl font-bold text-primary">
                {user.balance.toFixed(2)} <span className="text-2xl">TL</span>
              </p>
            </div>

            <div className="card">
              <div className="flex items-center gap-3 mb-6">
                <Send className="w-6 h-6 text-primary" />
                <h2 className="text-xl font-semibold">Ödeme Bildirimi</h2>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Tutar (TL)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="input-field"
                    placeholder="Örneğin: 100"
                    min="1"
                    step="0.01"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Not (Opsiyonel)
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="input-field"
                    placeholder="Ödeme notu"
                    maxLength={500}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full disabled:opacity-50"
                >
                  {loading ? 'Gönderiliyor...' : 'Bildirim Gönder'}
                </button>
              </form>
            </div>
          </div>

          <div>
            <div className="card">
              <div className="flex items-center gap-3 mb-6">
                <History className="w-6 h-6 text-primary" />
                <h2 className="text-xl font-semibold">Geçmiş</h2>
              </div>
              {notifications.length === 0 ? (
                <p className="text-textSecondary text-center py-4">
                  Bildirim yok
                </p>
              ) : (
                <div className="space-y-3">
                  {notifications.slice(0, 10).map((n) => (
                    <div
                      key={n.id}
                      className="flex justify-between items-center py-2 border-b border-border last:border-0"
                    >
                      <div>
                        <p className="font-semibold">{Number(n.amount).toFixed(2)} TL</p>
                        <p className="text-xs text-textSecondary">
                          {new Date(n.createdAt).toLocaleDateString('tr-TR')}
                        </p>
                      </div>
                      <span
                        className={`text-sm ${
                          n.status === 'APPROVED'
                            ? 'text-success'
                            : n.status === 'REJECTED'
                            ? 'text-error'
                            : 'text-warning'
                        }`}
                      >
                        {n.status === 'APPROVED'
                          ? 'Onaylandı'
                          : n.status === 'REJECTED'
                          ? 'Reddedildi'
                          : 'Bekliyor'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
