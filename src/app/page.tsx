import Header from '@/components/Header';
import Footer from '@/components/Footer';
import HeroSlider, { HeroSlide } from '@/components/HeroSlider';
import ProductRail from '@/components/ProductRail';
import ProductGridSection from '@/components/ProductGridSection';
import NewsletterBand from '@/components/NewsletterBand';
import RecentlyViewedRail from '@/components/RecentlyViewedRail';
import { prisma } from '@/lib/prisma';
import { unstable_cache } from 'next/cache';
import { CATALOG_TAG, HOME_CMS_TAG } from '@/lib/cache';
import { ProductCardData } from '@/components/ProductCard';
import { ArrowRight, ArrowUpRight, Sparkles, Shirt, Gem } from 'lucide-react';
import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import AppImage from '@/components/AppImage';

export const metadata = {
  title: 'Affiliate Marketplace - Amazon, Flipkart, Meesho, Myntra Deals',
  description: 'Discover trending products, deals and fashion inspiration from Amazon, Flipkart, Meesho and Myntra — curated in one place.',
};

const productInclude = {
  platform: { select: { name: true, slug: true } },
  images: { where: { isMain: true }, take: 1, orderBy: { order: 'asc' as const } },
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>;
const toCard = (p: ProductWithRelations): ProductCardData => p as unknown as ProductCardData;

const catQ = (slug: string | string[]) => ({
  categories: { some: { category: { slug: Array.isArray(slug) ? { in: slug } : slug } } },
});

async function products(where: Prisma.ProductWhereInput, take = 10, orderBy: Prisma.ProductOrderByWithRelationInput[] = [{ displayPriority: 'desc' }, { createdAt: 'desc' }]) {
  return prisma.product.findMany({
    where: { status: 'PUBLISHED', ...where },
    include: productInclude, orderBy, take,
  });
}

const DEFAULT_SECTIONS = [
  'hero', 'bento', 'platforms', 'categories', 'trending', 'new-arrivals', 'deals',
  'budget', 'mens', 'womens', 'editorial-split', 'electronics', 'beauty', 'footwear',
  'collections', 'pinterest', 'recently-viewed', 'newsletter',
];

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

// Cache query results across requests (tag-invalidated by admin mutations).
// Results are round-tripped through JSON so Prisma Decimal/Date values
// always come back as plain serializable data.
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
  // product queries so disabled sections never hit the database.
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

  // Only query data for enabled sections, with bounded concurrency
  // matching the Supabase pooler connection_limit.
  type ProductRows = Awaited<ReturnType<typeof products>>;
  type BannerRows = Prisma.BannerGetPayload<object>[];
  type PlatformRows = Prisma.PlatformGetPayload<object>[];
  type CategoryRows = Prisma.CategoryGetPayload<object>[];
  type PinRows = Prisma.InspirationPostGetPayload<{ include: { images: { orderBy: { order: 'asc' }; take: 1 } } }>[];
  type CollectionRows = Prisma.CollectionGetPayload<{ include: { _count: { select: { products: true } } } }>[];

  const tasks: [string, () => Promise<unknown>][] = [];
  const add = <T,>(key: string, fn: () => Promise<T>, cacheKey: string | null, ...sections: string[]) => {
    if (!sections.some((sec) => enabled(sec))) return;
    const run = cacheKey ? cachedQuery(cacheKey, fn) : fn;
    tasks.push([key, run as () => Promise<unknown>]);
  };

  add('banners', () => prisma.banner.findMany({ where: { isActive: true, location: { in: ['home-hero', 'hero', 'homepage', 'promo'] } }, orderBy: { displayOrder: 'asc' } }), 'banners', 'hero');
  add('platforms', () => prisma.platform.findMany({ where: { isActive: true }, orderBy: { displayOrder: 'asc' }, take: 8 }), 'platforms', 'platforms', 'platform-grid', 'shop-by-platform');
  add('categories', () => prisma.category.findMany({ where: { isActive: true, parentId: null }, orderBy: { displayOrder: 'asc' }, take: 12 }), 'categories', 'categories', 'category-grid', 'shop-by-category');
  add('trending', () => products({ isTrending: true }, 6), 'trending', 'trending');
  add('newArrivals', () => products({ isNewArrival: true }, 6, [{ createdAt: 'desc' }]), 'new-arrivals', 'new-arrivals');
  add('deals', () => products({ isBestDeal: true }, 6, [{ discount: 'desc' }, { displayPriority: 'desc' }]), 'deals', 'deals');
  add('budget499', () => products({ currentPrice: { lte: 499 } }, 6, [{ discount: 'desc' }]), 'budget', 'budget', 'budget-finds', 'shop-under');
  add('mens', () => products(catQ('mens-fashion'), 6), 'mens', 'mens', 'editorial-split', 'shop-the-look', 'build-your-outfit');
  add('womens', () => products(catQ('womens-fashion'), 6), 'womens', 'womens', 'editorial-split', 'shop-the-look', 'build-your-outfit');
  add('korean', () => products(catQ(['korean-fashion', 'k-fashion', 'korean']), 4), 'korean', 'korean');
  add('oldMoney', () => products(catQ(['old-money', 'old-money-style', 'oldmoney']), 4), 'old-money', 'old-money');
  add('genZ', () => products(catQ(['gen-z', 'genz', 'y2k']), 4), 'gen-z', 'gen-z');
  add('streetwear', () => products(catQ(['streetwear', 'street-style']), 4), 'streetwear', 'streetwear');
  add('ethnic', () => products(catQ(['ethnic', 'ethnic-wear', 'ethnic-fashion']), 4), 'ethnic', 'ethnic');
  add('electronics', () => products(catQ('electronics'), 6), 'electronics', 'electronics');
  add('beauty', () => products(catQ(['beauty-personal-care', 'beauty']), 6), 'beauty', 'beauty');
  add('footwear', () => products(catQ('footwear'), 6), 'footwear', 'footwear');
  add('watches', () => products(catQ(['accessories', 'watches']), 4), 'watches', 'watches');
  add('home', () => products(catQ('home-kitchen'), 4), 'home', 'home');
  add('fitness', () => products(catQ('sports-fitness'), 4), 'fitness', 'fitness');
  add('travel', () => products(catQ('travel-accessories'), 4), 'travel', 'travel');
  add('couple', () => products(catQ(['couple', 'couples']), 4), 'couple', 'couple');
  add('pinterestPosts', () => prisma.inspirationPost.findMany({ where: { isActive: true }, include: { images: { orderBy: { order: 'asc' }, take: 1 } }, orderBy: [{ isFeatured: 'desc' }, { displayOrder: 'desc' }], take: 6 }), 'pinterest-posts', 'pinterest', 'pinterest-inspired', 'pinterest-inspired-looks');
  add('collections', () => prisma.collection.findMany({ where: { isActive: true }, include: { _count: { select: { products: true } } }, orderBy: { displayOrder: 'asc' }, take: 8 }), 'collections', 'collections', 'curated-collections');

  const settled = await pooledTasks(tasks.map(([, fn]) => fn));
  const data: Record<string, unknown> = {};
  tasks.forEach(([key], idx) => { data[key] = settled[idx]; });

  const banners = (data.banners as BannerRows | undefined) ?? [];
  const platforms = (data.platforms as PlatformRows | undefined) ?? [];
  const categories = (data.categories as CategoryRows | undefined) ?? [];
  const trending = (data.trending as ProductRows | undefined) ?? [];
  const newArrivals = (data.newArrivals as ProductRows | undefined) ?? [];
  const deals = (data.deals as ProductRows | undefined) ?? [];
  const budget499 = (data.budget499 as ProductRows | undefined) ?? [];
  const mens = (data.mens as ProductRows | undefined) ?? [];
  const womens = (data.womens as ProductRows | undefined) ?? [];
  const korean = (data.korean as ProductRows | undefined) ?? [];
  const oldMoney = (data.oldMoney as ProductRows | undefined) ?? [];
  const genZ = (data.genZ as ProductRows | undefined) ?? [];
  const streetwear = (data.streetwear as ProductRows | undefined) ?? [];
  const ethnic = (data.ethnic as ProductRows | undefined) ?? [];
  const electronics = (data.electronics as ProductRows | undefined) ?? [];
  const beauty = (data.beauty as ProductRows | undefined) ?? [];
  const footwear = (data.footwear as ProductRows | undefined) ?? [];
  const watches = (data.watches as ProductRows | undefined) ?? [];
  const home = (data.home as ProductRows | undefined) ?? [];
  const fitness = (data.fitness as ProductRows | undefined) ?? [];
  const travel = (data.travel as ProductRows | undefined) ?? [];
  const couple = (data.couple as ProductRows | undefined) ?? [];
  const pinterestPosts = (data.pinterestPosts as PinRows | undefined) ?? [];
  const collections = (data.collections as CollectionRows | undefined) ?? [];

  const heroSlides: HeroSlide[] = banners.length
    ? banners.map((b) => ({ id: b.id, title: b.title || 'Curated Finds, Beautifully Priced', subtitle: b.subtitle, image: b.image, mobileImage: b.mobileImage, link: b.link || '/products', ctaText: 'Shop Now' }))
    : [
        { id: 'd1', title: 'Curated Finds, Beautifully Priced', subtitle: 'Discover products from Amazon, Flipkart, Meesho and Myntra — all in one place', link: '/products', ctaText: 'Shop Now' },
        { id: 'd2', title: "This Season's Edit", subtitle: 'Fashion, beauty, electronics and home — handpicked for you', link: '/trending', ctaText: 'Explore' },
        { id: 'd3', title: 'Deals Worth Your Time', subtitle: 'Real discounts across every platform you love', link: '/deals', ctaText: 'View Deals' },
      ];

  const rail = (key: string, title: string, sub: string | undefined, href: string, label: string, products: ProductCardData[], dark = false) =>
    enabled(key) && products.length ? (
      <ProductRail key={key} title={cfg(key)?.title || title} subtitle={cfg(key)?.subtitle || sub} viewAllHref={href} viewAllLabel={label} products={products} dark={dark} />
    ) : null;

  const grid = (key: string, title: string, sub: string | undefined, href: string, products: ProductCardData[], cols: 4 | 5 = 4) =>
    enabled(key) && products.length ? (
      <ProductGridSection key={key} title={cfg(key)?.title || title} subtitle={cfg(key)?.subtitle || sub} viewAllHref={href} products={products} columns={cols} />
    ) : null;

  // Editorial split banner data
  const splitCards = [
    { title: "Men's Edit", sub: 'Sharp style, honest prices', href: '/categories/mens-fashion', img: mens[0] ? mens[0].images?.[0]?.url : null, count: mens.length },
    { title: "Women's Edit", sub: 'Trendy picks for every mood', href: '/categories/womens-fashion', img: womens[0] ? womens[0].images?.[0]?.url : null, count: womens.length },
  ].filter((c) => c.count > 0);

  const themeRails = [
    { key: 'korean', title: 'Korean Fashion', href: '/products?q=korean', prods: korean },
    { key: 'old-money', title: 'Old Money Collection', href: '/products?q=old%20money', prods: oldMoney },
    { key: 'gen-z', title: 'Gen Z Collection', href: '/products?q=gen%20z', prods: genZ },
    { key: 'streetwear', title: 'Streetwear', href: '/products?q=streetwear', prods: streetwear },
    { key: 'ethnic', title: 'Ethnic Collection', href: '/products?q=ethnic', prods: ethnic },
    { key: 'couple', title: 'Couple Collection', href: '/products?q=couple', prods: couple },
  ];

  const catRails = [
    { key: 'electronics', title: 'Electronics & Gadgets', href: '/categories/electronics', prods: electronics, dark: true },
    { key: 'beauty', title: 'Beauty & Skincare', href: '/categories/beauty-personal-care', prods: beauty },
    { key: 'footwear', title: 'Footwear', href: '/categories/footwear', prods: footwear, dark: true },
    { key: 'watches', title: 'Watches & Accessories', href: '/categories/accessories', prods: watches },
    { key: 'home', title: 'Home & Living', href: '/categories/home-kitchen', prods: home, dark: true },
    { key: 'fitness', title: 'Fitness Essentials', href: '/categories/sports-fitness', prods: fitness },
    { key: 'travel', title: 'Travel Essentials', href: '/categories/travel-accessories', prods: travel },
  ];

  const budgetTiers = [
    { label: 'Under ₹199', max: 199 }, { label: 'Under ₹299', max: 299 }, { label: 'Under ₹499', max: 499 },
    { label: 'Under ₹999', max: 999 }, { label: 'Under ₹1999', max: 1999 },
  ];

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

    platforms: enabled('platforms', ['platform-grid', 'shop-by-platform']) ? (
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

    categories: enabled('categories', ['category-grid', 'shop-by-category']) ? (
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

    trending: rail('trending', 'Trending Now', 'What everyone is shopping', '/trending', 'View all', trending.map(toCard)),
    'new-arrivals': grid('new-arrivals', 'New Arrivals', 'Fresh products just landed', '/new-arrivals', newArrivals.map(toCard)),
    deals: rail('deals', "Today's Deals", 'Best discounts right now', '/deals', 'Shop deals', deals.map(toCard), true),

    budget: enabled('budget', ['budget-finds', 'shop-under']) && budget499.length ? (
      <section key="budget" className="py-12 bg-[#D6E1D7]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#252525]">{cfg('budget')?.title || 'Budget Finds'}</h2>
              <p className="text-gray-600 text-sm mt-1">Great products, gentle prices</p>
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-4 mb-2 [scrollbar-width:none]">
            {budgetTiers.map((t) => (
              <Link key={t.max} href={`/products?maxPrice=${t.max}`} className="flex-shrink-0 px-4 py-2 bg-white rounded-full border border-[#E9DED2] text-sm font-medium text-[#252525] hover:border-[#C5A88D] hover:shadow-sm transition-all">
                {t.label}
              </Link>
            ))}
          </div>
          <ProductRail title="" subtitle="" viewAllHref="/products?maxPrice=499" viewAllLabel="" products={budget499.map(toCard)} />
        </div>
      </section>
    ) : null,

    mens: rail('mens', "Men's Fashion", 'Sharp style, honest prices', '/categories/mens-fashion', "Shop men's", mens.map(toCard), true),
    womens: rail('womens', "Women's Fashion", 'Trendy picks for every mood', '/categories/womens-fashion', "Shop women's", womens.map(toCard)),

    ...Object.fromEntries(
      themeRails.map((t) => [
        t.key,
        rail(t.key, t.title, undefined, t.href, 'Shop now', t.prods.map(toCard)),
      ])
    ),

    'editorial-split': enabled('editorial-split', ['shop-the-look', 'build-your-outfit']) && splitCards.length ? (
      <section key="editorial-split" className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {splitCards.map((c) => (
              <Link key={c.title} href={c.href} className="group relative rounded-3xl overflow-hidden aspect-[16/10] bg-[#E9DED2]">
                {c.img && <AppImage src={c.img} alt={c.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"  fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-white font-serif text-2xl font-bold">{c.title}</h3>
                  <p className="text-white/80 text-sm">{c.sub}</p>
                  <span className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium text-white bg-white/15 backdrop-blur px-4 py-2 rounded-full">Explore <ArrowRight className="w-4 h-4" /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    ) : null,

    ...Object.fromEntries(
      catRails.map((c) => [c.key, rail(c.key, c.title, undefined, c.href, 'Shop now', c.prods.map(toCard), c.dark)])
    ),

    collections: enabled('collections', ['curated-collections']) ? (
      <section key="collections" className="py-14 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#252525]">{cfg('collections')?.title || 'Curated Collections'}</h2>
            <p className="text-gray-500 text-sm mt-1">Handpicked edits for every mood</p>
          </div>
          {collections.length ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {collections.map((c) => (
                <Link key={c.id} href={`/collections/${c.slug}`} className="group bg-white rounded-2xl p-5 border border-[#E9DED2]/50 hover:shadow-md hover:-translate-y-0.5 transition-all">
                  <Sparkles className="w-6 h-6 text-[#C5A88D] mb-3" />
                  <h3 className="font-semibold text-gray-900 group-hover:text-[#252525] text-sm">{c.name}</h3>
                  <p className="text-xs text-gray-500 mt-1">{c._count.products} products</p>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    ) : null,

    pinterest: enabled('pinterest', ['pinterest-inspired', 'pinterest-inspired-looks']) && pinterestPosts.length ? (
      <section key="pinterest" className="py-14 bg-gradient-to-br from-[#E9DED2] to-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#252525]">{cfg('pinterest')?.title || 'Pinterest Inspired Looks'}</h2>
              <p className="text-gray-600 text-sm">Style ideas you can actually shop</p>
            </div>
            <Link href="/pinterest" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[#252525] hover:text-[#C5A88D]">View all <ArrowRight className="w-4 h-4" /></Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {pinterestPosts.map((post) => (
              <Link key={post.id} href={`/pinterest/${post.slug}`} className="group relative rounded-2xl overflow-hidden bg-gray-200" style={{ aspectRatio: post.id.length % 2 ? '3/4' : '4/5' }}>
                {post.images[0] && <AppImage src={post.images[0].url} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy"  fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-white font-semibold text-sm line-clamp-2">{post.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    ) : null,

    'recently-viewed': <RecentlyViewedRail key="recently-viewed" />,

    newsletter: enabled('newsletter') ? (
      <NewsletterBand key="newsletter" title={cfg('newsletter')?.title || 'Stay in the Loop'} subtitle={cfg('newsletter')?.subtitle} />
    ) : null,
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />
      {order.map((t) => sections[t] ?? null)}
      <Footer />
    </div>
  );
}
