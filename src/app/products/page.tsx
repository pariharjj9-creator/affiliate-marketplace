import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ListingToolbar from '@/components/ListingToolbar';
import Pagination from '@/components/Pagination';
import ProductCard from '@/components/ProductCard';
import { prisma } from '@/lib/prisma';
import { buildProductWhere, productOrderBy, ListingParams } from '@/lib/productQuery';
import { Search, SearchX } from 'lucide-react';
import Link from 'next/link';

const productInclude = {
  platform: { select: { name: true, slug: true } },
  images: { where: { isMain: true }, take: 1, orderBy: { order: 'asc' as const } },
};

async function getAllProducts(params: ListingParams) {
  const where = buildProductWhere(params, { status: 'PUBLISHED' });

  const page = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const PAGE_SIZE = 24;

  const [products, total, platforms, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: productInclude,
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

export const metadata = {
  title: 'All Products - Affiliate Marketplace',
  description: 'Browse all products from various platforms',
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<ListingParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const { products, total, platforms, categories } = await getAllProducts(params);

  return (
    <div className="min-h-screen bg-[#F8F5F0]">
      <Header />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#233D35] to-[#1a2e27] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl lg:text-4xl font-bold font-serif mb-2">
            All Products
          </h1>
          <p className="text-gray-200">
            Browse our complete collection of products
          </p>
          <form action="/search" method="GET" className="mt-6 max-w-xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                name="q"
                placeholder="Search products, brands, categories..."
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
              />
            </div>
          </form>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {products.length > 0 ? (
            <>
              <ListingToolbar
                resultCount={total}
                basePath="/products"
                platforms={platforms}
                categories={categories}
                currentParams={params}
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination basePath="/products" params={params} page={page} totalPages={Math.ceil(total / 24)} total={total} />
            </>
          ) : (
            <div className="text-center py-20">
              <SearchX className="w-14 h-14 text-gray-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">No products found</h2>
              <p className="text-gray-500 mb-6">Try adjusting your filters or search terms.</p>
              <Link
                href="/products"
                className="inline-flex items-center px-6 py-3 bg-[#233D35] text-white rounded-lg hover:bg-[#1a2e27] transition-colors text-sm font-medium"
              >
                Clear all filters
              </Link>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
