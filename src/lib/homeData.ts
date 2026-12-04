import { unstable_cache } from 'next/cache';
import type { Prisma } from '@prisma/client';
import { prisma } from './prisma';
import { CATALOG_TAG } from './cache';

export const productInclude = {
  platform: { select: { name: true, slug: true } },
  images: { where: { isMain: true }, take: 1, orderBy: { order: 'asc' as const } },
} satisfies Prisma.ProductInclude;

export type HomeProduct = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

const catQ = (slug: string | string[]) => ({
  categories: { some: { category: { slug: Array.isArray(slug) ? { in: slug } : slug } } },
});

async function products(
  where: Prisma.ProductWhereInput,
  take = 10,
  orderBy: Prisma.ProductOrderByWithRelationInput[] = [{ displayPriority: 'desc' }, { createdAt: 'desc' }]
) {
  return prisma.product.findMany({
    where: { status: 'PUBLISHED', ...where },
    include: productInclude,
    orderBy,
    take,
  });
}

// Data builders for every deferrable homepage section. Keys are referenced
// by the /api/home-section route and by the homepage DeferredSection specs.
const builders: Record<string, () => Promise<unknown>> = {
  trending: () => products({ isTrending: true }, 6),
  'new-arrivals': () => products({ isNewArrival: true }, 6, [{ createdAt: 'desc' }]),
  deals: () => products({ isBestDeal: true }, 6, [{ discount: 'desc' }, { displayPriority: 'desc' }]),
  budget: () => products({ currentPrice: { lte: 499 } }, 6, [{ discount: 'desc' }]),
  mens: () => products(catQ('mens-fashion'), 6),
  womens: () => products(catQ('womens-fashion'), 6),
  korean: () => products(catQ(['korean-fashion', 'k-fashion', 'korean']), 4),
  'old-money': () => products(catQ(['old-money', 'old-money-style', 'oldmoney']), 4),
  'gen-z': () => products(catQ(['gen-z', 'genz', 'y2k']), 4),
  streetwear: () => products(catQ(['streetwear', 'street-style']), 4),
  ethnic: () => products(catQ(['ethnic', 'ethnic-wear', 'ethnic-fashion']), 4),
  couple: () => products(catQ(['couple', 'couples']), 4),
  electronics: () => products(catQ('electronics'), 6),
  beauty: () => products(catQ(['beauty-personal-care', 'beauty']), 6),
  footwear: () => products(catQ('footwear'), 6),
  watches: () => products(catQ(['accessories', 'watches']), 4),
  home: () => products(catQ('home-kitchen'), 4),
  fitness: () => products(catQ('sports-fitness'), 4),
  travel: () => products(catQ('travel-accessories'), 4),
  collections: () =>
    prisma.collection.findMany({
      where: { isActive: true },
      include: { _count: { select: { products: true } } },
      orderBy: { displayOrder: 'asc' },
      take: 8,
    }),
  pinterest: () =>
    prisma.inspirationPost.findMany({
      where: { isActive: true },
      include: { images: { orderBy: { order: 'asc' }, take: 1 } },
      orderBy: [{ isFeatured: 'desc' }, { displayOrder: 'desc' }],
      take: 6,
    }),
  'editorial-split': async () => {
    const [mens, womens] = await Promise.all([
      products(catQ('mens-fashion'), 6),
      products(catQ('womens-fashion'), 6),
    ]);
    return [
      { title: "Men's Edit", sub: 'Sharp style, honest prices', href: '/categories/mens-fashion', img: mens[0]?.images?.[0]?.url ?? null, count: mens.length },
      { title: "Women's Edit", sub: 'Trendy picks for every mood', href: '/categories/womens-fashion', img: womens[0]?.images?.[0]?.url ?? null, count: womens.length },
    ].filter((c) => c.count > 0);
  },
};

export function isHomeSectionKey(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(builders, key);
}

// Same cache tags/window as the previous inline homepage queries so admin
// mutations still invalidate these payloads via revalidateCatalog().
export function getHomeSectionData(key: string): Promise<unknown> {
  const fn = builders[key];
  if (!fn) return Promise.resolve(null);
  return unstable_cache(
    async () => JSON.parse(JSON.stringify(await fn())),
    ['home-data', key],
    { revalidate: 300, tags: [CATALOG_TAG] }
  )();
}
