'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { Product } from '@/types';
import toast from 'react-hot-toast';
import { ShoppingCart, Zap, Check } from 'lucide-react';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [showCodes, setShowCodes] = useState<string[]>([]);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/${slug}`);
        setProduct(res.data);
      } catch (error) {
        toast.error('Ürün bulunamadı');
        router.push('/ürünler');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug, router]);

  const handlePurchase = async () => {
    if (!user) {
      router.push('/giris');
      return;
    }

    setPurchasing(true);
    try {
      const res = await api.post('/orders/purchase', {
        productId: product!.id,
        quantity: 1,
      });

      setShowCodes(res.data.codes);
      toast.success('Satın alma başarılı!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Satın alma başarısız');
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="aspect-video bg-surface rounded-lg flex items-center justify-center">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <Zap className="w-24 h-24 text-textSecondary" />
            )}
          </div>

          <div>
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
            <p className="text-textSecondary mb-4">{product.category?.name}</p>

            <div className="text-4xl font-bold text-primary mb-6">
              {product.price.toFixed(2)} TL
            </div>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-textSecondary">Stok:</span>
              <span className={`font-semibold ${product.stockCount! > 0 ? 'text-success' : 'text-error'}`}>
                {product.stockCount} adet
              </span>
            </div>

            {product.description && (
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-2">Açıklama</h2>
                <p className="text-textSecondary whitespace-pre-wrap">{product.description}</p>
              </div>
            )}

            {showCodes.length > 0 ? (
              <div className="bg-surface border border-success rounded-lg p-6">
                <div className="flex items-center gap-2 text-success mb-4">
                  <Check className="w-6 h-6" />
                  <span className="font-semibold">Satın Alma Başarılı!</span>
                </div>
                <p className="text-sm text-textSecondary mb-2">Kodunuz:</p>
                <div className="bg-surfaceLight p-4 rounded font-mono break-all">
                  {showCodes[0]}
                </div>
                <button
                  onClick={() => setShowCodes([])}
                  className="btn-secondary mt-4 w-full"
                >
                  Tamam
                </button>
              </div>
            ) : (
              <button
                onClick={handlePurchase}
                disabled={purchasing || product.stockCount === 0 || !user}
                className="btn-primary w-full py-4 text-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ShoppingCart className="w-5 h-5" />
                {purchasing
                  ? 'İşlem yapılıyor...'
                  : product.stockCount === 0
                  ? 'Stokta yok'
                  : 'Satın Al'}
              </button>
            )}

            {!user && (
              <p className="text-center text-textSecondary mt-4">
                Satın almak için{' '}
                <span
                  onClick={() => router.push('/giris')}
                  className="text-primary cursor-pointer hover:underline"
                >
                  giriş yapın
                </span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
