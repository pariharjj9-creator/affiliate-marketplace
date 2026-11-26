import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { Heart, ArrowRight, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import ImageGallery from '@/components/ImageGallery';

async function getInspirationData(slug: string) {
  const post = await prisma.inspirationPost.findUnique({
    where: { slug, isActive: true },
    include: {
      images: {
        orderBy: { order: 'asc' },
      },
      collection: true,
      products: {
        include: {
          product: {
            include: {
              platform: true,
              images: {
                where: { isMain: true },
                take: 1,
              },
            },
          },
        },
      },
    },
  });

  if (!post) {
    return null;
  }

  // Get related posts from same collection
  const relatedPosts = post.collection
    ? await prisma.inspirationPost.findMany({
        where: {
          collectionId: post.collectionId,
          id: { not: post.id },
          isActive: true,
        },
        include: {
          images: {
            orderBy: { order: 'asc' },
          },
        },
        take: 6,
      })
    : [];

  return { post, relatedPosts };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getInspirationData(slug);

  if (!data) {
    return {
      title: 'Inspiration Not Found',
    };
  }

  return {
    title: `${data.post.title} - Pinterest Inspiration`,
    description: data.post.description,
  };
}

export default async function InspirationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getInspirationData(slug);

  if (!data) {
    notFound();
  }

  const { post, relatedPosts } = data;

  return (
    <div className="min-h-screen bg-[#F8F5F0]">
      <Header />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center gap-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-[#233D35]">
              Home
            </Link>
            <span>/</span>
            <Link href="/pinterest" className="hover:text-[#233D35]">
              Inspiration
            </Link>
            <span>/</span>
            <span className="text-gray-900">{post.title}</span>
          </nav>
        </div>
      </div>

      {/* Inspiration Details */}
      <section className="py-8 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Images */}
            <ImageGallery images={post.images} productName={post.title} />

            {/* Info */}
            <div className="space-y-6">
              {post.collection && (
                <Link
                  href={`/pinterest/collections/${post.collection.slug}`}
                  className="inline-block px-3 py-1 bg-[#E8D5CF] text-[#233D35] text-sm rounded-full hover:bg-[#D5C5BF] transition-colors"
                >
                  {post.collection.name}
                </Link>
              )}

              <h1 className="text-3xl lg:text-4xl font-bold font-serif text-gray-900">
                {post.title}
              </h1>

              {post.description && (
                <p className="text-gray-600 text-lg">{post.description}</p>
              )}

              {/* Shop the Look */}
              {post.products.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold font-serif text-[#233D35] mb-6">
                    Shop the Look
                  </h2>
                  <div className="space-y-4">
                    {post.products.map((item) => (
                      <div
                        key={item.product.id}
                        className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
                      >
                        <div className="flex gap-4">
                          <div className="w-24 h-24 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                            {item.product.images[0] ? (
                              <img
                                src={item.product.images[0].url}
                                alt={item.product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <ShoppingBag className="w-8 h-8 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-xs text-[#233D35] font-medium mb-1">
                              {item.product.platform.name}
                            </p>
                            <Link
                              href={`/products/${item.product.slug}`}
                              className="font-semibold text-gray-900 hover:text-[#233D35] transition-colors line-clamp-2"
                            >
                              {item.product.name}
                            </Link>
                            {item.product.currentPrice && (
                              <p className="font-bold text-[#233D35] mt-1">
                                ₹{String(item.product.currentPrice)}
                              </p>
                            )}
                            <a
                              href={item.product.affiliateUrl}
                              target="_blank"
                              rel="noopener noreferrer sponsored"
                              className="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-[#233D35] text-white rounded-lg hover:bg-[#1a2e27] transition-colors text-sm font-medium"
                            >
                              Shop Now
                              <ArrowRight className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Source Link */}
              {post.sourceUrl && (
                <a
                  href={post.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#233D35] hover:underline"
                >
                  View Source
                  <ArrowRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold font-serif text-gray-900 mb-8">
              More Inspiration
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {relatedPosts.map((related) => (
                <Link
                  key={related.id}
                  href={`/pinterest/${related.slug}`}
                  className="group"
                >
                  <div className="aspect-[3/4] bg-gray-200 rounded-xl overflow-hidden mb-3">
                    {related.images[0] ? (
                      <img
                        src={related.images[0].url}
                        alt={related.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Heart className="w-12 h-12 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-[#233D35] transition-colors">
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
