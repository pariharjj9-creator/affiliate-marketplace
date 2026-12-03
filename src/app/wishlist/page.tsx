'use client';

import { useState, useEffect, useMemo } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard, { ProductCardData } from '@/components/ProductCard';
import { Heart, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { getWishlist, removeWishlistItem, StoredWishlistItem, WishlistEntry } from '@/lib/wishlist';

interface FetchedProduct {
  id: string;
  name: string;
  slug: string;
  affiliateUrl: string;
  originalPrice: unknown;
  currentPrice: unknown;
  discount: number | null;
  isFeatured: boolean;
  isTrending: boolean;
  isBestDeal: boolean;
  isNewArrival: boolean;
  platform: { name: string; slug: string };
  images: { url: string; altText?: string | null }[];
}

function entryToCard(e: WishlistEntry | FetchedProduct): ProductCardData {
  if ('platform' in e && e.platform && typeof e.platform === 'object') {
    return e as ProductCardData;
  }
  const en = e as WishlistEntry;
  return {
    id: en.id,
    name: en.name,
    slug: en.slug,
    affiliateUrl: en.affiliateUrl || '#',
    originalPrice: en.originalPrice,
    currentPrice: en.currentPrice,
    isFeatured: en.isFeatured,
    isTrending: en.isTrending,
    isBestDeal: en.isBestDeal,
    isNewArrival: en.isNewArrival,
    platform: en.platformName ? { name: en.platformName, slug: en.platformSlug || '' } : null,
    images: en.image ? [{ url: en.image }] : [],
  };
}

export default function WishlistPage() {
  const [items, setItems] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void Promise.resolve().then(() => {
    const stored: StoredWishlistItem[] = getWishlist();
    const objects = stored.filter(
      (i): i is WishlistEntry => typeof i === 'object' && i !== null
    );
    const stringIds = stored.filter((i): i is string => typeof i === 'string');

    const base = objects.map(entryToCard);
    setItems(base);

    if (stringIds.length === 0) {
      setLoading(false);
      return;
    }

    fetch(`/api/wishlist?ids=${stringIds.join(',')}`)
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((data) => {
        const fetched: FetchedProduct[] = data.products || [];
        setItems((prev) => [...prev, ...fetched.map((p) => ({ ...p, platform: p.platform }) as ProductCardData)]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    });
  }, []);

  const remove = (id: string) => {
    removeWishlistItem(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearAll = () => {
    if (confirm('Are you sure you want to clear your wishlist?')) {
      localStorage.removeItem('wishlist');
      setItems([]);
    }
  };

  const count = useMemo(() => items.length, [items]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#252525]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      <section className="bg-gradient-to-br from-[#E9DED2] to-[#FAF8F5] text-gray-900 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-3">
            <Heart className="w-8 h-8 text-[#252525]" />
            <h1 className="text-3xl lg:text-4xl font-bold font-serif text-[#252525]">My Wishlist</h1>
          </div>
          <p className="text-gray-700">
            {count} {count === 1 ? 'item' : 'items'} saved
          </p>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {items.length > 0 ? (
            <>
              <div className="flex justify-end mb-6">
                <button
                  onClick={clearAll}
                  className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear Wishlist
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                {items.map((item) => (
                  <div key={item.id} className="relative">
                    <ProductCard product={item} />
                    <button
                      onClick={() => remove(item.id)}
                      aria-label="Remove from wishlist"
                      className="absolute bottom-24 right-3 z-10 p-1.5 bg-white rounded-full shadow text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-20">
              <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Your wishlist is empty
              </h2>
              <p className="text-gray-600 mb-6">
                Save products you love by clicking the heart icon
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#252525] text-white rounded-lg hover:bg-[#1C1C1C] transition-colors"
              >
                Browse Products
              </Link>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
