import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ListingToolbar from '@/components/ListingToolbar';
import Pagination from '@/components/Pagination';
import ProductCard from '@/components/ProductCard';
import { prisma } from '@/lib/prisma';
import { buildProductWhere, productOrderBy, ListingParams } from '@/lib/productQuery';
import { notFound } from 'next/navigation';
import Link from 'next/link';

const productInclude = {
  platform: { select: { name: true, slug: true } },
  images: { where: { isMain: true }, take: 1, orderBy: { order: 'asc' as const } },
};

async function getCategoryData(platformSlug: string, categorySlug: string, params: ListingParams) {
  const platform = await prisma.platform.findUnique({
    where: { slug: platformSlug, isActive: true },
  });

  if (!platform) return null;

  const category = await prisma.category.findUnique({
    where: { slug: categorySlug, isActive: true },
    include: {
      parent: { select: { name: true, slug: true } },
      children: {
        where: { isActive: true },
        orderBy: { displayOrder: 'asc' },
        select: { id: true, name: true, slug: true },
      },
    },
  });

  if (!category) return null;

  // If the slug is a subcategory, resolve its parent for breadcrumbs/filters
  const isSub = !!category.parentId;
  const parentCategory = isSub && category.parent ? category.parent : null;
  const effectiveCategory = isSub ? category : category;

  const where = buildProductWhere(
    { ...params, platform: platformSlug },
    {
      status: 'PUBLISHED',
      categories: { some: { categoryId: effectiveCategory.id } },
    }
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

  const subOptions = (isSub ? [] : category.children).map((c) => ({
    slug: c.slug,
    name: c.name,
  }));

  return { platform, category, parentCategory, isSub, products, total, subOptions };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ platform: string; category: string }>;
}) {
  const { platform: pSlug, category: cSlug } = await params;
  const platform = await prisma.platform.findUnique({ where: { slug: pSlug } });
  const category = await prisma.category.findUnique({ where: { slug: cSlug } });
  if (!platform || !category) return { title: 'Category Not Found' };
  return {
    title: `${category.name} - ${platform.name}`,
    description: category.description || `Shop ${category.name} on ${platform.name}`,
  };
}

export default async function PlatformCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ platform: string; category: string }>;
  searchParams: Promise<ListingParams>;
}) {
  const { platform: platformSlug, category: categorySlug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page || '1', 10) || 1);
  const data = await getCategoryData(platformSlug, categorySlug, sp);

  if (!data) notFound();

  const { platform, category, parentCategory, isSub, products, total, subOptions } = data;
  const displayCategory = isSub ? parentCategory! : category;

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-600 overflow-x-auto whitespace-nowrap">
            <Link href="/" className="hover:text-[#252525]">Home</Link>
            <span>/</span>
            <Link href={`/${platform.slug}`} className="hover:text-[#252525]">{platform.name}</Link>
            <span>/</span>
            {isSub ? (
              <>
                <Link href={`/${platform.slug}/${displayCategory.slug}`} className="hover:text-[#252525]">
                  {displayCategory.name}
                </Link>
                <span>/</span>
              </>
            ) : null}
            <span className="text-gray-900">{category.name}</span>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#252525] to-[#1C1C1C] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl lg:text-4xl font-bold font-serif mb-2">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-gray-200 max-w-2xl">{category.description}</p>
          )}
        </div>
      </section>

      {/* Subcategories */}
      {!isSub && category.children.length > 0 && (
        <section className="py-10 bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-5">Subcategories</h2>
            <div className="flex flex-wrap gap-2">
              {category.children.map((sub) => (
                <Link
                  key={sub.id}
                  href={`/${platform.slug}/${category.slug}/${sub.slug}`}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-[#252525] hover:text-white transition-colors"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Products */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold font-serif text-[#252525] mb-6">
            Products
          </h2>

          {products.length > 0 ? (
            <>
              <ListingToolbar
                resultCount={total}
                basePath={`/${platform.slug}/${categorySlug}`}
                categories={subOptions}
                currentParams={sp}
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            
              <Pagination basePath={`/${platform.slug}/${categorySlug}`} params={sp} page={page} totalPages={Math.ceil(total / 24)} total={total} />
            </>
          ) : (
            <div className="text-center py-16 text-gray-500">
              <p>No products available in this category yet.</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
