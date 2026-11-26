import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { ShoppingBag, Heart, Share2, Check, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import ImageGallery from '@/components/ImageGallery';
import WishlistButton from '@/components/WishlistButton';
import ProductCard from '@/components/ProductCard';
import { isDemoProduct } from '@/lib/utils';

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

  return { product, relatedProducts };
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

  const { product, relatedProducts } = data;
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
    image: product.images.map((i: any) => i.url.startsWith('http') ? i.url : `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}${i.url}`),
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

  return (
    <div className="min-h-screen bg-[#F8F5F0]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center gap-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-[#233D35]">
              Home
            </Link>
            <span>/</span>
            <Link href={`/${product.platform.slug}`} className="hover:text-[#233D35]">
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
                <span className="text-sm font-medium text-[#233D35]">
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
                  <p className="text-3xl font-bold text-[#233D35]">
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
                    {sizes.map((size: any, index: number) => (
                      <button
                        key={index}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:border-[#233D35] hover:text-[#233D35] transition-colors"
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
                    {colors.map((color: any, index: number) => (
                      <button
                        key={index}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:border-[#233D35] hover:text-[#233D35] transition-colors"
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
                    {highlights.map((highlight: any, index: number) => (
                      <li key={index} className="flex items-start gap-2 text-gray-600">
                        <Check className="w-5 h-5 text-[#233D35] flex-shrink-0 mt-0.5" />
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
                    className="flex-1 flex items-center justify-center gap-2 bg-[#233D35] text-white py-4 rounded-lg hover:bg-[#1a2e27] transition-colors font-medium"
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
                <button
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: product.name,
                        text: product.shortDescription || '',
                        url: window.location.href,
                      });
                    } else {
                      navigator.clipboard.writeText(window.location.href);
                      alert('Link copied to clipboard!');
                    }
                  }}
                  className="flex items-center justify-center gap-2 px-6 py-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Share2 className="w-5 h-5" />
                  Share
                </button>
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
                  {Object.entries(product.specifications).map(([key, value]: [string, any]) => (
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
