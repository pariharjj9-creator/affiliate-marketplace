import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { Layers } from 'lucide-react';
import Link from 'next/link';

export const metadata = {
  title: 'Collections - Affiliate Marketplace',
  description: 'Curated product collections',
};

export const dynamic = 'force-dynamic';

export default async function CollectionsPage() {
  const collections = await prisma.collection.findMany({
    where: { isActive: true },
    include: { _count: { select: { products: true } } },
    orderBy: { displayOrder: 'asc' },
  });

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />
      <section className="bg-gradient-to-br from-[#252525] to-[#1C1C1C] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl lg:text-4xl font-bold font-serif mb-2">Curated Collections</h1>
          <p className="text-gray-200">Handpicked edits from across all platforms</p>
        </div>
      </section>
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {collections.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {collections.map((c) => (
                <Link
                  key={c.id}
                  href={`/collections/${c.slug}`}
                  className="group bg-white rounded-2xl p-6 hover:shadow-xl transition-all hover:-translate-y-1 border border-gray-100"
                >
                  <div className="w-12 h-12 bg-[#E9DED2] rounded-xl flex items-center justify-center mb-4 group-hover:bg-[#252525] transition-colors">
                    <Layers className="w-6 h-6 text-[#252525] group-hover:text-[#8A6F52] transition-colors" />
                  </div>
                  <h2 className="text-lg font-bold text-gray-900 group-hover:text-[#252525] transition-colors">
                    {c.name}
                  </h2>
                  {c.description && (
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{c.description}</p>
                  )}
                  <p className="text-xs text-[#8A6F52] font-medium mt-3">{c._count.products} products</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-500">
              <p>No collections yet. Check back soon!</p>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
}
