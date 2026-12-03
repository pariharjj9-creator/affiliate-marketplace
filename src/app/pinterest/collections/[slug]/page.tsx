import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { Heart } from 'lucide-react';
import MasonryGrid from '@/components/MasonryGrid';

async function getCollectionData(slug: string) {
  const collection = await prisma.inspirationCollection.findUnique({
    where: { slug, isActive: true },
    include: {
      posts: {
        where: { isActive: true },
        include: {
          images: {
            orderBy: { order: 'asc' },
          },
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
      },
    },
  });

  if (!collection) {
    return null;
  }

  return collection;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = await getCollectionData(slug);

  if (!collection) {
    return {
      title: 'Collection Not Found',
    };
  }

  return {
    title: `${collection.name} - Pinterest Inspiration`,
    description: collection.description,
  };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = await getCollectionData(slug);

  if (!collection) {
    notFound();
  }

  // Convert posts to match MasonryGrid expected type
  const formattedPosts = collection.posts.map((post) => ({
    ...post,
    products: post.products.map((p: (typeof collection.posts)[number]['products'][number]) => ({
      product: {
        ...p.product,
        currentPrice: p.product.currentPrice ? Number(p.product.currentPrice) : null,
        originalPrice: p.product.originalPrice ? Number(p.product.originalPrice) : null,
      },
    })),
  }));

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#E9DED2] to-[#D5C5BF] text-gray-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-4">
            <Heart className="w-8 h-8 text-[#252525]" />
            <h1 className="text-4xl font-bold font-serif text-[#252525]">
              {collection.name}
            </h1>
          </div>
          {collection.description && (
            <p className="text-gray-700 max-w-2xl">{collection.description}</p>
          )}
        </div>
      </section>

      {/* Masonry Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {collection.posts.length > 0 ? (
            <MasonryGrid posts={formattedPosts} />
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p>No inspiration posts in this collection yet.</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
