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

async function getSubcategoryData(categorySlug: string, subcategorySlug: string, params: ListingParams) {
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

  const where = buildProductWhere(params, {
    status: 'PUBLISHED',
    categories: { some: { categoryId: subcategory.id } },
  });

  const page = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const PAGE_SIZE = 24;

  const [products, total, platforms, siblings] = await Promise.all([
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
      where: { parentId: category.id, isActive: true, id: { not: subcategory.id } },
      orderBy: { displayOrder: 'asc' },
      select: { slug: true, name: true },
    }),
  ]);

  return { category, subcategory, products, total, platforms, siblings };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; subcategory: string }>;
}) {
  const { slug, subcategory } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  const sub = await prisma.category.findUnique({ where: { slug: subcategory } });
  if (!category || !sub) return { title: 'Category Not Found' };
  return {
    title: `${sub.name} - ${category.name} - Affiliate Marketplace`,
    description: sub.description || `Browse ${sub.name} products`,
  };
}

export default async function SubcategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; subcategory: string }>;
  searchParams: Promise<ListingParams>;
}) {
  const { slug, subcategory: subSlug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page || '1', 10) || 1);
  const data = await getSubcategoryData(slug, subSlug, sp);

  if (!data) notFound();

  const { category, subcategory, products, total, platforms, siblings } = data;

  return (
    <div className="min-h-screen bg-[#F8F5F0]">
      <Header />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-[#233D35]">Home</Link>
            <span>/</span>
            <Link href="/categories" className="hover:text-[#233D35]">Categories</Link>
            <span>/</span>
            <Link href={`/categories/${category.slug}`} className="hover:text-[#233D35]">
              {category.name}
            </Link>
            <span>/</span>
            <span className="text-gray-900">{subcategory.name}</span>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#233D35] to-[#1a2e27] text-white py-14">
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
                href={`/categories/${category.slug}/${subcategory.slug}`}
                className="px-4 py-2 bg-[#233D35] text-white rounded-lg text-sm font-medium"
              >
                {subcategory.name}
              </Link>
              {siblings.map((s) => (
                <Link
                  key={s.slug}
                  href={`/categories/${category.slug}/${s.slug}`}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-[#233D35] hover:text-white transition-colors"
                >
                  {s.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Products Grid */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold font-serif text-gray-900 mb-6">
            All Products
          </h2>

          {products.length > 0 ? (
            <>
              <ListingToolbar
                resultCount={total}
                basePath={`/categories/${category.slug}/${subcategory.slug}`}
                platforms={platforms}
                currentParams={sp}
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            
              <Pagination basePath={`/categories/${category.slug}/${subcategory.slug}`} params={sp} page={page} totalPages={Math.ceil(total / 24)} total={total} />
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
