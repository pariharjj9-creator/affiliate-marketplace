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

async function getSubcategoryData(
  platformSlug: string,
  categorySlug: string,
  subcategorySlug: string,
  params: ListingParams
) {
  const platform = await prisma.platform.findUnique({
    where: { slug: platformSlug, isActive: true },
  });

  if (!platform) return null;

  const category = await prisma.category.findUnique({
    where: { slug: categorySlug, isActive: true },
    select: { id: true, name: true, slug: true },
  });

  if (!category) return null;

  const subcategory = await prisma.category.findFirst({
    where: {
      slug: subcategorySlug,
      parentId: category.id,
      isActive: true,
    },
    select: { id: true, name: true, slug: true, description: true },
  });

  if (!subcategory) return null;

  const where = buildProductWhere(
    { ...params, platform: platformSlug },
    {
      status: 'PUBLISHED',
      categories: { some: { categoryId: subcategory.id } },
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

  // Sibling subcategories for quick filtering
  const siblings = await prisma.category.findMany({
    where: { parentId: category.id, isActive: true, id: { not: subcategory.id } },
    orderBy: { displayOrder: 'asc' },
    select: { slug: true, name: true },
  });

  return { platform, category, subcategory, products, total, siblings };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ platform: string; category: string; subcategory: string }>;
}) {
  const { platform: p, category: c, subcategory: s } = await params;
  const platform = await prisma.platform.findUnique({ where: { slug: p } });
  const category = await prisma.category.findUnique({ where: { slug: c } });
  const sub = await prisma.category.findUnique({ where: { slug: s } });
  if (!platform || !category || !sub) return { title: 'Category Not Found' };
  return {
    title: `${sub.name} - ${category.name} - ${platform.name}`,
    description: sub.description || `Shop ${sub.name} on ${platform.name}`,
  };
}

export default async function PlatformSubcategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ platform: string; category: string; subcategory: string }>;
  searchParams: Promise<ListingParams>;
}) {
  const { platform: platformSlug, category: categorySlug, subcategory: subSlug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page || '1', 10) || 1);
  const data = await getSubcategoryData(platformSlug, categorySlug, subSlug, sp);

  if (!data) notFound();

  const { platform, category, subcategory, products, total, siblings } = data;

  return (
    <div className="min-h-screen bg-[#F8F5F0]">
      <Header />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-600 overflow-x-auto whitespace-nowrap">
            <Link href="/" className="hover:text-[#233D35]">Home</Link>
            <span>/</span>
            <Link href={`/${platform.slug}`} className="hover:text-[#233D35]">{platform.name}</Link>
            <span>/</span>
            <Link href={`/${platform.slug}/${category.slug}`} className="hover:text-[#233D35]">
              {category.name}
            </Link>
            <span>/</span>
            <span className="text-gray-900">{subcategory.name}</span>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#233D35] to-[#1a2e27] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl lg:text-4xl font-bold font-serif mb-2">
            {subcategory.name}
          </h1>
          {subcategory.description && (
            <p className="text-gray-200 max-w-2xl">{subcategory.description}</p>
          )}
        </div>
      </section>

      {/* Sibling subcategories */}
      {siblings.length > 0 && (
        <section className="py-8 bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/${platform.slug}/${category.slug}/${subcategory.slug}`}
                className="px-4 py-2 bg-[#233D35] text-white rounded-lg text-sm font-medium"
              >
                {subcategory.name}
              </Link>
              {siblings.map((s) => (
                <Link
                  key={s.slug}
                  href={`/${platform.slug}/${category.slug}/${s.slug}`}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-[#233D35] hover:text-white transition-colors"
                >
                  {s.name}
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
            All Products
          </h2>

          {products.length > 0 ? (
            <>
              <ListingToolbar
                resultCount={total}
                basePath={`/${platform.slug}/${category.slug}/${subcategory.slug}`}
                currentParams={sp}
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            
              <Pagination basePath={`/${platform.slug}/${category.slug}/${subcategory.slug}`} params={sp} page={page} totalPages={Math.ceil(total / 24)} total={total} />
            </>
          ) : (
            <div className="text-center py-16 text-gray-500">
              <p>No products available in this subcategory yet.</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
