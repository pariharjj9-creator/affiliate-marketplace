import Header from '@/components/Header';
import Footer from '@/components/Footer';
import HeroSlider, { HeroSlide } from '@/components/HeroSlider';
import ProductRail from '@/components/ProductRail';
import ProductGridSection from '@/components/ProductGridSection';
import NewsletterBand from '@/components/NewsletterBand';
import { prisma } from '@/lib/prisma';
import { ProductCardData } from '@/components/ProductCard';
import {
  ShoppingBag, Tag, Layers, ArrowRight, Heart, Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import type { Prisma } from '@prisma/client';

const productInclude = {
  platform: { select: { name: true, slug: true } },
  images: { where: { isMain: true }, take: 1, orderBy: { order: 'asc' as const } },
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

const toCard = (p: ProductWithRelations): ProductCardData => p as unknown as ProductCardData;

async function getProducts(where: Prisma.ProductWhereInput, take: number, orderBy: Prisma.ProductOrderByWithRelationInput[] = [{ displayPriority: 'desc' }, { createdAt: 'desc' }]) {
  return prisma.product.findMany({
    where: { status: 'PUBLISHED', ...where },
    include: productInclude,
    orderBy,
    take,
  });
}

async function getHomeData() {
  const [
    platforms, categories, banners, homePage,
    trending, featured, deals, newArrivals,
    mens, womens, electronics, beauty,
    amazonProducts, flipkartProducts, meeshoProducts, myntraProducts,
    pinterestPosts, collections,
  ] = await Promise.all([
    prisma.platform.findMany({ where: { isActive: true }, orderBy: { displayOrder: 'asc' } }),
    prisma.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: { displayOrder: 'asc' },
      take: 8,
    }),
    prisma.banner.findMany({
      where: { isActive: true, location: { in: ['home-hero', 'hero', 'homepage'] } },
      orderBy: { displayOrder: 'asc' },
    }),
    prisma.page.findUnique({ where: { slug: 'home' } }),
    getProducts({ isTrending: true }, 10),
    getProducts({ isFeatured: true }, 8),
    getProducts({ isBestDeal: true }, 10, [{ discount: 'desc' }, { displayPriority: 'desc' }]),
    getProducts({ isNewArrival: true }, 10, [{ createdAt: 'desc' }]),
    getProducts({ categories: { some: { category: { slug: 'mens-fashion' } } } }, 10),
    getProducts({ categories: { some: { category: { slug: 'womens-fashion' } } } }, 10),
    getProducts({ categories: { some: { category: { slug: 'electronics' } } } }, 10),
    getProducts({ categories: { some: { category: { slug: { in: ['beauty-personal-care', 'lifestyle', 'accessories'] } } } } }, 10),
    getProducts({ platform: { slug: 'amazon' } }, 8),
    getProducts({ platform: { slug: 'flipkart' } }, 8),
    getProducts({ platform: { slug: 'meesho' } }, 8),
    getProducts({ platform: { slug: 'myntra' } }, 8),
    prisma.inspirationPost.findMany({
      where: { isActive: true },
      include: { images: { orderBy: { order: 'asc' }, take: 1 } },
      orderBy: [{ isFeatured: 'desc' }, { displayOrder: 'desc' }],
      take: 4,
    }),
    prisma.collection.findMany({
      where: { isActive: true },
      include: { _count: { select: { products: true } } },
      orderBy: { displayOrder: 'asc' },
      take: 8,
    }),
  ]);

  return {
    platforms, categories, banners, homePage,
    trending, featured, deals, newArrivals,
    mens, womens, electronics, beauty,
    amazonProducts, flipkartProducts, meeshoProducts, myntraProducts,
    pinterestPosts, collections,
  };
}

// CMS-driven section ordering: reads Page('home').layoutConfig.sections
const DEFAULT_SECTIONS = [
  'hero', 'platforms', 'categories', 'trending', 'top-picks', 'featured',
  'deals', 'mens', 'womens', 'amazon', 'flipkart', 'meesho', 'myntra',
  'pinterest', 'electronics', 'beauty', 'new-arrivals', 'collections', 'newsletter',
];

export default async function HomePage() {
  const d = await getHomeData();

  // Parse CMS section config
  const cmsSections: { type: string; enabled: boolean; config: Record<string, any> }[] = [];
  const layout = d.homePage?.layoutConfig as any;
  if (layout?.sections && Array.isArray(layout.sections)) {
    for (const s of layout.sections) {
      if (s && typeof s.type === 'string') {
        cmsSections.push({
          type: s.type,
          enabled: s.enabled !== false,
          config: s.config || {},
        });
      }
    }
  }
  const sectionEnabled = (type: string, aliases: string[] = []) => {
    const all = [type, ...aliases];
    const found = cmsSections.find((s) => all.includes(s.type));
    return found ? found.enabled : true;
  };
  const sectionConfig = (type: string, aliases: string[] = []) => {
    const all = [type, ...aliases];
    return cmsSections.find((s) => all.includes(s.type))?.config || {};
  };
  const orderedTypes = cmsSections.length > 0
    ? [...cmsSections.map((s) => s.type), ...DEFAULT_SECTIONS.filter((t) => !cmsSections.some((s) => s.type === t))]
    : DEFAULT_SECTIONS;

  // Hero slides: banners first, fallback to defaults
  const heroSlides: HeroSlide[] =
    d.banners.length > 0
      ? d.banners.map((b) => ({
          id: b.id,
          title: b.title || 'Discover Products from Your Favorite Platforms',
          subtitle: b.subtitle,
          image: b.image,
          mobileImage: b.mobileImage,
          link: b.link || '/products',
          ctaText: 'Shop Now',
        }))
      : [
          {
            id: 'default-1',
            title: 'Discover Products from Your Favorite Platforms',
            subtitle: 'Shop from Amazon, Flipkart, Meesho, Myntra and more — all in one place',
            link: '/products',
            ctaText: 'Shop Now',
          },
          {
            id: 'default-2',
            title: 'Trending Styles & Everyday Essentials',
            subtitle: 'Handpicked fashion, electronics, beauty and home finds updated daily',
            link: '/trending',
            ctaText: 'Explore Trending',
          },
          {
            id: 'default-3',
            title: 'Best Deals, Curated for You',
            subtitle: 'Top discounts across all your favourite shopping platforms',
            link: '/deals',
            ctaText: 'View Deals',
          },
        ];

  const cfg = (t: string, a: string[] = []) => sectionConfig(t, a);

  const sections: Record<string, React.ReactNode> = {
    hero: sectionEnabled('hero', ['hero-slider', 'announcement-bar']) ? (
      <HeroSlider key="hero" slides={heroSlides} />
    ) : null,

    platforms: sectionEnabled('platforms', ['platform-grid', 'shop-by-platform']) ? (
      <section key="platforms" className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#233D35] mb-2">
              {cfg('platforms', ['platform-grid'])?.title || 'Shop by Platform'}
            </h2>
            <p className="text-gray-500">Explore products from your favorite shopping platforms</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
            {d.platforms.map((platform) => (
              <Link
                key={platform.id}
                href={`/${platform.slug}`}
                className="group bg-[#F8F5F0] rounded-2xl p-6 text-center hover:shadow-xl transition-all hover:-translate-y-1 border border-gray-100"
              >
                <div className="w-16 h-16 mx-auto mb-4 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:bg-[#233D35] transition-colors">
                  <ShoppingBag className="w-8 h-8 text-[#233D35] group-hover:text-[#C5A46D] transition-colors" />
                </div>
                <h3 className="font-semibold text-gray-900 group-hover:text-[#233D35] transition-colors">
                  {platform.name}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>
    ) : null,

    categories: sectionEnabled('categories', ['category-grid', 'shop-by-category']) ? (
      <section key="categories" className="py-14 bg-[#F8F5F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#233D35] mb-2">
              {cfg('categories', ['category-grid'])?.title || 'Shop by Category'}
            </h2>
            <p className="text-gray-500">Browse our wide range of categories</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {d.categories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="group bg-white rounded-2xl p-5 hover:shadow-xl transition-all hover:-translate-y-1 border border-gray-100"
              >
                <div className="w-12 h-12 mb-4 bg-[#E8D5CF] rounded-xl flex items-center justify-center group-hover:bg-[#233D35] transition-colors">
                  <Tag className="w-6 h-6 text-[#233D35] group-hover:text-[#C5A46D] transition-colors" />
                </div>
                <h3 className="font-semibold text-gray-900 group-hover:text-[#233D35] transition-colors text-sm sm:text-base">
                  {category.name}
                </h3>
              </Link>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 text-[#233D35] font-medium hover:text-[#C5A46D] transition-colors"
            >
              View All Categories <Layers className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    ) : null,

    trending: sectionEnabled('trending', ['trending-products']) ? (
      <ProductRail
        key="trending"
        title={cfg('trending', ['trending-products'])?.title || 'Trending Now'}
        subtitle="What everyone is shopping right now"
        viewAllHref="/trending"
        products={d.trending.map(toCard)}
      />
    ) : null,

    'top-picks': sectionEnabled('top-picks', ["today's-top-picks", 'top-picks']) ? (
      <ProductRail
        key="top-picks"
        title={cfg('top-picks')?.title || "Today's Top Picks"}
        subtitle="Editor-selected products for today"
        viewAllHref="/featured"
        viewAllLabel="View Featured"
        products={d.featured.map(toCard)}
        dark
      />
    ) : null,

    featured: sectionEnabled('featured', ['featured-products']) ? (
      <ProductGridSection
        key="featured"
        title={cfg('featured', ['featured-products'])?.title || 'Featured Products'}
        subtitle="Handpicked products just for you"
        viewAllHref="/featured"
        products={d.featured.map(toCard)}
      />
    ) : null,

    deals: sectionEnabled('deals', ['best-deals']) ? (
      <ProductRail
        key="deals"
        title={cfg('deals', ['best-deals'])?.title || 'Best Deals'}
        subtitle="Top discounts across all platforms"
        viewAllHref="/deals"
        products={d.deals.map(toCard)}
      />
    ) : null,

    mens: sectionEnabled('mens', ["mens-fashion", 'mens-highlights']) ? (
      <ProductRail
        key="mens"
        title={cfg('mens')?.title || "Men's Fashion Highlights"}
        subtitle="Style essentials for men"
        viewAllHref="/categories/mens-fashion"
        viewAllLabel="Shop Men's Fashion"
        products={d.mens.map(toCard)}
        dark
      />
    ) : null,

    womens: sectionEnabled('womens', ["womens-fashion", 'womens-highlights']) ? (
      <ProductRail
        key="womens"
        title={cfg('womens')?.title || "Women's Fashion Highlights"}
        subtitle="Trendy picks for women"
        viewAllHref="/categories/womens-fashion"
        viewAllLabel="Shop Women's Fashion"
        products={d.womens.map(toCard)}
      />
    ) : null,

    amazon: sectionEnabled('amazon', ['amazon-best-finds']) ? (
      <ProductRail
        key="amazon"
        title={cfg('amazon')?.title || 'Amazon Best Finds'}
        subtitle="Top products on Amazon"
        viewAllHref="/amazon"
        viewAllLabel="Shop Amazon"
        products={d.amazonProducts.map(toCard)}
        dark
      />
    ) : null,

    flipkart: sectionEnabled('flipkart', ['flipkart-top-picks']) ? (
      <ProductRail
        key="flipkart"
        title={cfg('flipkart')?.title || 'Flipkart Top Picks'}
        subtitle="Popular choices on Flipkart"
        viewAllHref="/flipkart"
        viewAllLabel="Shop Flipkart"
        products={d.flipkartProducts.map(toCard)}
      />
    ) : null,

    meesho: sectionEnabled('meesho', ['meesho-fashion-finds']) ? (
      <ProductRail
        key="meesho"
        title={cfg('meesho')?.title || 'Meesho Fashion Finds'}
        subtitle="Stylish picks at great prices"
        viewAllHref="/meesho"
        viewAllLabel="Shop Meesho"
        products={d.meeshoProducts.map(toCard)}
        dark
      />
    ) : null,

    myntra: sectionEnabled('myntra', ['myntra-style-picks']) ? (
      <ProductRail
        key="myntra"
        title={cfg('myntra')?.title || 'Myntra Style Picks'}
        subtitle="Fashion-forward finds on Myntra"
        viewAllHref="/myntra"
        viewAllLabel="Shop Myntra"
        products={d.myntraProducts.map(toCard)}
      />
    ) : null,

    pinterest: sectionEnabled('pinterest', ['pinterest-inspired', 'pinterest-inspired-looks']) ? (
      <section key="pinterest" className="py-14 bg-gradient-to-br from-[#E8D5CF] to-[#F8F5F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#233D35] mb-1">
                {cfg('pinterest')?.title || 'Pinterest Inspired Looks'}
              </h2>
              <p className="text-gray-600">Style ideas you can actually shop</p>
            </div>
            <Link
              href="/pinterest"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[#233D35] hover:text-[#C5A46D] transition-colors"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {d.pinterestPosts.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {d.pinterestPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`/pinterest/${post.slug}`}
                  className="group relative rounded-2xl overflow-hidden aspect-[3/4] bg-gray-200"
                >
                  {post.images[0] && (
                    <img
                      src={post.images[0].url}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-white font-semibold text-sm line-clamp-2">{post.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">New inspiration coming soon.</p>
          )}
        </div>
      </section>
    ) : null,

    electronics: sectionEnabled('electronics', ['electronics-highlights']) ? (
      <ProductRail
        key="electronics"
        title={cfg('electronics')?.title || 'Electronics Highlights'}
        subtitle="Gadgets and gear worth your attention"
        viewAllHref="/categories/electronics"
        viewAllLabel="Shop Electronics"
        products={d.electronics.map(toCard)}
        dark
      />
    ) : null,

    beauty: sectionEnabled('beauty', ['beauty-lifestyle', 'beauty-and-lifestyle']) ? (
      <ProductRail
        key="beauty"
        title={cfg('beauty')?.title || 'Beauty & Lifestyle'}
        subtitle="Glow-up essentials and everyday luxuries"
        viewAllHref="/categories/beauty-personal-care"
        viewAllLabel="Shop Beauty"
        products={d.beauty.map(toCard)}
      />
    ) : null,

    'new-arrivals': sectionEnabled('new-arrivals', ['new-arrivals']) ? (
      <ProductRail
        key="new-arrivals"
        title={cfg('new-arrivals')?.title || 'New Arrivals'}
        subtitle="Fresh products just landed"
        viewAllHref="/new-arrivals"
        viewAllLabel="View All"
        products={d.newArrivals.map(toCard)}
        dark
      />
    ) : null,

    collections: sectionEnabled('collections', ['curated-collections']) ? (
      <section key="collections" className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#233D35] mb-2">
              {cfg('collections')?.title || 'Curated Collections'}
            </h2>
            <p className="text-gray-500">Handpicked edits for every mood</p>
          </div>
          {d.collections.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {d.collections.map((c) => (
                <Link
                  key={c.id}
                  href={`/collections/${c.slug}`}
                  className="group bg-[#F8F5F0] rounded-2xl p-5 hover:shadow-xl transition-all hover:-translate-y-1 border border-gray-100"
                >
                  <Sparkles className="w-6 h-6 text-[#C5A46D] mb-3" />
                  <h3 className="font-semibold text-gray-900 group-hover:text-[#233D35] transition-colors">
                    {c.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">{c._count.products} products</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { name: 'Festive Edit', slug: 'womens-fashion', emoji: '✨' },
                { name: 'Street Style', slug: 'mens-fashion', emoji: '🧥' },
                { name: 'Home Refresh', slug: 'home-kitchen', emoji: '🏡' },
                { name: 'Tech Essentials', slug: 'electronics', emoji: '⚡' },
              ].map((c) => (
                <Link
                  key={c.slug}
                  href={`/categories/${c.slug}`}
                  className="group bg-[#F8F5F0] rounded-2xl p-5 hover:shadow-xl transition-all hover:-translate-y-1 border border-gray-100 text-center"
                >
                  <span className="text-3xl mb-3 block">{c.emoji}</span>
                  <h3 className="font-semibold text-gray-900 group-hover:text-[#233D35] transition-colors">
                    {c.name}
                  </h3>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    ) : null,

    newsletter: sectionEnabled('newsletter') ? (
      <NewsletterBand
        key="newsletter"
        title={cfg('newsletter')?.title || 'Stay in the Loop'}
        subtitle={cfg('newsletter')?.subtitle}
      />
    ) : null,
  };

  return (
    <div className="min-h-screen bg-[#F8F5F0]">
      <Header />
      {orderedTypes.map((t) => sections[t] ?? null)}
      <Footer />
    </div>
  );
}
