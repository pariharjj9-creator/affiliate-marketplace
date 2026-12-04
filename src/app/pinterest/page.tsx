import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { Search, Sparkles, Flame, LayoutGrid } from 'lucide-react';
import Link from 'next/link';
import MasonryGrid from '@/components/MasonryGrid';
import Pagination from '@/components/Pagination';
import type { Prisma } from '@prisma/client';
import AppImage from '@/components/AppImage';

const postInclude = {
  images: { orderBy: { order: 'asc' as const } },
  collection: { select: { name: true, slug: true } },
  products: {
    include: {
      product: {
        select: {
          id: true, name: true, slug: true,
          currentPrice: true, originalPrice: true,
          platform: { select: { name: true } },
          images: { where: { isMain: true }, take: 1 },
        },
      },
    },
  },
} satisfies Prisma.InspirationPostInclude;

type PostWithRelations = Prisma.InspirationPostGetPayload<{ include: typeof postInclude }>;

const FEED_PAGE_SIZE = 24;
const postOrder = [{ isFeatured: 'desc' as const }, { isTrending: 'desc' as const }, { displayOrder: 'desc' as const }, { createdAt: 'desc' as const }];

async function getPinterestData(cat?: string, q?: string, page = 1) {
  const baseWhere: Prisma.InspirationPostWhereInput = { isActive: true };
  if (cat) baseWhere.pinCategory = cat;
  if (q) {
    baseWhere.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
    ];
  }
  const feedWhere: Prisma.InspirationPostWhereInput = { ...baseWhere, isFeatured: false };

  const [featured, trending, feed, feedTotal, collections, allCategories, pageConfig] = await Promise.all([
    prisma.inspirationPost.findMany({
      where: { ...baseWhere, isFeatured: true },
      include: postInclude,
      orderBy: postOrder,
      take: 4,
    }),
    prisma.inspirationPost.findMany({
      where: { ...baseWhere, isFeatured: false, isTrending: true },
      include: postInclude,
      orderBy: postOrder,
      take: 8,
    }),
    prisma.inspirationPost.findMany({
      where: feedWhere,
      include: postInclude,
      orderBy: postOrder,
      skip: (page - 1) * FEED_PAGE_SIZE,
      take: FEED_PAGE_SIZE,
    }),
    prisma.inspirationPost.count({ where: feedWhere }),
    prisma.inspirationCollection.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      take: 12,
    }),
    prisma.inspirationPost.findMany({
      where: { isActive: true, pinCategory: { not: null } },
      select: { pinCategory: true },
      distinct: ['pinCategory'],
    }),
    prisma.page.findUnique({ where: { slug: 'pinterest' } }),
  ]);

  return {
    featured,
    trending,
    feed,
    feedTotal,
    collections,
    categories: allCategories.map((c) => c.pinCategory).filter(Boolean) as string[],
    pageSections: ((pageConfig?.sections ?? (pageConfig?.layoutConfig as { sections?: unknown[] } | null)?.sections) as unknown[]) || [],
  };
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string }> }) {
  const { q, cat } = await searchParams;
  const suffix = q ? ` — "${q}"` : cat ? ` — ${cat}` : '';
  return {
    title: `Pinterest Discovery${suffix} - Affiliate Marketplace`,
    description: 'Discover shoppable fashion, home and lifestyle inspiration. Save pins, build boards and shop the look.',
  };
}

export default async function PinterestPage({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string; page?: string }> }) {
  const { q, cat, page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam || '1', 10) || 1);
  const { featured, trending, feed, feedTotal, collections, categories, pageSections } = await getPinterestData(cat, q?.trim() || undefined, page);

  // CMS-driven section ordering & visibility (admin page builder, slug 'pinterest')
  const DEFAULT_ORDER = ['hero', 'categories', 'featured', 'trending', 'feed'];
  const cmsSections = Array.isArray(pageSections)
    ? pageSections.filter((s): s is { type: string; enabled?: boolean; visible?: boolean; config?: Record<string, unknown> } =>
        typeof s === 'object' && s !== null && 'type' in s && typeof (s as { type?: unknown }).type === 'string'
      ).map((s) => ({ type: s.type, enabled: s.enabled !== false && s.visible !== false, config: s.config || {} }))
    : [];
  const enabled = (t: string) => {
    const f = cmsSections.find((s) => s.type === t);
    return f ? f.enabled : true;
  };
  const order = cmsSections.length
    ? [...cmsSections.map((s) => s.type), ...DEFAULT_ORDER.filter((t) => !cmsSections.some((s) => s.type === t))]
    : DEFAULT_ORDER;



  const toCard = (p: PostWithRelations) => ({
    ...p,
    products: p.products.map((ip) => ({
      product: {
        ...ip.product,
        currentPrice: ip.product.currentPrice ? Number(ip.product.currentPrice) : null,
        originalPrice: ip.product.originalPrice ? Number(ip.product.originalPrice) : null,
      },
    })),
  });

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      {/* Hero */}
      {enabled('hero') && (
      <section className="bg-white border-b border-[#E9DED2]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E60023]/10 text-[#E60023] text-sm font-semibold mb-5">
            <Sparkles className="w-4 h-4" /> Discovery, reimagined
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold font-serif text-[#252525] mb-4">
            Find your next <span className="text-[#E60023]">obsession</span>
          </h1>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto mb-8">
            Shoppable inspiration for fashion, rooms, beauty and lifestyle — every pin linked to real products.
          </p>
          <form action="/pinterest" method="get" className="max-w-xl mx-auto flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="search"
                name="q"
                defaultValue={q || ''}
                placeholder="Search inspiration — outfits, rooms, gifts…"
                className="w-full pl-12 pr-4 py-3.5 rounded-full border border-[#E9DED2] bg-[#FAF8F5] focus:outline-none focus:border-[#E60023] focus:ring-2 focus:ring-[#E60023]/20 text-[#252525]"
              />
            </div>
            <button type="submit" className="px-6 py-3.5 bg-[#E60023] text-white font-semibold rounded-full hover:bg-[#ad081b] transition-colors">
              Search
            </button>
          </form>
        </div>
      </section>
      )}

      {/* Category chips */}
      {enabled('categories') && (categories.length > 0 || collections.length > 0) && (
        <section className="py-6 bg-white sticky top-16 z-30 border-b border-[#E9DED2]/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              <Link
                href="/pinterest"
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  !cat ? 'bg-[#252525] text-white' : 'bg-[#FAF8F5] text-[#252525] border border-[#E9DED2] hover:border-[#E60023]'
                }`}
              >
                All Pins
              </Link>
              {categories.map((c) => (
                <Link
                  key={c}
                  href={`/pinterest?cat=${encodeURIComponent(c)}`}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    cat === c ? 'bg-[#E60023] text-white' : 'bg-[#FAF8F5] text-[#252525] border border-[#E9DED2] hover:border-[#E60023]'
                  }`}
                >
                  {c}
                </Link>
              ))}
              {collections.slice(0, 6).map((c) => (
                <Link
                  key={c.id}
                  href={`/pinterest/collections/${c.slug}`}
                  className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium bg-white text-[#252525] border border-dashed border-[#C5A88D] hover:border-[#E60023] transition-colors"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Active filter banner */}
      {(q || cat) && (
        <div className="bg-[#E60023]/5 border-b border-[#E60023]/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
            <p className="text-sm text-[#252525]">
              {feedTotal} pin{feedTotal === 1 ? '' : 's'} {q ? <>for &ldquo;{q}&rdquo;</> : null} {cat ? <>in {cat}</> : null}
            </p>
            <Link href="/pinterest" className="text-sm font-medium text-[#E60023] hover:underline">Clear filters</Link>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {order
          .filter((t) => ['featured', 'trending', 'feed'].includes(t) && enabled(t))
          .map((t) => {
            if (t === 'featured')
              return featured.length > 0 && !q && !cat ? (
          <section key="featured" className="py-12">
            <div className="flex items-end justify-between mb-6">
              <div>
                <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#252525]">Featured Pins</h2>
                <p className="text-gray-500 text-sm mt-1">Hand-picked inspiration</p>
              </div>
              <Link href="/pinterest/saved" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[#E60023] hover:underline">
                <LayoutGrid className="w-4 h-4" /> My Boards
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {featured.map((p) => (
                <Link key={p.id} href={`/pinterest/${p.slug}`} className="group relative rounded-2xl overflow-hidden bg-white border border-[#E9DED2]/60 hover:shadow-lg transition-all">
                  <div className="aspect-[3/4] bg-[#E9DED2]/40">
                    {p.images[0] && <AppImage src={p.images[0].url} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy"  fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />}
                  </div>
                  <div className="p-3">
                    <h3 className="font-semibold text-sm text-[#252525] line-clamp-2">{p.title}</h3>
                    {p.pinCategory && <p className="text-xs text-[#8A6F52] mt-1">{p.pinCategory}</p>}
                  </div>
                </Link>
              ))}
            </div>
          </section>
              ) : null;
            if (t === 'trending')
              return trending.length > 0 && !q && !cat ? (
          <section key="trending" className="py-8">
            <div className="flex items-center gap-2 mb-6">
              <Flame className="w-6 h-6 text-[#E60023]" />
              <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#252525]">Trending Now</h2>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 snap-x [scrollbar-width:none]">
              {trending.map((p) => (
                <Link key={p.id} href={`/pinterest/${p.slug}`} className="group flex-shrink-0 snap-start w-44 sm:w-52">
                  <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-white border border-[#E9DED2]/60 group-hover:shadow-lg transition-all">
                    {p.images[0] && <AppImage src={p.images[0].url} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy"  fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />}
                  </div>
                  <h3 className="font-semibold text-sm text-[#252525] mt-2 line-clamp-2">{p.title}</h3>
                </Link>
              ))}
            </div>
          </section>
              ) : null;
            return (
          <section key="feed" className="py-8 pb-16">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold font-serif text-[#252525]">
                {q ? `Results for “${q}”` : cat ? `${cat} Pins` : 'Discover Pins'}
              </h2>
            </div>
            {feed.length > 0 ? (
              <>
              <MasonryGrid posts={feed.map(toCard)} />
              <Pagination basePath="/pinterest" params={{ q: q || undefined, cat: cat || undefined }} page={page} totalPages={Math.ceil(feedTotal / FEED_PAGE_SIZE)} total={feedTotal} />
              </>
            ) : feedTotal > 0 ? null : (
              <div className="text-center py-16 bg-white rounded-2xl border border-[#E9DED2]/60">
                <p className="text-gray-500">No pins found yet. Check back soon!</p>
              </div>
            )}
          </section>
            );
          })}
      </div>

      <Footer />
    </div>
  );
}
