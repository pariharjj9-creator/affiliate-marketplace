import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { Heart, Share2 } from 'lucide-react';
import Link from 'next/link';
import MasonryGrid from '@/components/MasonryGrid';

async function getPinterestData() {
  const posts = await prisma.inspirationPost.findMany({
    where: { isActive: true },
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
    orderBy: { displayOrder: 'desc' },
  });

  const collections = await prisma.inspirationCollection.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: 'asc' },
  });

  return { posts, collections };
}

export const metadata = {
  title: 'Pinterest Inspiration - Affiliate Marketplace',
  description: 'Fashion inspiration, home decor ideas, and lifestyle content',
};

export default async function PinterestPage() {
  const { posts, collections } = await getPinterestData();

  // Convert posts to match MasonryGrid expected type
  const formattedPosts = posts.map((post) => ({
    ...post,
    products: post.products.map((p: any) => ({
      product: {
        ...p.product,
        currentPrice: p.product.currentPrice ? Number(p.product.currentPrice) : null,
        originalPrice: p.product.originalPrice ? Number(p.product.originalPrice) : null,
      },
    })),
  }));

  return (
    <div className="min-h-screen bg-[#F8F5F0]">
      <Header />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#E8D5CF] to-[#D5C5BF] text-gray-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold font-serif mb-4">
            Inspiration Gallery
          </h1>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto">
            Discover fashion ideas, home decor inspiration, and lifestyle content. Shop the look with our curated affiliate products.
          </p>
        </div>
      </section>

      {/* Collections */}
      {collections.length > 0 && (
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold font-serif text-[#233D35] mb-6">
              Collections
            </h2>
            <div className="flex flex-wrap gap-3">
              {collections.map((collection) => (
                <Link
                  key={collection.id}
                  href={`/pinterest/collections/${collection.slug}`}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-[#233D35] hover:text-white transition-colors"
                >
                  {collection.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Masonry Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {posts.length > 0 ? (
            <MasonryGrid posts={formattedPosts} />
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p>No inspiration posts available yet. Check back soon!</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
