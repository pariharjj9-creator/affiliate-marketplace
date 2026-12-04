import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { ArrowRight, ShoppingBag, Tag } from 'lucide-react';
import Link from 'next/link';
import PinDetailGallery from '@/components/PinDetailGallery';
import PinActions from '@/components/PinActions';
import type { Prisma } from '@prisma/client';
import type { PinHotspot, PinHotspotProduct } from '@/components/PinHotspots';
import AppImage from '@/components/AppImage';
import { siteUrl as siteUrlFn } from '@/lib/site';

const productInclude = {
  platform: { select: { name: true, slug: true } },
  images: { where: { isMain: true }, take: 1 },
} satisfies Prisma.ProductInclude;

async function getInspirationData(slug: string) {
  const post = await prisma.inspirationPost.findUnique({
    where: { slug, isActive: true },
    include: {
      images: { orderBy: { order: 'asc' } },
      collection: true,
      products: {
        include: {
          product: {
            include: productInclude,
          },
        },
      },
    },
  });

  if (!post) return null;

  const relatedWhere: Prisma.InspirationPostWhereInput = {
    id: { not: post.id },
    isActive: true,
    OR: [
      ...(post.collectionId ? [{ collectionId: post.collectionId }] : []),
      ...(post.pinCategory ? [{ pinCategory: post.pinCategory }] : []),
    ],
  };

  const relatedPosts = relatedWhere.OR?.length
    ? await prisma.inspirationPost.findMany({
        where: relatedWhere,
        include: { images: { orderBy: { order: 'asc' }, take: 1 } },
        orderBy: [{ isFeatured: 'desc' }, { displayOrder: 'desc' }],
        take: 8,
      })
    : [];

  return { post, relatedPosts };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getInspirationData(slug);

  if (!data) {
    return { title: 'Pin Not Found' };
  }

  const { post } = data;
  const image = post.images[0]?.url;
  const siteUrl = siteUrlFn();
  const url = `${siteUrl}/pinterest/${post.slug}`;
  const description = post.description || `Shop the look from "${post.title}" — curated inspiration with real products.`;

  return {
    title: `${post.title} | Pinterest Discovery`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description,
      url,
      type: 'article',
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: post.title,
      description,
      ...(image ? { images: [image] } : {}),
    },
    other: {
      ...(image ? { 'pinterest:image': image } : {}),
      'pinterest:rich-pin': 'article',
    },
  };
}

function parseJsonArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  return [];
}

export default async function PinDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getInspirationData(slug);

  if (!data) {
    notFound();
  }

  const { post, relatedPosts } = data;
  const tags = parseJsonArray<string>(post.tags);
  const hotspots = parseJsonArray<PinHotspot>(post.hotspots);

  const hotspotProducts: PinHotspotProduct[] = post.products.map((ip) => ({
    productId: ip.productId,
    name: ip.product.name,
    slug: ip.product.slug,
    image: ip.product.images[0]?.url ?? null,
    price: ip.product.currentPrice ? Number(ip.product.currentPrice) : null,
    platformName: ip.product.platform.name,
    affiliateUrl: ip.product.affiliateUrl || ip.customMerchantUrl || '#',
  }));

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-[#E9DED2]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center gap-2 text-sm text-gray-600" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-[#252525]">Home</Link>
            <span>/</span>
            <Link href="/pinterest" className="hover:text-[#252525]">Discover</Link>
            <span>/</span>
            <span className="text-gray-900 line-clamp-1">{post.title}</span>
          </nav>
        </div>
      </div>

      {/* Pin details */}
      <section className="py-8 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Image with hotspots */}
            <PinDetailGallery
              images={post.images}
              title={post.title}
              hotspots={hotspots}
              hotspotProducts={hotspotProducts}
            />

            {/* Info */}
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                {post.pinCategory && (
                  <Link
                    href={`/pinterest?cat=${encodeURIComponent(post.pinCategory)}`}
                    className="px-3 py-1 bg-[#E60023]/10 text-[#E60023] text-sm font-semibold rounded-full hover:bg-[#E60023]/20 transition-colors"
                  >
                    {post.pinCategory}
                  </Link>
                )}
                {post.collection && (
                  <Link
                    href={`/pinterest/collections/${post.collection.slug}`}
                    className="px-3 py-1 bg-[#E9DED2] text-[#252525] text-sm rounded-full hover:bg-[#D5C5BF] transition-colors"
                  >
                    {post.collection.name}
                  </Link>
                )}
              </div>

              <h1 className="text-3xl lg:text-4xl font-bold font-serif text-[#252525]">
                {post.title}
              </h1>

              {post.description && (
                <p className="text-gray-600 text-lg whitespace-pre-line">{post.description}</p>
              )}

              {/* Tags */}
              {tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <Tag className="w-4 h-4 text-gray-500" />
                  {tags.map((t) => (
                    <Link
                      key={t}
                      href={`/pinterest?q=${encodeURIComponent(t)}`}
                      className="px-3 py-1 bg-white border border-[#E9DED2] text-sm text-gray-600 rounded-full hover:border-[#E60023] hover:text-[#E60023] transition-colors"
                    >
                      #{t}
                    </Link>
                  ))}
                </div>
              )}

              <PinActions
                pin={{
                  id: post.id,
                  title: post.title,
                  slug: post.slug,
                  image: post.images[0]?.url ?? null,
                  pinCategory: post.pinCategory,
                  collectionName: post.collection?.name ?? null,
                }}
              />

              {/* Shop the Look */}
              {post.products.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold font-serif text-[#252525] mb-2">
                    Shop the Look
                  </h2>
                  <p className="text-sm text-gray-500 mb-6">
                    {hotspots.length > 0 ? 'Tap the markers on the image, or shop below.' : 'Every piece, linked to the best price.'}
                  </p>
                  <div className="space-y-4">
                    {post.products.map((item) => {
                      const price = item.product.currentPrice ? Number(item.product.currentPrice) : null;
                      const original = item.product.originalPrice ? Number(item.product.originalPrice) : null;
                      const discount = price && original && original > price ? Math.round(((original - price) / original) * 100) : null;
                      const href = item.customMerchantUrl || item.product.affiliateUrl;
                      return (
                        <div
                          key={item.product.id}
                          className="bg-white rounded-2xl p-4 border border-[#E9DED2]/60 hover:shadow-md transition-shadow"
                        >
                          <div className="flex gap-4">
                            <Link href={`/products/${item.product.slug}`} className="w-24 h-24 flex-shrink-0 bg-[#FAF8F5] rounded-xl overflow-hidden">
                              {item.product.images[0] ? (
                                <AppImage
                                  src={item.product.images[0].url}
                                  alt={item.product.name}
                                  className="w-full h-full object-cover"
                                 fill sizes="100vw" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <ShoppingBag className="w-8 h-8 text-gray-300" />
                                </div>
                              )}
                            </Link>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-[#8A6F52] font-semibold uppercase tracking-wide mb-1">
                                {item.product.platform.name}
                              </p>
                              <Link
                                href={`/products/${item.product.slug}`}
                                className="font-semibold text-[#252525] hover:text-[#E60023] transition-colors line-clamp-2"
                              >
                                {item.product.name}
                              </Link>
                              {price != null && (
                                <div className="flex items-baseline gap-2 mt-1">
                                  <span className="font-bold text-[#252525]">₹{price.toLocaleString('en-IN')}</span>
                                  {original != null && original > price && (
                                    <>
                                      <span className="text-sm text-gray-500 line-through">₹{original.toLocaleString('en-IN')}</span>
                                      {discount != null && <span className="text-xs font-semibold text-green-600">{discount}% off</span>}
                                    </>
                                  )}
                                </div>
                              )}
                              <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer sponsored"
                                className="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-[#252525] text-white rounded-full hover:bg-[#E60023] transition-colors text-sm font-medium"
                              >
                                Shop Now
                                <ArrowRight className="w-4 h-4" />
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Source */}
              {post.sourceUrl && (
                <a
                  href={post.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#252525] hover:text-[#E60023] hover:underline"
                >
                  View original source
                  <ArrowRight className="w-4 h-4" />
                </a>
              )}

              <p className="text-xs text-gray-500 pt-2">
                Prices and availability are provided by the linked retailers and may change. We may earn a commission from qualifying purchases.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Related pins */}
      {relatedPosts.length > 0 && (
        <section className="py-16 bg-white border-t border-[#E9DED2]/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold font-serif text-[#252525] mb-8">
              More like this
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {relatedPosts.map((related) => (
                <Link key={related.id} href={`/pinterest/${related.slug}`} className="group">
                  <div className="aspect-[3/4] bg-[#E9DED2]/40 rounded-2xl overflow-hidden mb-3 border border-[#E9DED2]/50">
                    {related.images[0] ? (
                      <AppImage
                        src={related.images[0].url}
                        alt={related.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                       fill sizes="100vw" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingBag className="w-12 h-12 text-gray-300" />
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-[#252525] text-sm line-clamp-2 group-hover:text-[#E60023] transition-colors">
                    {related.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
