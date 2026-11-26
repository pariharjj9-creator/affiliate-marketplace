import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Resolve wishlist product IDs stored in localStorage into full product data.
export async function GET(request: NextRequest) {
  const idsParam = request.nextUrl.searchParams.get('ids') || '';
  const ids = idsParam.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 100);

  if (ids.length === 0) {
    return NextResponse.json({ products: [] });
  }

  const products = await prisma.product.findMany({
    where: { id: { in: ids }, status: 'PUBLISHED' },
    include: {
      platform: { select: { name: true, slug: true } },
      images: { where: { isMain: true }, take: 1, orderBy: { order: 'asc' } },
    },
  });

  // Preserve the order the user saved them in
  const order = new Map(ids.map((id, i) => [id, i]));
  products.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));

  return NextResponse.json({ products });
}
