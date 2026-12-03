import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ListingToolbar from '@/components/ListingToolbar';
import Pagination from '@/components/Pagination';
import ProductCard from '@/components/ProductCard';
import { prisma } from '@/lib/prisma';
import { buildProductWhere, productOrderBy, ListingParams } from '@/lib/productQuery';
import { SearchX } from 'lucide-react';
import Link from 'next/link';

export const metadata = {
  title: 'Search - Affiliate Marketplace',
  description: 'Search products across all platforms',
};

type Params = ListingParams;

async function getData(params: Params) {
  const where = buildProductWhere(params, { status: 'PUBLISHED' });
  const page = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const PAGE_SIZE = 24;

  const [products, total, platforms, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        platform: { select: { name: true, slug: true } },
        images: { where: { isMain: true }, take: 1, orderBy: { order: 'asc' } },
      },
      orderBy: productOrderBy(params.sort),
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.product.count({ where }),
    prisma.platform.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      select: { slug: true, name: true },
    }),
    prisma.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: { displayOrder: 'asc' },
      select: { slug: true, name: true },
    }),
  ]);
  return { products, total, platforms, categories };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const { products, total, platforms, categories } = await getData(params);
  const q = params.q?.trim() || '';

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      <section className="bg-gradient-to-br from-[#252525] to-[#1C1C1C] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl lg:text-4xl font-bold font-serif mb-2">
            {q ? <>Results for &quot;{q}&quot;</> : 'Search Products'}
          </h1>
          <p className="text-gray-200 text-sm sm:text-base">
            {q
              ? 'Matching products across all platforms and categories'
              : 'Use the search bar above to find products, categories and platforms'}
          </p>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {products.length > 0 ? (
            <>
              <ListingToolbar
                resultCount={total}
                basePath="/search"
                platforms={platforms}
                categories={categories}
                currentParams={{ ...params, q: q || undefined }}
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            
              <Pagination basePath={"/search"} params={{ ...params, q: q || undefined }} page={page} totalPages={Math.ceil(total / 24)} total={total} />
            </>
          ) : (
            <div className="text-center py-20">
              <SearchX className="w-14 h-14 text-gray-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {q ? 'No products found' : 'Start searching'}
              </h2>
              <p className="text-gray-500 mb-6">
                {q
                  ? `We couldn't find anything matching "${q}". Try different keywords or browse categories.`
                  : 'Search by product name, category, platform or keyword.'}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {['shirts', 'jeans', 'shoes', 'sarees', 'earbuds', 'Amazon', 'Flipkart', 'Meesho', 'Myntra'].map((term) => (
                  <Link
                    key={term}
                    href={`/search?q=${encodeURIComponent(term)}`}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-700 hover:border-[#252525] hover:text-[#252525] transition-colors"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
