'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { SiteSettings, LegalPage } from '@/types';
import toast from 'react-hot-toast';
import { Save, Plus } from 'lucide-react';

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [legalPages, setLegalPages] = useState<LegalPage[]>([]);
  const [activeTab, setActiveTab] = useState<'settings' | 'legal'>('settings');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [settingsForm, setSettingsForm] = useState({
    siteName: '',
    logoDark: '',
    logoLight: '',
    instagramUrl: '',
    whatsappNumber: '',
    footerText: '',
  });

  const [editingPage, setEditingPage] = useState<LegalPage | null>(null);
  const [pageForm, setPageForm] = useState({ title: '', content: '' });

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      router.push('/');
      return;
    }

    Promise.all([api.get('/settings'), api.get('/legal')]).then(([s, l]) => {
      setSettings(s.data);
      setLegalPages(l.data);
      setSettingsForm({
        siteName: s.data.siteName || '',
        logoDark: s.data.logoDark || '',
        logoLight: s.data.logoLight || '',
        instagramUrl: s.data.instagramUrl || '',
        whatsappNumber: s.data.whatsappNumber || '',
        footerText: s.data.footerText || '',
      });
      setLoading(false);
    });
  }, [user, router]);

  const saveSettings = async () => {
    setSaving(true);
    try {
      await api.put('/settings', settingsForm);
      toast.success('Ayarlar kaydedildi');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Kaydetme başarısız');
    } finally {
      setSaving(false);
    }
  };

  const saveLegalPage = async () => {
    if (!editingPage) return;
    setSaving(true);
    try {
      await api.put(`/legal/${editingPage.id}`, pageForm);
      toast.success('Sayfa kaydedildi');
      const res = await api.get('/legal');
      setLegalPages(res.data);
      setEditingPage(null);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Kaydetme başarısız');
    } finally {
      setSaving(false);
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
        <h1 className="text-3xl font-bold mb-8">Site Ayarları</h1>

        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 rounded ${
              activeTab === 'settings' ? 'bg-primary text-white' : 'btn-secondary'
            }`}
          >
            Genel Ayarlar
          </button>
          <button
            onClick={() => setActiveTab('legal')}
            className={`px-4 py-2 rounded ${
              activeTab === 'legal' ? 'bg-primary text-white' : 'btn-secondary'
            }`}
          >
            Yasal Sayfalar
          </button>
        </div>

        {activeTab === 'settings' && (
          <div className="card max-w-2xl">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Site Adı</label>
                <input
                  type="text"
                  value={settingsForm.siteName}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, siteName: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Logo URL (Koyu)</label>
                <input
                  type="url"
                  value={settingsForm.logoDark}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, logoDark: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Logo URL (Açık)</label>
                <input
                  type="url"
                  value={settingsForm.logoLight}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, logoLight: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Instagram URL</label>
                <input
                  type="url"
                  value={settingsForm.instagramUrl}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">WhatsApp Numarası</label>
                <input
                  type="text"
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                  }
                  className="input-field"
                  placeholder="905551234567"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Footer Metni</label>
                <textarea
                  value={settingsForm.footerText}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, footerText: e.target.value })
                  }
                  className="input-field"
                  rows={2}
                />
              </div>
              <button
                onClick={saveSettings}
                disabled={saving}
                className="btn-primary flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'legal' && (
          <div className="space-y-4">
            {editingPage ? (
              <div className="card max-w-2xl">
                <h3 className="text-xl font-semibold mb-4">Sayfa Düzenle</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Başlık</label>
                    <input
                      type="text"
                      value={pageForm.title}
                      onChange={(e) =>
                        setPageForm({ ...pageForm, title: e.target.value })
                      }
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">İçerik</label>
                    <textarea
                      value={pageForm.content}
                      onChange={(e) =>
                        setPageForm({ ...pageForm, content: e.target.value })
                      }
                      className="input-field font-mono"
                      rows={15}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={saveLegalPage}
                      disabled={saving}
                      className="btn-primary"
                    >
                      Kaydet
                    </button>
                    <button
                      onClick={() => setEditingPage(null)}
                      className="btn-secondary"
                    >
                      İptal
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {legalPages.map((page) => (
                  <div key={page.id} className="card">
                    <h3 className="font-semibold mb-2">{page.title}</h3>
                    <p className="text-textSecondary text-sm mb-4">/{page.slug}</p>
                    <button
                      onClick={() => {
                        setEditingPage(page);
                        setPageForm({ title: page.title, content: page.content });
                      }}
                      className="btn-secondary w-full"
                    >
                      Düzenle
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
