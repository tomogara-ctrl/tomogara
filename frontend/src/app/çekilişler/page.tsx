'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { Giveaway } from '@/types';
import toast from 'react-hot-toast';
import { Gift, Users, Clock, Trophy } from 'lucide-react';

export default function GiveawaysPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [giveaways, setGiveaways] = useState<Giveaway[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGiveaways = async () => {
      try {
        const res = await api.get('/giveaways');
        setGiveaways(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchGiveaways();
  }, []);

  const handleJoin = async (giveawayId: string) => {
    if (!user) {
      router.push('/giris');
      return;
    }

    try {
      await api.post(`/giveaways/${giveawayId}/join`);
      toast.success('Çekilişe katıldınız!');
      
      const res = await api.get('/giveaways');
      setGiveaways(res.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Katılım başarısız');
    }
  };

  const isEnded = (endDate: string) => new Date(endDate) < new Date();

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
        <h1 className="text-3xl font-bold mb-8">Aktif Çekilişler</h1>

        {giveaways.length === 0 ? (
          <div className="text-center py-12">
            <Gift className="w-16 h-16 text-textSecondary mx-auto mb-4" />
            <p className="text-textSecondary">Aktif çekiliş yok</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {giveaways.map((giveaway) => (
              <div key={giveaway.id} className="card">
                {giveaway.imageUrl && (
                  <img
                    src={giveaway.imageUrl}
                    alt={giveaway.title}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />
                )}
                
                <div className="flex items-start justify-between mb-2">
                  <h2 className="text-xl font-semibold">{giveaway.title}</h2>
                  {giveaway.winnerUserId && (
                    <span className="bg-primary/20 text-primary text-xs px-2 py-1 rounded">
                      Sonuçlandı
                    </span>
                  )}
                </div>

                {giveaway.description && (
                  <p className="text-textSecondary text-sm mb-4">
                    {giveaway.description}
                  </p>
                )}

                <div className="flex items-center gap-4 mb-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Trophy className="w-4 h-4 text-primary" />
                    <span>{giveaway.prize}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4 text-textSecondary" />
                    <span>{giveaway.participantCount || 0} katılımcı</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 mb-4 text-sm">
                  <Clock className="w-4 h-4 text-textSecondary" />
                  <span>
                    {isEnded(giveaway.endDate)
                      ? 'Süre doldu'
                      : `Bitiş: ${new Date(giveaway.endDate).toLocaleDateString('tr-TR')}`}
                  </span>
                </div>

                {giveaway.winnerUserId ? (
                  <div className="bg-primary/10 rounded-lg p-3 text-center">
                    <p className="text-sm text-textSecondary">Kazanan</p>
                    <p className="font-semibold text-primary">
                      {giveaway.winnerUser?.username || ' Gizli'}
                    </p>
                  </div>
                ) : isEnded(giveaway.endDate) ? (
                  <button disabled className="btn-secondary w-full opacity-50">
                    Süre Doldu
                  </button>
                ) : (
                  <button
                    onClick={() => handleJoin(giveaway.id)}
                    className="btn-primary w-full"
                  >
                    Çekilişe Katıl
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
