'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import ProductRail from './ProductRail';
import ProductGridSection from './ProductGridSection';
import type { ProductCardData } from './ProductCard';
import AppImage from './AppImage';

export interface DeferredSpec {
  key: string;
  kind: 'rail' | 'grid' | 'budget' | 'editorial' | 'collections' | 'pins';
  title?: string;
  subtitle?: string;
  href?: string;
  label?: string;
  dark?: boolean;
  columns?: 4 | 5;
}

type FetchState = 'idle' | 'loading' | 'ready' | 'empty' | 'error';

const BUDGET_TIERS = [
  { label: 'Under ₹199', max: 199 },
  { label: 'Under ₹299', max: 299 },
  { label: 'Under ₹499', max: 499 },
  { label: 'Under ₹999', max: 999 },
  { label: 'Under ₹1999', max: 1999 },
];

function Skeleton() {
  return (
    <div className="py-12 bg-white" aria-hidden="true">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-8 w-56 bg-[#E9DED2]/60 rounded-lg mb-2 animate-pulse" />
        <div className="h-4 w-40 bg-[#E9DED2]/40 rounded mb-6 animate-pulse" />
        <div className="flex gap-4 overflow-hidden">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="w-[45vw] sm:w-56 md:w-60 flex-shrink-0">
              <div className="aspect-square bg-[#E9DED2]/40 rounded-xl animate-pulse" />
              <div className="h-4 w-3/4 bg-[#E9DED2]/40 rounded mt-3 animate-pulse" />
              <div className="h-4 w-1/2 bg-[#E9DED2]/30 rounded mt-2 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BudgetSection({ products }: { products: ProductCardData[] }) {
  if (products.length === 0) return null;
  return (
    <section className="py-12 bg-[#D6E1D7]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#252525]">Budget Finds</h2>
            <p className="text-gray-600 text-sm mt-1">Great products, gentle prices</p>
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-4 mb-2 [scrollbar-width:none]">
          {BUDGET_TIERS.map((t) => (
            <Link
              key={t.max}
              href={`/products?maxPrice=${t.max}`}
              className="flex-shrink-0 px-4 py-2 bg-white rounded-full border border-[#E9DED2] text-sm font-medium text-[#252525] hover:border-[#C5A88D] hover:shadow-sm transition-all"
            >
              {t.label}
            </Link>
          ))}
        </div>
        <ProductRail title="" subtitle="" viewAllHref="/products?maxPrice=499" viewAllLabel="" products={products} />
      </div>
    </section>
  );
}

interface SplitCard {
  title: string;
  sub: string;
  href: string;
  img: string | null;
  count: number;
}

function EditorialSplit({ cards }: { cards: SplitCard[] }) {
  if (cards.length === 0) return null;
  return (
    <section className="py-14 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {cards.map((c) => (
            <Link key={c.title} href={c.href} className="group relative rounded-3xl overflow-hidden aspect-[16/10] bg-[#E9DED2]">
              {c.img && (
                <AppImage
                  src={c.img}
                  alt={c.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="text-white font-serif text-2xl font-bold">{c.title}</h3>
                <p className="text-white/80 text-sm">{c.sub}</p>
                <span className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium text-white bg-white/15 backdrop-blur px-4 py-2 rounded-full">
                  Explore <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

interface CollectionItem {
  id: string;
  name: string;
  slug: string;
  _count: { products: number };
}

function CollectionsGrid({ collections }: { collections: CollectionItem[] }) {
  return (
    <section className="py-14 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#252525]">Curated Collections</h2>
          <p className="text-gray-500 text-sm mt-1">Handpicked edits for every mood</p>
        </div>
        {collections.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {collections.map((c) => (
              <Link
                key={c.id}
                href={`/collections/${c.slug}`}
                className="group bg-white rounded-2xl p-5 border border-[#E9DED2]/50 hover:shadow-md hover:-translate-y-0.5 transition-all"
              >
                <Sparkles className="w-6 h-6 text-[#C5A88D] mb-3" />
                <h3 className="font-semibold text-gray-900 group-hover:text-[#252525] text-sm">{c.name}</h3>
                <p className="text-xs text-gray-500 mt-1">{c._count.products} products</p>
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

interface PinItem {
  id: string;
  title: string;
  slug: string;
  images: { url: string }[];
}

function PinsGrid({ posts }: { posts: PinItem[] }) {
  if (posts.length === 0) return null;
  return (
    <section className="py-14 bg-gradient-to-br from-[#E9DED2] to-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#252525]">Pinterest Inspired Looks</h2>
            <p className="text-gray-600 text-sm">Style ideas you can actually shop</p>
          </div>
          <Link
            href="/pinterest"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[#252525] hover:text-[#C5A88D]"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/pinterest/${post.slug}`}
              className="group relative rounded-2xl overflow-hidden bg-gray-200"
              style={{ aspectRatio: post.id.length % 2 ? '3/4' : '4/5' }}
            >
              {post.images[0] && (
                <AppImage
                  src={post.images[0].url}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="text-white font-semibold text-sm line-clamp-2">{post.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Renders a homepage section only when it approaches the viewport.
 * Fetches its data on demand from /api/home-section so below-the-fold
 * product rails never ship in the initial HTML/JS payload.
 */
export default function DeferredSection({ spec }: { spec: DeferredSpec }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<FetchState>('idle');
  const [data, setData] = useState<unknown>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState((s) => (s === 'idle' ? 'loading' : s));
          io.disconnect();
        }
      },
      { rootMargin: '800px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (state !== 'loading') return;
    let cancelled = false;
    fetch(`/api/home-section?key=${encodeURIComponent(spec.key)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => {
        if (cancelled) return;
        const d = j?.data;
        setData(d);
        setState(Array.isArray(d) ? (d.length ? 'ready' : 'empty') : d ? 'ready' : 'empty');
      })
      .catch(() => {
        if (!cancelled) setState('error');
      });
    return () => {
      cancelled = true;
    };
  }, [state, spec.key]);

  if (state === 'idle' || state === 'loading') {
    return (
      <div ref={ref}>
        <Skeleton />
      </div>
    );
  }

  if (state !== 'ready') return <div ref={ref} />;

  const products = (Array.isArray(data) ? data : []) as ProductCardData[];

  let content: React.ReactNode = null;
  switch (spec.kind) {
    case 'rail':
      content = products.length ? (
        <ProductRail
          title={spec.title || ''}
          subtitle={spec.subtitle}
          viewAllHref={spec.href}
          viewAllLabel={spec.label || 'View All'}
          products={products}
          dark={spec.dark}
        />
      ) : null;
      break;
    case 'grid':
      content = products.length ? (
        <ProductGridSection
          title={spec.title || ''}
          subtitle={spec.subtitle}
          viewAllHref={spec.href}
          viewAllLabel={spec.label || 'View All'}
          products={products}
          columns={spec.columns}
        />
      ) : null;
      break;
    case 'budget':
      content = <BudgetSection products={products} />;
      break;
    case 'editorial':
      content = <EditorialSplit cards={(data as SplitCard[]) || []} />;
      break;
    case 'collections':
      content = <CollectionsGrid collections={(data as CollectionItem[]) || []} />;
      break;
    case 'pins':
      content = <PinsGrid posts={(data as PinItem[]) || []} />;
      break;
  }

  return <div ref={ref}>{content}</div>;
}
