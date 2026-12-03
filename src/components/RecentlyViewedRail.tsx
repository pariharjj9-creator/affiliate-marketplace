'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, History } from 'lucide-react';
import ProductCard, { ProductCardData } from './ProductCard';
import { getRecentlyViewed } from '@/lib/recentlyViewed';
import type { WishlistEntry } from '@/lib/wishlist';

export default function RecentlyViewedRail({ title = 'Recently Viewed', max = 10 }: { title?: string; max?: number }) {
  const [items, setItems] = useState<WishlistEntry[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    const load = () => setItems(getRecentlyViewed().slice(0, max));
    load();
    window.addEventListener('recently-viewed-change', load);
    window.addEventListener('storage', load);
    return () => {
      window.removeEventListener('recently-viewed-change', load);
      window.removeEventListener('storage', load);
    };
  }, [max]);

  if (!mounted || items.length === 0) return null;

  const products: ProductCardData[] = items.map((i) => ({
    id: i.id,
    name: i.name,
    slug: i.slug,
    affiliateUrl: i.affiliateUrl || '#',
    currentPrice: i.currentPrice ?? null,
    originalPrice: i.originalPrice ?? null,
    platform: i.platformName ? { name: i.platformName, slug: i.platformSlug || '' } : null,
    images: i.image ? [{ url: i.image }] : [],
    isFeatured: i.isFeatured,
    isTrending: i.isTrending,
    isBestDeal: i.isBestDeal,
    isNewArrival: i.isNewArrival,
  }));

  return (
    <section className="py-12 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div className="flex items-center gap-2">
            <History className="w-6 h-6 text-[#C5A88D]" />
            <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#252525]">{title}</h2>
          </div>
          <Link href="/products" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[#252525] hover:text-[#C5A88D]">
            Browse all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x [scrollbar-width:none]">
          {products.map((p) => (
            <div key={p.id} className="flex-shrink-0 w-44 sm:w-52 snap-start">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
