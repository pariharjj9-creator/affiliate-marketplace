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

async function getCategoryData(slug: string, params: ListingParams) {
  const category = await prisma.category.findUnique({
    where: { slug, isActive: true },
    include: {
      children: {
        where: { isActive: true },
        orderBy: { displayOrder: 'asc' },
        select: { id: true, name: true, slug: true },
      },
    },
  });

  if (!category) return null;

  const isSub = !!category.parentId;
  let parent: { slug: string; name: string } | null = null;
  if (isSub) {
    parent = await prisma.category.findUnique({
      where: { id: category.parentId! },
      select: { slug: true, name: true },
    });
  }

  const where = buildProductWhere(params, {
    status: 'PUBLISHED',
    categories: { some: { categoryId: category.id } },
  });

  const page = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const PAGE_SIZE = 24;

  const [products, total, platforms] = await Promise.all([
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
  ]);

  return { category, isSub, parent, products, total, platforms };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug, isActive: true } });
  if (!category) return { title: 'Category Not Found' };
  return {
    title: `${category.name} - Affiliate Marketplace`,
    description: category.description || `Browse ${category.name} products`,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<ListingParams>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page || '1', 10) || 1);
  const data = await getCategoryData(slug, sp);

  if (!data) notFound();

  const { category, isSub, parent, products, total, platforms } = data;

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
            {isSub && parent && (
              <>
                <span>/</span>
                <Link href={`/categories/${parent.slug}`} className="hover:text-[#233D35]">
                  {parent.name}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-gray-900">{category.name}</span>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#233D35] to-[#1a2e27] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-3">
            <Tag className="w-7 h-7" />
            <h1 className="text-3xl lg:text-4xl font-bold font-serif">{category.name}</h1>
          </div>
          {category.description && (
            <p className="text-gray-200 max-w-2xl">{category.description}</p>
          )}
        </div>
      </section>

      {/* Subcategories */}
      {category.children.length > 0 && (
        <section className="py-10 bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-5">Browse by Subcategory</h2>
            <div className="flex flex-wrap gap-2">
              {category.children.map((child) => (
                <Link
                  key={child.id}
                  href={`/categories/${slug}/${child.slug}`}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-[#233D35] hover:text-white transition-colors"
                >
                  {child.name}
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
                basePath={`/categories/${slug}`}
                platforms={platforms}
                categories={category.children.map((c) => ({ slug: c.slug, name: c.name }))}
                currentParams={sp}
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            
              <Pagination basePath={`/categories/${slug}`} params={sp} page={page} totalPages={Math.ceil(total / 24)} total={total} />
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
