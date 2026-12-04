import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { Check, ArrowRight, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import ImageGallery from '@/components/ImageGallery';
import ProductCard from '@/components/ProductCard';
import ProductActionBar from '@/components/ProductActionBar';
import TrackProductView from '@/components/TrackProductView';
import RecentlyViewedRail from '@/components/RecentlyViewedRail';
import { isDemoProduct, formatPrice, calcDiscount } from '@/lib/utils';
import AppImage from '@/components/AppImage';
import { siteUrl } from '@/lib/site';

async function getProductData(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug, status: 'PUBLISHED' },
    include: {
      platform: true,
      images: {
        orderBy: { order: 'asc' },
      },
      categories: {
        include: {
          category: true,
        },
      },
    },
  });

  if (!product) {
    return null;
  }

  // Get related products (same platform or shared categories), deduped, capped
  const seen = new Set<string>([product.id]);
  const relatedProducts = (
    await prisma.product.findMany({
      where: {
        id: { not: product.id },
        status: 'PUBLISHED',
        OR: [
          { platformId: product.platformId },
          {
            categories: {
              some: {
                categoryId: { in: product.categories.map((c) => c.categoryId) },
              },
            },
          },
        ],
      },
      include: {
        platform: true,
        images: {
          where: { isMain: true },
          take: 1,
        },
      },
      orderBy: [{ displayPriority: 'desc' }, { createdAt: 'desc' }],
      take: 12,
    })
  )
    .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
    .slice(0, 6);

  // Inspiration pins featuring this product
  const relatedPins = await prisma.inspirationPost.findMany({
    where: {
      isActive: true,
      products: { some: { productId: product.id } },
    },
    include: { images: { orderBy: { order: 'asc' }, take: 1 } },
    orderBy: [{ isFeatured: 'desc' }, { displayOrder: 'desc' }],
    take: 4,
  });

  return { product, relatedProducts, relatedPins };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getProductData(slug);

  if (!data) {
    return {
      title: 'Product Not Found',
    };
  }

  const BASE = siteUrl();
  const url = `${BASE}/products/${data.product.slug}`;
  const image = data.product.images[0]?.url
    ? data.product.images[0].url.startsWith('http')
      ? data.product.images[0].url
      : `${BASE}${data.product.images[0].url}`
    : undefined;
  return {
    title: `${data.product.name} - ${data.product.platform.name}`,
    description: data.product.shortDescription || data.product.fullDescription,
    alternates: { canonical: url },
    openGraph: {
      title: data.product.name,
      description: data.product.shortDescription || undefined,
      url,
      type: 'website',
      images: image ? [image] : undefined,
    },
  };
}

function Accordion({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group border border-[#E9DED2]/70 rounded-xl bg-white overflow-hidden">
      <summary className="flex items-center justify-between px-5 py-4 cursor-pointer list-none text-sm font-semibold text-[#252525] hover:bg-[#FAF8F5] transition-colors">
        {title}
        <ChevronDown className="w-4 h-4 text-[#8A6F52] transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="px-5 pb-5 pt-1 text-sm text-gray-600 leading-relaxed">{children}</div>
    </details>
  );
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getProductData(slug);

  if (!data) {
    notFound();
  }

  const { product, relatedProducts, relatedPins } = data;
  const productUrl = `${siteUrl()}/products/${product.slug}`;
  const highlights = Array.isArray(product.highlights) ? product.highlights.filter(Boolean) : [];
  const sizes = Array.isArray(product.availableSizes) ? product.availableSizes.filter(Boolean) : [];
  const colors = Array.isArray(product.availableColors) ? product.availableColors.filter(Boolean) : [];
  const specs =
    product.specifications && typeof product.specifications === 'object' && !Array.isArray(product.specifications)
      ? (product.specifications as Record<string, unknown>)
      : null;
  const specEntries = specs ? Object.entries(specs).filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== '') : [];
  const discount = product.discount ?? calcDiscount(product.originalPrice, product.currentPrice);
  const demo = isDemoProduct(product.affiliateUrl);
  const ctaText = product.customCtaText || `Shop on ${product.platform.name}`;

  const wishlistEntry = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    currentPrice: product.currentPrice ? Number(product.currentPrice) : null,
    originalPrice: product.originalPrice ? Number(product.originalPrice) : null,
    platformName: product.platform.name,
    platformSlug: product.platform.slug,
    image: product.images[0]?.url || null,
    affiliateUrl: product.affiliateUrl,
    isFeatured: product.isFeatured,
    isTrending: product.isTrending,
    isBestDeal: product.isBestDeal,
    isNewArrival: product.isNewArrival,
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription || product.fullDescription || undefined,
    image: product.images.map((i) => (i.url.startsWith('http') ? i.url : `${siteUrl()}${i.url}`)),
    brand: { '@type': 'Brand', name: product.platform.name },
    offers: {
      '@type': 'Offer',
      url: `${siteUrl()}/products/${product.slug}`,
      priceCurrency: product.currency || 'INR',
      price: Number(product.currentPrice),
      availability: 'https://schema.org/InStock',
      seller: { '@type': 'Organization', name: product.platform.name },
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl() },
      { '@type': 'ListItem', position: 2, name: product.platform.name, item: `${siteUrl()}/${product.platform.slug}` },
      { '@type': 'ListItem', position: 3, name: product.name, item: productUrl },
    ],
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <Header />

      <TrackProductView product={wishlistEntry} />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-[#E9DED2]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-gray-500 overflow-hidden">
            <Link href="/" className="hover:text-[#252525] whitespace-nowrap">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={`/${product.platform.slug}`} className="hover:text-[#252525] whitespace-nowrap">
              {product.platform.name}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-gray-900 truncate">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Product Details */}
      <section className="py-6 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-start">
            {/* Gallery */}
            <ImageGallery
              images={product.images}
              productName={product.name}
              badges={
                <>
                  <span className="px-2.5 py-1 bg-[#252525]/90 backdrop-blur text-white text-[11px] font-semibold uppercase tracking-wide rounded-full">
                    {product.platform.name}
                  </span>
                  {product.isFeatured && (
                    <span className="px-2.5 py-1 bg-[#C5A88D] text-[#252525] text-[11px] font-semibold rounded-full">Featured</span>
                  )}
                  {product.isTrending && (
                    <span className="px-2.5 py-1 bg-[#252525] text-white text-[11px] font-semibold rounded-full">Trending</span>
                  )}
                  {product.isBestDeal && (
                    <span className="px-2.5 py-1 bg-red-600 text-white text-[11px] font-semibold rounded-full">Best Deal</span>
                  )}
                  {product.isNewArrival && (
                    <span className="px-2.5 py-1 bg-[#E9DED2] text-[#252525] text-[11px] font-semibold rounded-full">New</span>
                  )}
                </>
              }
            />

            {/* Product Info */}
            <div className="space-y-5 lg:sticky lg:top-24">
              {/* Platform badge */}
              <Link
                href={`/${product.platform.slug}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E9DED2]/70 text-[#8A6F52] text-xs font-semibold uppercase tracking-wide hover:bg-[#E9DED2] transition-colors"
              >
                {product.platform.name}
              </Link>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-serif text-[#252525] leading-tight">
                {product.name}
              </h1>

              {/* Price */}
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
                {product.currentPrice != null && (
                  <p className="text-3xl font-bold text-[#252525]">{formatPrice(product.currentPrice)}</p>
                )}
                {product.originalPrice != null && Number(product.originalPrice) > Number(product.currentPrice ?? 0) && (
                  <p className="text-lg text-gray-500 line-through">{formatPrice(product.originalPrice)}</p>
                )}
                {discount ? (
                  <span className="px-2.5 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full">{discount}% OFF</span>
                ) : null}
              </div>

              {/* Short description */}
              {product.shortDescription && (
                <p className="text-[15px] text-gray-600 leading-relaxed">{product.shortDescription}</p>
              )}

              {/* Colors */}
              {colors.length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold text-[#252525] mb-2">Available Colors</h2>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((color, i) => (
                      <span
                        key={i}
                        className="px-3.5 py-1.5 text-sm border border-[#E9DED2] rounded-full bg-white text-gray-700"
                      >
                        {String(color)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {sizes.length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold text-[#252525] mb-2">Available Sizes</h2>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((size, i) => (
                      <span
                        key={i}
                        className="min-w-[2.75rem] text-center px-3 py-1.5 text-sm border border-[#E9DED2] rounded-lg bg-white text-gray-700"
                      >
                        {String(size)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Key features */}
              {highlights.length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold text-[#252525] mb-2">Key Features</h2>
                  <ul className="space-y-1.5">
                    {highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                        <Check className="w-4 h-4 text-[#8A6F52] flex-shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{String(h)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Primary affiliate CTA */}
              {demo ? (
                <div className="w-full text-center px-6 py-4 bg-gray-100 text-gray-500 rounded-xl font-medium">
                  Demo product — affiliate link disabled
                </div>
              ) : (
                <a
                  href={product.affiliateUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  data-track="affiliate_click"
                  data-product-id={product.id}
                  data-platform={product.platform.slug}
                  className="flex items-center justify-center gap-2 w-full px-6 py-4 bg-[#252525] text-white rounded-xl hover:bg-[#1C1C1C] transition-colors font-semibold text-[15px]"
                >
                  {ctaText}
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </a>
              )}

              {/* Wishlist / share / pinterest */}
              <ProductActionBar
                product={wishlistEntry}
                shareUrl={productUrl}
                shareTitle={product.name}
                shareDescription={product.shortDescription}
                shareImage={product.images[0]?.url}
              />

              {/* Compact affiliate disclosure */}
              <p className="text-xs text-gray-500 leading-relaxed border-t border-[#E9DED2]/60 pt-4">
                Affiliate link — we may earn a commission at no extra cost to you. Purchases, payments, deliveries,
                returns and refunds are handled by {product.platform.name}.
              </p>
            </div>
          </div>

          {/* Accordions */}
          {(product.fullDescription || specEntries.length > 0) && (
            <div className="mt-10 lg:mt-14 max-w-3xl space-y-3">
              {product.fullDescription && (
                <Accordion title="Description">
                  <p className="whitespace-pre-line">{product.fullDescription}</p>
                </Accordion>
              )}
              {specEntries.length > 0 && (
                <Accordion title="Specifications">
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                    {specEntries.map(([key, value]) => (
                      <div key={key} className="flex justify-between gap-4 py-2.5 border-b border-[#E9DED2]/50 last:border-0">
                        <dt className="text-gray-500 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</dt>
                        <dd className="text-gray-900 text-right font-medium">{String(value)}</dd>
                      </div>
                    ))}
                  </dl>
                </Accordion>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Related Inspiration Pins */}
      {relatedPins.length > 0 && (
        <section className="py-12 bg-[#FAF8F5] border-t border-[#E9DED2]/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-6">
              <h2 className="text-xl lg:text-2xl font-bold font-serif text-[#252525]">Shop the Look</h2>
              <Link href="/pinterest" className="text-sm font-medium text-[#E60023] hover:underline">
                Discover more
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {relatedPins.map((pin) => (
                <Link key={pin.id} href={`/pinterest/${pin.slug}`} className="group">
                  <div className="relative aspect-[3/4] bg-[#E9DED2]/40 rounded-2xl overflow-hidden border border-[#E9DED2]/50">
                    {pin.images[0] && (
                      <AppImage
                        src={pin.images[0].url}
                        alt={pin.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        fill
                        sizes="(min-width: 1024px) 25vw, 50vw"
                      />
                    )}
                  </div>
                  <h3 className="font-semibold text-sm text-[#252525] mt-2 line-clamp-2 group-hover:text-[#E60023] transition-colors">
                    {pin.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      <RecentlyViewedRail title="You May Also Like" />

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="py-12 lg:py-16 bg-white border-t border-[#E9DED2]/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-6">
              <h2 className="text-xl lg:text-2xl font-bold font-serif text-[#252525]">Related Products</h2>
              <Link
                href={`/${product.platform.slug}`}
                className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[#252525] hover:text-[#8A6F52]"
              >
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
              {relatedProducts.map((related) => (
                <ProductCard key={related.id} product={related} />
              ))}
            </div>
            <div className="sm:hidden mt-4 text-center">
              <Link href={`/${product.platform.slug}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#252525]">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Spacer so the sticky mobile CTA never covers content */}
      <div className="h-20 lg:hidden" aria-hidden="true" />

      {/* Sticky mobile shopping CTA (sits above MobileNav) */}
      <div className="lg:hidden fixed inset-x-0 z-40 px-4 pb-[calc(4.5rem+env(safe-area-inset-bottom))] pointer-events-none">
        {demo ? (
          <div className="pointer-events-auto flex items-center justify-center gap-2 w-full px-6 py-3.5 bg-gray-200 text-gray-500 rounded-xl font-semibold text-[15px]">
            Demo product — shopping unavailable
          </div>
        ) : (
          <a
            href={product.affiliateUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            data-track="affiliate_click"
            data-product-id={product.id}
            data-platform={product.platform.slug}
            className="pointer-events-auto flex items-center justify-center gap-2 w-full px-6 py-3.5 bg-[#252525] text-white rounded-xl shadow-xl font-semibold text-[15px]"
          >
            {ctaText}
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </a>
        )}
      </div>

      <Footer />
    </div>
  );
}
