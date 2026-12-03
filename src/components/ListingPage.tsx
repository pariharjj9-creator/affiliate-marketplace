import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ListingToolbar from '@/components/ListingToolbar';
import Pagination from '@/components/Pagination';
import ProductCard from '@/components/ProductCard';
import { prisma } from '@/lib/prisma';
import { buildProductWhere, productOrderBy, ListingParams } from '@/lib/productQuery';
import { SearchX } from 'lucide-react';
import Link from 'next/link';

const productInclude = {
  platform: { select: { name: true, slug: true } },
  images: { where: { isMain: true }, take: 1, orderBy: { order: 'asc' as const } },
};

interface ListingPageProps {
  path: string;
  title: string;
  subtitle?: string;
  heroClass?: string;
  icon?: React.ReactNode;
  preset: Pick<ListingParams, 'featured' | 'trending' | 'bestDeal' | 'newArrival'>;
  defaultSort?: string;
  searchParams?: ListingParams;
}

export default async function ListingPage({
  path,
  title,
  subtitle,
  heroClass = 'bg-gradient-to-br from-[#252525] to-[#1C1C1C] text-white',
  icon,
  preset,
  defaultSort,
  searchParams: sp = {},
}: ListingPageProps) {
  const params: ListingParams = { ...preset, ...sp, sort: sp.sort || defaultSort };
  const where = buildProductWhere(params, { status: 'PUBLISHED' });
  const page = Math.max(1, parseInt(sp.page || '1', 10) || 1);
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

  const currentParams: Record<string, string | undefined> = {
    ...preset,
    ...sp,
    sort: params.sort,
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      <section className={`${heroClass} py-14`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-3">
            {icon}
            <h1 className="text-3xl lg:text-4xl font-bold font-serif">{title}</h1>
          </div>
          {subtitle && <p className="opacity-80 max-w-2xl">{subtitle}</p>}
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {products.length > 0 ? (
            <>
              <ListingToolbar
                resultCount={total}
                basePath={path}
                platforms={platforms}
                categories={categories}
                currentParams={currentParams}
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                basePath={path}
                params={currentParams}
                page={page}
                totalPages={Math.ceil(total / PAGE_SIZE)}
                total={total}
              />
            </>
          ) : (
            <div className="text-center py-20">
              <SearchX className="w-14 h-14 text-gray-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Nothing here yet</h2>
              <p className="text-gray-500 mb-6">Check back soon for new additions.</p>
              <Link
                href="/products"
                className="inline-flex items-center px-6 py-3 bg-[#252525] text-white rounded-lg hover:bg-[#1C1C1C] transition-colors text-sm font-medium"
              >
                Browse all products
              </Link>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
