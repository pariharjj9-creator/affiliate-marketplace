import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { Check, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import ImageGallery from '@/components/ImageGallery';
import WishlistButton from '@/components/WishlistButton';
import ProductCard from '@/components/ProductCard';
import ProductShareButtons from '@/components/ProductShareButtons';
import TrackProductView from '@/components/TrackProductView';
import RecentlyViewedRail from '@/components/RecentlyViewedRail';
import { isDemoProduct } from '@/lib/utils';
import AppImage from '@/components/AppImage';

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

  // Get related products
  const relatedProducts = await prisma.product.findMany({
    where: {
      id: { not: product.id },
      status: 'PUBLISHED',
      OR: [
        { platformId: product.platformId },
        {
          categories: {
            some: {
              categoryId: { in: product.categories.map(c => c.categoryId) },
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
    take: 8,
  });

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

  const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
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

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getProductData(slug);

  if (!data) {
    notFound();
  }

  const { product, relatedProducts, relatedPins } = data;
  const productUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/products/${product.slug}`;
  const highlights = Array.isArray(product.highlights) ? product.highlights : [];
  const sizes = Array.isArray(product.availableSizes) ? product.availableSizes : [];
  const colors = Array.isArray(product.availableColors) ? product.availableColors : [];
  const discount = product.originalPrice && product.currentPrice
    ? Math.round(((Number(product.originalPrice) - Number(product.currentPrice)) / Number(product.originalPrice)) * 100)
    : null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription || product.fullDescription || undefined,
    image: product.images.map((i) => i.url.startsWith('http') ? i.url : `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}${i.url}`),
    brand: { '@type': 'Brand', name: product.platform.name },
    offers: {
      '@type': 'Offer',
      url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/products/${product.slug}`,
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
      { '@type': 'ListItem', position: 1, name: 'Home', item: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000' },
      { '@type': 'ListItem', position: 2, name: product.platform.name, item: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/${product.platform.slug}` },
      { '@type': 'ListItem', position: 3, name: product.name, item: productUrl },
    ],
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Header />

      <TrackProductView
        product={{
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
        }}
      />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center gap-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-[#252525]">
              Home
            </Link>
            <span>/</span>
            <Link href={`/${product.platform.slug}`} className="hover:text-[#252525]">
              {product.platform.name}
            </Link>
            <span>/</span>
            <span className="text-gray-900">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Product Details */}
      <section className="py-8 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Images */}
            <ImageGallery images={product.images} productName={product.name} />

            {/* Product Info */}
            <div className="space-y-6">
              {/* Platform */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-[#252525]">
                  {product.platform.name}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl lg:text-4xl font-bold font-serif text-gray-900">
                {product.name}
              </h1>

              {/* Price */}
              <div className="flex items-baseline gap-3">
                {product.currentPrice && (
                  <p className="text-3xl font-bold text-[#252525]">
                    ₹{String(product.currentPrice)}
                  </p>
                )}
                {product.originalPrice && (
                  <p className="text-xl text-gray-500 line-through">
                    ₹{String(product.originalPrice)}
                  </p>
                )}
                {discount && (
                  <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full">
                    {discount}% OFF
                  </span>
                )}
              </div>

              {/* Description */}
              {product.shortDescription && (
                <p className="text-gray-600">{product.shortDescription}</p>
              )}

              {/* Sizes */}
              {sizes.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Available Sizes</h3>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((size, index) => (
                      <button
                        key={index}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:border-[#252525] hover:text-[#252525] transition-colors"
                      >
                        {String(size)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Colors */}
              {colors.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Available Colors</h3>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((color, index) => (
                      <button
                        key={index}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:border-[#252525] hover:text-[#252525] transition-colors"
                      >
                        {String(color)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Highlights */}
              {highlights.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Key Features</h3>
                  <ul className="space-y-2">
                    {highlights.map((highlight, index) => (
                      <li key={index} className="flex items-start gap-2 text-gray-600">
                        <Check className="w-5 h-5 text-[#252525] flex-shrink-0 mt-0.5" />
                        <span>{String(highlight)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                {isDemoProduct(product.affiliateUrl) ? (
                  <div className="flex-1 text-center px-6 py-4 bg-gray-100 text-gray-400 rounded-lg font-medium cursor-not-allowed">
                    Demo Product — Affiliate link disabled
                  </div>
                ) : (
                  <a
                    href={product.affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="flex-1 flex items-center justify-center gap-2 bg-[#252525] text-white py-4 rounded-lg hover:bg-[#1C1C1C] transition-colors font-medium"
                  >
                    {product.customCtaText || `Shop on ${product.platform.name}`}
                    <ArrowRight className="w-5 h-5" />
                  </a>
                )}
                <WishlistButton
                  product={{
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
                  }}
                />
                <ProductShareButtons
                  name={product.name}
                  url={productUrl}
                  image={product.images[0]?.url}
                  description={product.shortDescription}
                />
              </div>

              {/* Affiliate Disclosure */}
              <div className="text-xs text-gray-500 pt-4 border-t border-gray-200">
                <p>Affiliate Disclosure: This link may earn us a commission at no extra cost to you.</p>
                <p className="mt-1">Purchases, payments, deliveries, returns, and refunds are handled by {product.platform.name}.</p>
              </div>
            </div>
          </div>

          {/* Full Description */}
          {product.fullDescription && (
            <div className="mt-12 lg:mt-16">
              <h2 className="text-2xl font-bold font-serif text-gray-900 mb-6">
                Description
              </h2>
              <div className="prose max-w-none text-gray-600">
                <p>{product.fullDescription}</p>
              </div>
            </div>
          )}

          {/* Specifications */}
          {product.specifications && typeof product.specifications === 'object' && (
            <div className="mt-12 lg:mt-16">
              <h2 className="text-2xl font-bold font-serif text-gray-900 mb-6">
                Specifications
              </h2>
              <div className="bg-white rounded-xl p-6">
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(product.specifications).map(([key, value]: [string, unknown]) => (
                    <div key={key} className="border-b border-gray-100 pb-3 last:border-0">
                      <dt className="text-sm font-medium text-gray-500 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </dt>
                      <dd className="text-sm text-gray-900 mt-1">
                        {String(value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Related Inspiration Pins */}
      {relatedPins.length > 0 && (
        <section className="py-14 bg-[#FAF8F5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-6">
              <h2 className="text-2xl font-bold font-serif text-[#252525]">Shop the Look</h2>
              <Link href="/pinterest" className="text-sm font-medium text-[#E60023] hover:underline">Discover more</Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {relatedPins.map((pin) => (
                <Link key={pin.id} href={`/pinterest/${pin.slug}`} className="group">
                  <div className="aspect-[3/4] bg-[#E9DED2]/40 rounded-2xl overflow-hidden border border-[#E9DED2]/50">
                    {pin.images[0] && (
                      <AppImage src={pin.images[0].url} alt={pin.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy"  fill sizes="100vw" />
                    )}
                  </div>
                  <h3 className="font-semibold text-sm text-[#252525] mt-2 line-clamp-2 group-hover:text-[#E60023] transition-colors">{pin.title}</h3>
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
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold font-serif text-gray-900 mb-8">
              Related Products
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
              {relatedProducts.map((related) => (
                <ProductCard key={related.id} product={related} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
