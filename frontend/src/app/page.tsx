'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { Product, Category, Sponsor, Giveaway } from '@/types';
import { ChevronRight, Gift, Zap, Shield, Clock } from 'lucide-react';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [giveaways, setGiveaways] = useState<Giveaway[]>([]);

  useEffect(() => {
    Promise.all([
      api.get('/products?limit=8'),
      api.get('/categories'),
      api.get('/sponsors'),
      api.get('/giveaways'),
    ]).then(([p, c, s, g]) => {
      setProducts(p.data);
      setCategories(c.data);
      setSponsors(s.data);
      setGiveaways(g.data);
    });
  }, []);

  return (
    <div>
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-5xl font-bold mb-6">
              Gaming Dünyasının{' '}
              <span className="neon-text">En Güvenilir</span>{' '}
              Adresi
            </h1>
            <p className="text-xl text-textSecondary mb-8">
              Valorant, League of Legends, Fortnite ve daha fazlası için
              anında teslimat, güvenli ödeme ve 7/24 destek.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/ürünler" className="btn-primary text-lg px-8 py-3 inline-flex items-center justify-center gap-2">
                Ürünleri Keşfet <ChevronRight className="w-5 h-5" />
              </Link>
              <Link href="/kayit" className="btn-secondary text-lg px-8 py-3">
                Hemen Kayıt Ol
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-surface">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-4 p-4">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Anında Teslimat</h3>
                <p className="text-textSecondary text-sm">Satın alma sonrası kodun anında</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Güvenli Ödeme</h3>
                <p className="text-textSecondary text-sm">%100 güvenli alışveriş</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">7/24 Destek</h3>
                <p className="text-textSecondary text-sm">Canlı destek her zaman</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                <Gift className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Çekilişler</h3>
                <p className="text-textSecondary text-sm">Fırsatları kaçırma</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold mb-8">Kategoriler</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/ürünler?kategori=${category.slug}`}
                  className="card text-center py-6 hover:scale-105 transition-transform"
                >
                  <h3 className="font-semibold text-lg">{category.name}</h3>
                  <p className="text-textSecondary text-sm mt-1">
                    {category._count?.products || 0} ürün
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="py-16 bg-surface">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold">Popüler Ürünler</h2>
              <Link href="/ürünler" className="text-primary hover:underline">
                Tümünü Gör →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/ürün/${product.slug}`}
                  className="card group"
                >
                  <div className="aspect-video bg-surfaceLight rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                      />
                    ) : (
                      <Zap className="w-12 h-12 text-textSecondary" />
                    )}
                  </div>
                  <h3 className="font-semibold mb-2 line-clamp-2">{product.name}</h3>
                  <div className="flex justify-between items-center">
                    <span className="text-primary font-bold text-xl">
                      {product.price.toFixed(2)} TL
                    </span>
                    <span className="text-textSecondary text-sm">
                      {product.stockCount || 0} adet
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {giveaways.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold">Aktif Çekilişler</h2>
              <Link href="/çekilişler" className="text-primary hover:underline">
                Tümünü Gör →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {giveaways.slice(0, 3).map((giveaway) => (
                <div key={giveaway.id} className="card relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-primary text-white text-xs px-3 py-1 rounded-bl-lg">
                    Aktif
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{giveaway.title}</h3>
                  <p className="text-primary font-bold mb-4">Ödül: {giveaway.prize}</p>
                  <Link
                    href={`/çekiliş/${giveaway.id}`}
                    className="btn-secondary w-full text-center block"
                  >
                    Katıl
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {sponsors.length > 0 && (
        <section className="py-16 bg-surface">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold text-center mb-8">Sponsorlarımız</h2>
            <div className="flex flex-wrap justify-center gap-8">
              {sponsors.map((sponsor) => (
                <a
                  key={sponsor.id}
                  href={sponsor.redirectUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-40 h-20 bg-surfaceLight rounded-lg flex items-center justify-center p-4 hover:border-primary border border-transparent transition-colors"
                >
                  {sponsor.logoUrl ? (
                    <img src={sponsor.logoUrl} alt={sponsor.name} className="max-w-full max-h-full" />
                  ) : (
                    <span className="text-textSecondary">{sponsor.name}</span>
                  )}
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
