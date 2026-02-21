'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { User } from '@/types';
import toast from 'react-hot-toast';
import { Trash2, Edit, Search } from 'lucide-react';

export default function AdminUsersPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      router.push('/');
      return;
    }
  }, [user, router]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get(`/users?page=${page}&limit=20`);
        setUsers(res.data.data || res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [page]);

  const handleDelete = async (userId: string) => {
    if (!confirm('Bu kullanıcıyı silmek istediğinize emin misiniz?')) return;

    try {
      await api.delete(`/users/${userId}`);
      toast.success('Kullanıcı silindi');
      setUsers(users.filter((u) => u.id !== userId));
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Silme başarısız');
    }
  };

  const toggleActive = async (userId: string, isActive: boolean) => {
    try {
      await api.patch(`/users/${userId}`, { isActive: !isActive });
      toast.success(isActive ? 'Hesap askıya alındı' : 'Hesap aktif edildi');
      setUsers(users.map((u) => (u.id === userId ? { ...u, isActive: !isActive } : u)));
    } catch (error: any) {
      toast.error('İşlem başarısız');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">Kullanıcılar</h1>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-textSecondary" />
            <input
              type="text"
              placeholder="Kullanıcı ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4">Kullanıcı Adı</th>
                <th className="text-left py-3 px-4">E-posta</th>
                <th className="text-left py-3 px-4">Rol</th>
                <th className="text-left py-3 px-4">Bakiye</th>
                <th className="text-left py-3 px-4">Durum</th>
                <th className="text-left py-3 px-4">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id} className="border-b border-border">
                  <td className="py-3 px-4">{u.username}</td>
                  <td className="py-3 px-4">{u.email}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        u.role === 'ADMIN'
                          ? 'bg-primary/20 text-primary'
                          : 'bg-surfaceLight text-textSecondary'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">{Number(u.balance).toFixed(2)} TL</td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => toggleActive(u.id, u.isActive)}
                      className={`px-2 py-1 rounded text-xs ${
                        u.isActive
                          ? 'bg-success/20 text-success'
                          : 'bg-error/20 text-error'
                      }`}
                    >
                      {u.isActive ? 'Aktif' : 'Pasif'}
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleDelete(u.id)}
                      className="p-2 text-error hover:bg-error/10 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-center gap-2 mt-6">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="btn-secondary"
          >
            Önceki
          </button>
          <span className="py-2 px-4">Sayfa {page}</span>
          <button onClick={() => setPage(page + 1)} className="btn-secondary">
            Sonraki
          </button>
        </div>
      </div>
    </div>
  );
}
