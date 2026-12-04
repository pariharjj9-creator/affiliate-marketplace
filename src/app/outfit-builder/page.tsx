import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import OutfitBuilderClient from './OutfitBuilderClient';
import type { Prisma } from '@prisma/client';

const include = {
  platform: { select: { name: true, slug: true } },
  images: { where: { isMain: true }, take: 1, orderBy: { order: 'asc' as const } },
} satisfies Prisma.ProductInclude;

async function getProducts() {
  const catMatch = (slugs: string[]) => ({
    categories: { some: { category: { slug: { in: slugs } } } },
  });

  const [tops, bottoms, shoes, accessories] = await Promise.all([
    prisma.product.findMany({
      where: { status: 'PUBLISHED', OR: [catMatch(['mens-fashion', 'womens-fashion']), { name: { contains: 'shirt', mode: 'insensitive' } }, { name: { contains: 't-shirt', mode: 'insensitive' } }, { name: { contains: 'top', mode: 'insensitive' } }] },
      include, take: 24, orderBy: [{ isFeatured: 'desc' }, { displayPriority: 'desc' }],
    }),
    prisma.product.findMany({
      where: { status: 'PUBLISHED', OR: [catMatch(['mens-fashion', 'womens-fashion']), { name: { contains: 'jeans', mode: 'insensitive' } }, { name: { contains: 'trouser', mode: 'insensitive' } }, { name: { contains: 'pant', mode: 'insensitive' } }] },
      include, take: 24, orderBy: [{ isFeatured: 'desc' }, { displayPriority: 'desc' }],
    }),
    prisma.product.findMany({
      where: { status: 'PUBLISHED', OR: [catMatch(['footwear']), { name: { contains: 'shoe', mode: 'insensitive' } }, { name: { contains: 'sneaker', mode: 'insensitive' } }, { name: { contains: 'sandal', mode: 'insensitive' } }] },
      include, take: 24, orderBy: [{ isFeatured: 'desc' }, { displayPriority: 'desc' }],
    }),
    prisma.product.findMany({
      where: { status: 'PUBLISHED', OR: [catMatch(['accessories', 'watches']), { name: { contains: 'watch', mode: 'insensitive' } }] },
      include, take: 24, orderBy: [{ isFeatured: 'desc' }, { displayPriority: 'desc' }],
    }),
  ]);

  const seen = new Set<string>();
  const dedupe = (arr: typeof tops) => arr.filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)));

  return {
    top: dedupe(tops),
    bottom: dedupe(bottoms),
    shoes: dedupe(shoes),
    accessory: dedupe(accessories),
  };
}

export const metadata = {
  title: 'Outfit Builder - Affiliate Marketplace',
  description: 'Build a complete outfit piece by piece and shop every item from your favourite platforms.',
};

export const dynamic = 'force-dynamic';

export default async function OutfitBuilderPage() {
  const pools = await getProducts();

  const serialize = (products: Awaited<ReturnType<typeof getProducts>>[keyof Awaited<ReturnType<typeof getProducts>>]) =>
    products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      affiliateUrl: p.affiliateUrl,
      currentPrice: p.currentPrice ? Number(p.currentPrice) : null,
      originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
      platform: p.platform ? { name: p.platform.name, slug: p.platform.slug } : null,
      image: p.images[0]?.url || null,
    }));

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />
      <section className="bg-white border-b border-[#E9DED2]/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <h1 className="text-4xl font-bold font-serif text-[#252525] mb-3">Outfit Builder</h1>
          <p className="text-gray-500">Pick a top, bottom, shoes and an accessory — see your total, then shop each piece.</p>
        </div>
      </section>
      <OutfitBuilderClient
        pools={{
          top: serialize(pools.top),
          bottom: serialize(pools.bottom),
          shoes: serialize(pools.shoes),
          accessory: serialize(pools.accessory),
        }}
      />
      <Footer />
    </div>
  );
}
