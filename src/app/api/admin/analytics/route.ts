import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const [products, published, platforms, categories, posts, clicks, enquiries, subscribers] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { status: 'PUBLISHED' } }),
    prisma.platform.count({ where: { isActive: true } }),
    prisma.category.count({ where: { isActive: true } }),
    prisma.inspirationPost.count({ where: { isActive: true } }),
    prisma.affiliateClick.count(),
    prisma.contactEnquiry.count(),
    prisma.newsletterSubscriber.count(),
  ]);
  const topClicked = await prisma.affiliateClick.groupBy({
    by: ['productId'],
    _count: { productId: true },
    orderBy: { _count: { productId: 'desc' } },
    take: 5,
  });
  const topProducts = await prisma.product.findMany({
    where: { id: { in: topClicked.map((t) => t.productId) } },
    select: { id: true, name: true, slug: true },
  });
  return NextResponse.json({
    products, published, platforms, categories, posts, clicks, enquiries, subscribers,
    topClicked: topClicked.map((t) => ({
      count: t._count.productId,
      product: topProducts.find((p) => p.id === t.productId) || null,
    })),
  });
}
