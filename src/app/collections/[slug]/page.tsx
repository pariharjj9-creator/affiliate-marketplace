import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Link from 'next/link';

async function getCollection(slug: string) {
  return prisma.collection.findFirst({
    where: { slug, isActive: true },
    include: {
      products: {
        include: {
          product: {
            include: {
              platform: { select: { name: true, slug: true } },
              images: { where: { isMain: true }, take: 1, orderBy: { order: 'asc' } },
            },
          },
        },
        orderBy: { order: 'asc' },
      },
    },
  });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await prisma.collection.findUnique({ where: { slug } });
  if (!c) return { title: 'Collection Not Found' };
  return {
    title: `${c.name} - Affiliate Marketplace`,
    description: c.description || `Shop the ${c.name} collection`,
  };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) notFound();

  const products = collection.products
    .map((cp) => cp.product)
    .filter((p) => p.status === 'PUBLISHED');

  return (
    <div className="min-h-screen bg-[#F8F5F0]">
      <Header />
      <section className="bg-gradient-to-br from-[#233D35] to-[#1a2e27] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="text-sm text-gray-300 mb-3">
            <Link href="/" className="hover:text-white">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/collections" className="hover:text-white">Collections</Link>
            <span className="mx-2">/</span>
            <span className="text-white">{collection.name}</span>
          </nav>
          <h1 className="text-3xl lg:text-4xl font-bold font-serif mb-2">{collection.name}</h1>
          {collection.description && <p className="text-gray-200 max-w-2xl">{collection.description}</p>}
        </div>
      </section>
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {products.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p as any} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-500">
              <p>No products in this collection yet.</p>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
}
