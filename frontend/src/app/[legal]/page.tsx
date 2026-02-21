'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import { LegalPage } from '@/types';

export default function LegalPageView() {
  const { slug } = useParams();
  const [page, setPage] = useState<LegalPage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const res = await api.get(`/legal/${slug}`);
        setPage(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchPage();
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Sayfa bulunamadı</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8">{page.title}</h1>
        <div className="prose prose-invert max-w-none">
          {page.content.split('\n').map((line, i) => {
            if (line.startsWith('# ')) {
              return <h1 key={i} className="text-2xl font-bold mt-6 mb-4">{line.slice(2)}</h1>;
            }
            if (line.startsWith('## ')) {
              return <h2 key={i} className="text-xl font-semibold mt-5 mb-3">{line.slice(3)}</h2>;
            }
            if (line.startsWith('- ')) {
              return <li key={i} className="ml-4 text-textSecondary">{line.slice(2)}</li>;
            }
            if (line.match(/^\d+\./)) {
              return <p key={i} className="ml-4 text-textSecondary">{line}</p>;
            }
            if (line.trim()) {
              return <p key={i} className="text-textSecondary mb-2">{line}</p>;
            }
            return null;
          })}
        </div>
      </div>
    </div>
  );
}
