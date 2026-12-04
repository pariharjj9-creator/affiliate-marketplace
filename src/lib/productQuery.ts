import { Prisma } from '@prisma/client';

export interface ListingParams {
  q?: string;
  platform?: string;   // platform slug
  category?: string;   // category slug
  cat?: string;         // pinterest pin category
  subcategory?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
  flags?: string;      // comma-separated: featured,trending,deal,new
  // preset filters for deals/trending/etc pages
  featured?: string;
  trending?: string;
  bestDeal?: string;
  newArrival?: string;
}

export function buildProductWhere(
  params: ListingParams,
  base: Prisma.ProductWhereInput = {}
): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = { ...base };

  const q = params.q?.trim();
  if (q) {
    where.AND = [
      ...(Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : []),
      {
        OR: [
          { name: { contains: q } },
          { shortDescription: { contains: q } },
          { fullDescription: { contains: q } },
          { platform: { name: { contains: q } } },
          { categories: { some: { category: { name: { contains: q } } } } },
        ],
      },
    ];
  }

  if (params.platform) {
    where.platform = { slug: params.platform };
  }

  const catSlugs = [params.category, params.subcategory].filter(Boolean) as string[];
  if (catSlugs.length > 0) {
    where.categories = {
      some: {
        category: { slug: { in: catSlugs } },
      },
    };
  }

  const min = params.minPrice ? Number(params.minPrice) : NaN;
  const max = params.maxPrice ? Number(params.maxPrice) : NaN;
  if (!Number.isNaN(min) || !Number.isNaN(max)) {
    where.currentPrice = {};
    if (!Number.isNaN(min)) where.currentPrice.gte = min;
    if (!Number.isNaN(max)) where.currentPrice.lte = max;
  }

  const flagList = new Set(
    (params.flags || '')
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean)
  );
  const andFlags: Prisma.ProductWhereInput[] = [];
  if (params.featured === '1' || flagList.has('featured')) andFlags.push({ isFeatured: true });
  if (params.trending === '1' || flagList.has('trending')) andFlags.push({ isTrending: true });
  if (params.bestDeal === '1' || flagList.has('deal')) andFlags.push({ isBestDeal: true });
  if (params.newArrival === '1' || flagList.has('new')) andFlags.push({ isNewArrival: true });
  if (andFlags.length > 0) {
    where.AND = [...(Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : []), ...andFlags];
  }

  return where;
}

export function productOrderBy(
  sort?: string
): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case 'price-asc':
      return [{ currentPrice: 'asc' }, { displayPriority: 'desc' }];
    case 'price-desc':
      return [{ currentPrice: 'desc' }, { displayPriority: 'desc' }];
    case 'newest':
      return [{ createdAt: 'desc' }];
    case 'discount':
      return [{ discount: 'desc' }, { displayPriority: 'desc' }];
    case 'name':
      return [{ name: 'asc' }];
    case 'featured':
    default:
      return [{ isFeatured: 'desc' }, { displayPriority: 'desc' }, { createdAt: 'desc' }];
  }
}

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'discount', label: 'Biggest Discount' },
  { value: 'name', label: 'Name: A to Z' },
];
