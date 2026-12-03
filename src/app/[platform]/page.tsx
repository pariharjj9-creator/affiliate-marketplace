import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ListingToolbar from '@/components/ListingToolbar';
import Pagination from '@/components/Pagination';
import ProductCard, { type ProductCardData } from '@/components/ProductCard';
import ProductRail from '@/components/ProductRail';
import { prisma } from '@/lib/prisma';
import { buildProductWhere, productOrderBy, ListingParams } from '@/lib/productQuery';
import { getPlatformTheme } from '@/lib/platformThemes';
import { notFound } from 'next/navigation';
import { Tag, ArrowRight, Zap } from 'lucide-react';
import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import AppImage from '@/components/AppImage';

const productInclude = {
  platform: { select: { name: true, slug: true } },
  images: { where: { isMain: true }, take: 1, orderBy: { order: 'asc' as const } },
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

const railWhere = (platformSlug: string, extra: Prisma.ProductWhereInput = {}) => ({
  status: 'PUBLISHED' as const,
  platform: { slug: platformSlug },
  ...extra,
});

async function getPlatformData(platformSlug: string, params: ListingParams) {
  const platform = await prisma.platform.findUnique({
    where: { slug: platformSlug, isActive: true },
    include: {
      categories: {
        where: { category: { isActive: true } },
        include: { category: true },
        orderBy: { displayOrder: 'asc' },
      },
    },
  });

  if (!platform) return null;

  const where = buildProductWhere(
    { ...params, platform: platformSlug },
    { status: 'PUBLISHED' }
  );

  const page = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const PAGE_SIZE = 24;

  const railQuery = (extra: Prisma.ProductWhereInput, orderBy: Prisma.ProductOrderByWithRelationInput[], take = 10) =>
    prisma.product.findMany({
      where: railWhere(platformSlug, extra),
      include: productInclude,
      orderBy,
      take,
    });

  const [products, total, trending, deals, budget, newArrivals] = await Promise.all([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: productOrderBy(params.sort),
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.product.count({ where }),
    railQuery({ isTrending: true }, [{ displayPriority: 'desc' }, { createdAt: 'desc' }]),
    railQuery({ isBestDeal: true }, [{ discount: 'desc' }, { displayPriority: 'desc' }]),
    railQuery({ currentPrice: { lte: 999 } }, [{ discount: 'desc' }, { displayPriority: 'desc' }], 10),
    railQuery({ isNewArrival: true }, [{ createdAt: 'desc' }], 8),
  ]);

  const categoryOptions = platform.categories.map((pc) => ({
    slug: pc.category.slug,
    name: pc.category.name,
  }));

  return { platform, products, total, categoryOptions, trending, deals, budget, newArrivals };
}

export async function generateMetadata({ params }: { params: Promise<{ platform: string }> }) {
  const { platform: slug } = await params;
  const platform = await prisma.platform.findUnique({ where: { slug, isActive: true } });
  if (!platform) return { title: 'Platform Not Found' };
  const theme = getPlatformTheme(slug);
  return {
    title: `${platform.name} - ${theme.tagline}`,
    description: platform.description || platform.seoDescription || `Shop ${platform.name} products`,
  };
}

export default async function PlatformPage({
  params,
  searchParams,
}: {
  params: Promise<{ platform: string }>;
  searchParams: Promise<ListingParams>;
}) {
  const { platform: platformSlug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page || '1', 10) || 1);
  const data = await getPlatformData(platformSlug, sp);

  if (!data) notFound();

  const { platform, products, total, categoryOptions, trending, deals, budget, newArrivals } = data;
  const theme = getPlatformTheme(platformSlug);
  const isFirstPage = page === 1 && !sp.q && !sp.category && !sp.subcategory && !sp.sort && !sp.minPrice && !sp.maxPrice && !sp.flags;

  const toCard = (p: ProductWithRelations): ProductCardData => p;

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      {/* Themed Hero */}
      <section
        className="relative text-white overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${theme.heroFrom}, ${theme.heroTo})` }}
      >
        {platform.desktopBanner && (
          <AppImage src={platform.desktopBanner} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" aria-hidden="true"  fill sizes="100vw" />
        )}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={
            theme.heroPattern === 'dots'
              ? { backgroundImage: 'radial-gradient(circle, #fff 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }
              : theme.heroPattern === 'grid'
                ? { backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '48px 48px' }
                : theme.heroPattern === 'waves'
                  ? { backgroundImage: 'repeating-linear-gradient(115deg, transparent 0 30px, rgba(255,255,255,.5) 30px 32px)' }
                  : undefined
          }
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <span className={`inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4 ${theme.badge}`}>
            {theme.tagline}
          </span>
          <h1 className="text-4xl lg:text-6xl font-bold font-serif mb-3">{platform.name}</h1>
          {platform.description ? (
            <p className="text-lg text-white/80 max-w-2xl mb-8">{platform.description}</p>
          ) : (
            <p className="text-lg text-white/70 max-w-2xl mb-8">Discover curated {platform.name} finds — handpicked and honestly priced.</p>
          )}
          <div className="flex flex-wrap gap-3">
            <a href="#products" className={`inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-colors ${theme.cta}`}>
              Shop {platform.name} <ArrowRight className="w-4 h-4" />
            </a>
            {platform.affiliateUrl && (
              <a
                href={platform.affiliateUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold border border-white/40 text-white hover:bg-white/10 transition-colors"
              >
                Visit {platform.name}
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Category navigation */}
      {platform.categories.length > 0 && (
        <section className="py-8 bg-white border-b border-[#E9DED2]/50 sticky top-16 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
              <Link
                href={`/${platform.slug}`}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  !sp.category ? `bg-[#252525] text-white` : 'bg-[#FAF8F5] text-[#252525] border border-[#E9DED2] hover:border-[#252525]'
                }`}
              >
                All
              </Link>
              {platform.categories.map((pc) => (
                <Link
                  key={pc.category.id}
                  href={`/${platform.slug}/${pc.category.slug}`}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    sp.category === pc.category.slug
                      ? `text-white ${theme.badge}`
                      : 'bg-[#FAF8F5] text-[#252525] border border-[#E9DED2] hover:border-[#252525]'
                  }`}
                >
                  {pc.category.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Discovery rails — first page only */}
      {isFirstPage && (
        <>
          {trending.length > 0 && (
            <ProductRail
              title={`Trending on ${platform.name}`}
              subtitle="What shoppers are loving"
              viewAllHref={`/${platform.slug}?trending=1`}
              viewAllLabel="View all"
              products={trending.map(toCard)}
            />
          )}

          {deals.length > 0 && (
            <ProductRail
              title="Deals & Discounts"
              subtitle="Best offers right now"
              viewAllHref={`/${platform.slug}?bestDeal=1`}
              viewAllLabel="Shop deals"
              products={deals.map(toCard)}
              dark
            />
          )}

          {budget.length > 0 && (
            <section className="py-12 bg-[#D6E1D7]/50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-end justify-between mb-6">
                  <div>
                    <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#252525]">Budget Finds</h2>
                    <p className="text-gray-600 text-sm mt-1">Great {platform.name} products under ₹999</p>
                  </div>
                  <div className="flex gap-2">
                    {[199, 499, 999].map((max) => (
                      <Link
                        key={max}
                        href={`/${platform.slug}?maxPrice=${max}`}
                        className="px-3 py-1.5 bg-white rounded-full border border-[#E9DED2] text-xs font-medium text-[#252525] hover:border-[#252525] transition-colors"
                      >
                        Under ₹{max}
                      </Link>
                    ))}
                  </div>
                </div>
                <ProductRail title="" subtitle="" viewAllHref={`/${platform.slug}?maxPrice=999`} viewAllLabel="" products={budget.map(toCard)} />
              </div>
            </section>
          )}

          {newArrivals.length > 0 && (
            <ProductRail
              title="New Arrivals"
              subtitle="Fresh on the shelves"
              viewAllHref={`/${platform.slug}?newArrival=1`}
              viewAllLabel="View all"
              products={newArrivals.map(toCard)}
            />
          )}

          {/* Category grid */}
          {platform.categories.length > 0 && (
            <section className="py-12 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-end justify-between mb-6">
                  <h2 className="text-2xl font-bold font-serif text-[#252525]">Shop by Category</h2>
                  <Link href={`/products?platform=${platform.slug}`} className="text-sm font-medium text-[#252525] hover:underline">View all products</Link>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {platform.categories.slice(0, 10).map((pc) => (
                    <Link
                      key={pc.category.id}
                      href={`/${platform.slug}/${pc.category.slug}`}
                      className="group bg-[#FAF8F5] rounded-2xl overflow-hidden border border-[#E9DED2]/50 hover:shadow-lg hover:-translate-y-0.5 transition-all"
                    >
                      <div className="aspect-[4/3] bg-[#E9DED2]/50 relative overflow-hidden">
                        {pc.category.image ? (
                          <AppImage src={pc.category.image} alt={pc.category.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy"  fill sizes="100vw" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Tag className="w-8 h-8 text-[#A98B6D]" />
                          </div>
                        )}
                      </div>
                      <div className="p-3 text-center">
                        <h3 className="text-sm font-semibold text-[#252525] line-clamp-1">{pc.category.name}</h3>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {/* Product listing */}
      <section id="products" className="py-10 scroll-mt-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525]">
                {sp.q ? `Results for “${sp.q}”` : sp.category ? 'Category Products' : `All ${platform.name} Products`}
              </h2>
              <p className="text-sm text-gray-500 mt-1">{total} product{total === 1 ? '' : 's'} found</p>
            </div>
          </div>

          {products.length > 0 ? (
            <>
              <ListingToolbar
                resultCount={total}
                basePath={`/${platform.slug}`}
                categories={categoryOptions}
                currentParams={sp}
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <Pagination basePath={`/${platform.slug}`} params={sp} page={page} totalPages={Math.ceil(total / 24)} total={total} />
            </>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-[#E9DED2]/60">
              <Zap className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No products found. Try adjusting your filters.</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
