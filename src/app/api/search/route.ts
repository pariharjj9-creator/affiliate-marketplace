import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim();

  if (!q || q.length < 2) {
    return NextResponse.json({ products: [], categories: [], platforms: [] });
  }

  const [products, categories, platforms] = await Promise.all([
    prisma.product.findMany({
      where: {
        status: 'PUBLISHED',
        OR: [
          { name: { contains: q } },
          { shortDescription: { contains: q } },
          { fullDescription: { contains: q } },
        ],
      },
      include: {
        platform: { select: { name: true, slug: true } },
        images: { where: { isMain: true }, take: 1 },
      },
      orderBy: [{ isFeatured: 'desc' }, { displayPriority: 'desc' }],
      take: 8,
    }),
    prisma.category.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: q } },
          { slug: { contains: q.toLowerCase() } },
        ],
      },
      take: 4,
    }),
    prisma.platform.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: q } },
          { slug: { contains: q.toLowerCase() } },
        ],
      },
      take: 3,
    }),
  ]);

  return NextResponse.json({
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      currentPrice: p.currentPrice ? Number(p.currentPrice) : null,
      originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
      platform: p.platform,
      image: p.images[0]?.url || null,
    })),
    categories: categories.map((c) => ({ name: c.name, slug: c.slug, parentId: c.parentId })),
    platforms: platforms.map((p) => ({ name: p.name, slug: p.slug })),
  });
}
