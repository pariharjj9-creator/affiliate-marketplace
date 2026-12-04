import Header from '@/components/Header';
import Footer from '@/components/Footer';
import HeroSlider, { HeroSlide } from '@/components/HeroSlider';
import NewsletterBand from '@/components/NewsletterBand';
import RecentlyViewedRail from '@/components/RecentlyViewedRail';
import DeferredSection, { DeferredSpec } from '@/components/DeferredSection';
import { prisma } from '@/lib/prisma';
import { unstable_cache } from 'next/cache';
import { CATALOG_TAG, HOME_CMS_TAG } from '@/lib/cache';
import { ArrowRight, ArrowUpRight, Shirt, Gem } from 'lucide-react';
import Link from 'next/link';
import type { Prisma } from '@prisma/client';

export const metadata = {
  title: 'Affiliate Marketplace - Amazon, Flipkart, Meesho, Myntra Deals',
  description: 'Discover trending products, deals and fashion inspiration from Amazon, Flipkart, Meesho and Myntra — curated in one place.',
};

const DEFAULT_SECTIONS = [
  'hero', 'bento', 'platforms', 'categories', 'trending', 'new-arrivals', 'deals',
  'budget', 'mens', 'womens', 'editorial-split', 'electronics', 'beauty', 'footwear',
  'collections', 'pinterest', 'recently-viewed', 'newsletter',
];

// Sections rendered on the server (above the fold / lightweight).
// Everything else is deferred: the client fetches its data from
// /api/home-section only when the section nears the viewport.
// (See the `sections`/`specs` records below.)
export const dynamic = 'force-dynamic';

const getHomePageConfig = unstable_cache(
  () =>
    prisma.page.findUnique({
      where: { slug: 'home' },
      select: { id: true, layoutConfig: true, sections: true },
    }),
  ['home-page-config'],
  { revalidate: 60, tags: [HOME_CMS_TAG] }
);

async function pooledTasks(tasks: (() => Promise<unknown>)[], limit = 3): Promise<unknown[]> {
  const results: unknown[] = new Array(tasks.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, tasks.length) }, async () => {
      while (i < tasks.length) {
        const j = i++;
        results[j] = await tasks[j]();
      }
    })
  );
  return results;
}

function cachedQuery<T>(key: string, fn: () => Promise<T>) {
  return unstable_cache(
    async () => JSON.parse(JSON.stringify(await fn())) as T,
    ['home-data', key],
    { revalidate: 300, tags: [CATALOG_TAG] }
  );
}

export default async function HomePage() {
  const homePage = await getHomePageConfig();

  // CMS section config (order + enable + titles) — resolved before any
  // queries so disabled sections never hit the database.
  type SectionConfig = { title?: string; subtitle?: string };
  const cmsSections: { type: string; enabled: boolean; config: SectionConfig }[] = [];
  const layout = (homePage?.layoutConfig ?? homePage?.sections) as { sections?: { type?: string; enabled?: boolean; visible?: boolean; config?: SectionConfig }[] } | null;
  if (layout?.sections && Array.isArray(layout.sections)) {
    for (const s of layout.sections) if (s?.type) cmsSections.push({ type: s.type, enabled: s.enabled !== false && s.visible !== false, config: s.config || {} });
  }
  const cfg = (t: string, aliases: string[] = []) => {
    const all = [t, ...aliases];
    return cmsSections.find((s) => all.includes(s.type))?.config || {};
  };
  const enabled = (t: string, aliases: string[] = []) => {
    const all = [t, ...aliases];
    const f = cmsSections.find((s) => all.includes(s.type));
    return f ? f.enabled : true;
  };
  const order = cmsSections.length
    ? [...cmsSections.map((s) => s.type), ...DEFAULT_SECTIONS.filter((t) => !cmsSections.some((s) => s.type === t))]
    : DEFAULT_SECTIONS;

  // Only the lightweight above-the-fold queries run on the server.
  type BannerRows = Prisma.BannerGetPayload<object>[];
  type PlatformRows = Prisma.PlatformGetPayload<object>[];
  type CategoryRows = Prisma.CategoryGetPayload<object>[];

  const tasks: [string, () => Promise<unknown>][] = [];
  const add = <T,>(key: string, fn: () => Promise<T>, cacheKey: string | null, ...sections: string[]) => {
    if (!sections.some((sec) => enabled(sec))) return;
    const run = cacheKey ? cachedQuery(cacheKey, fn) : fn;
    tasks.push([key, run as () => Promise<unknown>]);
  };

  add('banners', () => prisma.banner.findMany({ where: { isActive: true, location: { in: ['home-hero', 'hero', 'homepage', 'promo'] } }, orderBy: { displayOrder: 'asc' } }), 'banners', 'hero');
  add('platforms', () => prisma.platform.findMany({ where: { isActive: true }, orderBy: { displayOrder: 'asc' }, take: 8 }), 'platforms', 'platforms', 'platform-grid', 'shop-by-platform');
  add('categories', () => prisma.category.findMany({ where: { isActive: true, parentId: null }, orderBy: { displayOrder: 'asc' }, take: 12 }), 'categories', 'categories', 'category-grid', 'shop-by-category');

  const settled = await pooledTasks(tasks.map(([, fn]) => fn));
  const data: Record<string, unknown> = {};
  tasks.forEach(([key], idx) => { data[key] = settled[idx]; });

  const banners = (data.banners as BannerRows | undefined) ?? [];
  const platforms = (data.platforms as PlatformRows | undefined) ?? [];
  const categories = (data.categories as CategoryRows | undefined) ?? [];

  const heroSlides: HeroSlide[] = banners.length
    ? banners.map((b) => ({ id: b.id, title: b.title || 'Curated Finds, Beautifully Priced', subtitle: b.subtitle, image: b.image, mobileImage: b.mobileImage, link: b.link || '/products', ctaText: 'Shop Now' }))
    : [
        { id: 'd1', title: 'Curated Finds, Beautifully Priced', subtitle: 'Discover products from Amazon, Flipkart, Meesho and Myntra — all in one place', link: '/products', ctaText: 'Shop Now' },
        { id: 'd2', title: "This Season's Edit", subtitle: 'Fashion, beauty, electronics and home — handpicked for you', link: '/trending', ctaText: 'Explore' },
        { id: 'd3', title: 'Deals Worth Your Time', subtitle: 'Real discounts across every platform you love', link: '/deals', ctaText: 'View Deals' },
      ];

  // Deferred section specs — resolved titles/config are inlined so the
  // client only needs the data key to fetch.
  const railSpec = (key: string, title: string, sub: string | undefined, href: string, label: string, dark = false): DeferredSpec => ({
    key, kind: 'rail',
    title: cfg(key)?.title || title,
    subtitle: cfg(key)?.subtitle || sub,
    href, label, dark,
  });
  const gridSpec = (key: string, title: string, sub: string | undefined, href: string, columns: 4 | 5 = 4): DeferredSpec => ({
    key, kind: 'grid',
    title: cfg(key)?.title || title,
    subtitle: cfg(key)?.subtitle || sub,
    href, label: 'View All', columns,
  });

  const themeRails: [string, string, string][] = [
    ['korean', 'Korean Fashion', '/products?q=korean'],
    ['old-money', 'Old Money Collection', '/products?q=old%20money'],
    ['gen-z', 'Gen Z Collection', '/products?q=gen%20z'],
    ['streetwear', 'Streetwear', '/products?q=streetwear'],
    ['ethnic', 'Ethnic Collection', '/products?q=ethnic'],
    ['couple', 'Couple Collection', '/products?q=couple'],
  ];

  const catRails: [string, string, string, boolean][] = [
    ['electronics', 'Electronics & Gadgets', '/categories/electronics', true],
    ['beauty', 'Beauty & Skincare', '/categories/beauty-personal-care', false],
    ['footwear', 'Footwear', '/categories/footwear', true],
    ['watches', 'Watches & Accessories', '/categories/accessories', false],
    ['home', 'Home & Living', '/categories/home-kitchen', true],
    ['fitness', 'Fitness Essentials', '/categories/sports-fitness', false],
    ['travel', 'Travel Essentials', '/categories/travel-accessories', false],
  ];

  const specs: Record<string, DeferredSpec> = {};
  if (enabled('trending')) specs.trending = railSpec('trending', 'Trending Now', 'What everyone is shopping', '/trending', 'View all');
  if (enabled('new-arrivals')) specs['new-arrivals'] = gridSpec('new-arrivals', 'New Arrivals', 'Fresh products just landed', '/new-arrivals');
  if (enabled('deals')) specs.deals = railSpec('deals', "Today's Deals", 'Best discounts right now', '/deals', 'Shop deals', true);
  if (enabled('budget', ['budget-finds', 'shop-under'])) specs.budget = { key: 'budget', kind: 'budget' };
  if (enabled('mens', ['editorial-split', 'shop-the-look', 'build-your-outfit'])) specs.mens = railSpec('mens', "Men's Fashion", 'Sharp style, honest prices', '/categories/mens-fashion', "Shop men's", true);
  if (enabled('womens', ['editorial-split', 'shop-the-look', 'build-your-outfit'])) specs.womens = railSpec('womens', "Women's Fashion", 'Trendy picks for every mood', '/categories/womens-fashion', "Shop women's");
  for (const [key, title, href] of themeRails) {
    if (enabled(key)) specs[key] = railSpec(key, title, undefined, href, 'Shop now');
  }
  if (enabled('editorial-split', ['shop-the-look', 'build-your-outfit'])) specs['editorial-split'] = { key: 'editorial-split', kind: 'editorial' };
  for (const [key, title, href, dark] of catRails) {
    if (enabled(key)) specs[key] = railSpec(key, title, undefined, href, 'Shop now', dark);
  }
  if (enabled('collections', ['curated-collections'])) {
    specs.collections = { key: 'collections', kind: 'collections', title: cfg('collections')?.title || 'Curated Collections', subtitle: cfg('collections')?.subtitle || 'Handpicked edits for every mood' };
  }
  if (enabled('pinterest', ['pinterest-inspired', 'pinterest-inspired-looks'])) {
    specs.pinterest = { key: 'pinterest', kind: 'pins', title: cfg('pinterest')?.title || 'Pinterest Inspired Looks', subtitle: cfg('pinterest')?.subtitle || 'Style ideas you can actually shop' };
  }

  const deferred = (t: string) => (specs[t] ? <DeferredSection key={t} spec={specs[t]} /> : null);

  const sections: Record<string, React.ReactNode> = {
    hero: enabled('hero') ? <HeroSlider key="hero" slides={heroSlides} /> : null,

    bento: enabled('bento', ['bento-grid', 'promo-banners']) ? (
      <section key="bento" className="py-10 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { title: 'Festive Edit', sub: 'Celebration-ready picks', href: '/deals', span: 'col-span-2 row-span-2', grad: 'from-[#252525] to-[#3a3a3a]' },
              { title: 'New In', sub: 'Fresh arrivals', href: '/new-arrivals', span: '', grad: 'from-[#C5A88D] to-[#E9DED2]' },
              { title: 'Top Rated', sub: 'Community favourites', href: '/trending', span: '', grad: 'from-[#D6E1D7] to-[#b8cbbd]' },
              { title: 'Gifts', sub: 'Thoughtful finds', href: '/collections', span: 'col-span-2', grad: 'from-[#E9DED2] to-[#d8c9b8]' },
            ].map((b) => (
              <Link key={b.title} href={b.href} className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${b.grad} ${b.span} min-h-[140px] sm:min-h-[180px] flex flex-col justify-end p-5 transition-transform hover:scale-[1.02]`}>
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                <h3 className="text-white font-serif text-xl sm:text-2xl font-bold drop-shadow">{b.title}</h3>
                <p className="text-white/80 text-xs sm:text-sm">{b.sub}</p>
                <ArrowUpRight className="absolute top-4 right-4 w-5 h-5 text-white/70 group-hover:text-white transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    ) : null,

    platforms: enabled('platforms', ['platform-grid', 'shop-by-platform']) && platforms.length ? (
      <section key="platforms" className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#252525] mb-2">{cfg('platforms')?.title || 'Shop by Platform'}</h2>
            <p className="text-gray-500">Your favourite stores, one beautiful destination</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
            {platforms.map((p) => (
              <Link key={p.id} href={`/${p.slug}`} className="group relative bg-[#FAF8F5] rounded-2xl p-6 text-center hover:shadow-lg transition-all hover:-translate-y-1 border border-[#E9DED2]/60 overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1 bg-[#C5A88D] scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                <div className="w-14 h-14 mx-auto mb-4 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:bg-[#252525] transition-colors">
                  <Shirt className="w-7 h-7 text-[#252525] group-hover:text-[#C5A88D] transition-colors" />
                </div>
                <h3 className="font-semibold text-gray-900 group-hover:text-[#252525]">{p.name}</h3>
                <span className="inline-flex items-center gap-1 text-xs text-[#A98B6D] mt-2 font-medium opacity-0 group-hover:opacity-100 transition-opacity">Explore <ArrowRight className="w-3 h-3" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    ) : null,

    categories: enabled('categories', ['category-grid', 'shop-by-category']) && categories.length ? (
      <section key="categories" className="py-14 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#252525]">{cfg('categories')?.title || 'Shop by Category'}</h2>
              <p className="text-gray-500 text-sm mt-1">Browse curated departments</p>
            </div>
            <Link href="/categories" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[#252525] hover:text-[#C5A88D]">View all <ArrowRight className="w-4 h-4" /></Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 snap-x [scrollbar-width:none]">
            {categories.map((c) => (
              <Link key={c.id} href={`/categories/${c.slug}`} className="group flex-shrink-0 snap-start w-36 sm:w-44 bg-white rounded-2xl p-4 text-center border border-[#E9DED2]/50 hover:shadow-md hover:border-[#C5A88D]/50 transition-all">
                <div className="w-12 h-12 mx-auto mb-3 bg-[#E9DED2]/60 rounded-xl flex items-center justify-center group-hover:bg-[#D6E1D7] transition-colors">
                  <Gem className="w-6 h-6 text-[#252525]" />
                </div>
                <h3 className="text-sm font-semibold text-gray-900 leading-tight">{c.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>
    ) : null,

    newsletter: enabled('newsletter') ? (
      <NewsletterBand key="newsletter" title={cfg('newsletter')?.title || 'Stay in the Loop'} subtitle={cfg('newsletter')?.subtitle} />
    ) : null,

    'recently-viewed': <RecentlyViewedRail key="recently-viewed" />,
  };

  // Any CMS-ordered type not explicitly handled above falls back to its
  // deferred spec (or null when disabled/unknown).
  const renderSection = (t: string): React.ReactNode => {
    if (sections[t] !== undefined) return sections[t];
    return deferred(t);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />
      <main>{order.map((t) => renderSection(t))}</main>
      <Footer />
    </div>
  );
}
