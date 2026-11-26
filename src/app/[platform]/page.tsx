import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ListingToolbar from '@/components/ListingToolbar';
import Pagination from '@/components/Pagination';
import ProductCard from '@/components/ProductCard';
import { prisma } from '@/lib/prisma';
import { buildProductWhere, productOrderBy, ListingParams } from '@/lib/productQuery';
import { notFound } from 'next/navigation';
import { Tag } from 'lucide-react';
import Link from 'next/link';

const productInclude = {
  platform: { select: { name: true, slug: true } },
  images: { where: { isMain: true }, take: 1, orderBy: { order: 'asc' as const } },
};

async function getPlatformData(platformSlug: string, params: ListingParams) {
  const platform = await prisma.platform.findUnique({
    where: { slug: platformSlug, isActive: true },
    include: {
      categories: {
        where: { category: { isActive: true } },
        include: { category: true },
        orderBy: { displayOrder: 'asc' },
      },
    },
  });

  if (!platform) return null;

  const where = buildProductWhere(
    { ...params, platform: platformSlug },
    { status: 'PUBLISHED' }
  );

  const page = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const PAGE_SIZE = 24;

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: productOrderBy(params.sort),
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.product.count({ where }),
  ]);

  const categoryOptions = platform.categories.map((pc) => ({
    slug: pc.category.slug,
    name: pc.category.name,
  }));

  return { platform, products, total, categoryOptions };
}

export async function generateMetadata({ params }: { params: Promise<{ platform: string }> }) {
  const { platform: slug } = await params;
  const platform = await prisma.platform.findUnique({ where: { slug, isActive: true } });
  if (!platform) return { title: 'Platform Not Found' };
  return {
    title: `${platform.name} - Affiliate Marketplace`,
    description: platform.description || `Shop ${platform.name} products`,
  };
}

export default async function PlatformPage({
  params,
  searchParams,
}: {
  params: Promise<{ platform: string }>;
  searchParams: Promise<ListingParams>;
}) {
  const { platform: platformSlug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page || '1', 10) || 1);
  const data = await getPlatformData(platformSlug, sp);

  if (!data) notFound();

  const { platform, products, total, categoryOptions } = data;

  return (
    <div className="min-h-screen bg-[#F8F5F0]">
      <Header />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#233D35] to-[#1a2e27] text-white py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold font-serif mb-4">
            {platform.name}
          </h1>
          {platform.description && (
            <p className="text-lg text-gray-200 max-w-2xl mx-auto">
              {platform.description}
            </p>
          )}
        </div>
      </section>

      {/* Categories */}
      {platform.categories.length > 0 && (
        <section className="py-12 bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold font-serif text-[#233D35] mb-6">
              Categories
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {platform.categories.map((pc) => (
                <Link
                  key={pc.category.id}
                  href={`/${platform.slug}/${pc.category.slug}`}
                  className="group bg-gray-50 rounded-xl p-4 hover:shadow-lg transition-all hover:-translate-y-1"
                >
                  <div className="w-10 h-10 mb-3 bg-[#E8D5CF] rounded-lg flex items-center justify-center">
                    <Tag className="w-5 h-5 text-[#233D35]" />
                  </div>
                  <h3 className="font-medium text-sm text-gray-900 group-hover:text-[#233D35] transition-colors line-clamp-2">
                    {pc.category.name}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Products */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold font-serif text-[#233D35] mb-6">
            Products
          </h2>

          {products.length > 0 ? (
            <>
              <ListingToolbar
                resultCount={total}
                basePath={`/${platform.slug}`}
                categories={categoryOptions}
                currentParams={sp}
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            
              <Pagination basePath={`/${platform.slug}`} params={sp} page={page} totalPages={Math.ceil(total / 24)} total={total} />
            </>
          ) : (
            <div className="text-center py-16 text-gray-500">
              <p>No products available yet. Check back soon!</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
