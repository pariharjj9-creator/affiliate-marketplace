import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';

export async function GET(request: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const days = Math.min(365, Math.max(1, parseInt(request.nextUrl.searchParams.get('days') || '30', 10) || 30));
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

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

  const [topClicked, events, daily, topProductsByClicks, topPins, topSearches, platformClicks] = await Promise.all([
    prisma.affiliateClick.groupBy({
      by: ['productId'],
      _count: { productId: true },
      orderBy: { _count: { productId: 'desc' } },
      take: 5,
    }),
    prisma.analyticsEvent.groupBy({
      by: ['type'],
      _count: { _all: true },
      where: { createdAt: { gte: since } },
    }),
    prisma.analyticsEvent.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true, type: true },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.analyticsEvent.groupBy({
      by: ['productId'],
      _count: { productId: true },
      where: { type: 'affiliate_click', productId: { not: null }, createdAt: { gte: since } },
      orderBy: { _count: { productId: 'desc' } },
      take: 5,
    }),
    prisma.analyticsEvent.groupBy({
      by: ['pinId'],
      _count: { pinId: true },
      where: { type: { in: ['pin_view', 'pin_save', 'pin_share', 'hotspot_click'] }, pinId: { not: null }, createdAt: { gte: since } },
      orderBy: { _count: { pinId: 'desc' } },
      take: 5,
    }),
    prisma.analyticsEvent.findMany({
      where: { type: 'search', query: { not: null }, createdAt: { gte: since } },
      select: { query: true },
      take: 500,
    }),
    prisma.analyticsEvent.groupBy({
      by: ['platform'],
      _count: { platform: true },
      where: { type: 'affiliate_click', platform: { not: null }, createdAt: { gte: since } },
      orderBy: { _count: { platform: 'desc' } },
      take: 10,
    }),
  ]);

  const productIds = [...new Set([...topClicked.map((t) => t.productId), ...topProductsByClicks.map((t) => t.productId!).filter(Boolean)])];
  const pinIds = topPins.map((t) => t.pinId!).filter(Boolean);
  const [topProducts, topPinPosts] = await Promise.all([
    prisma.product.findMany({ where: { id: { in: productIds } }, select: { id: true, name: true, slug: true } }),
    prisma.inspirationPost.findMany({ where: { id: { in: pinIds } }, select: { id: true, title: true, slug: true } }),
  ]);

  // Daily series (last `days`)
  const dayMap = new Map<string, { views: number; clicks: number; pinEvents: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    dayMap.set(d, { views: 0, clicks: 0, pinEvents: 0 });
  }
  for (const e of daily) {
    const d = e.createdAt.toISOString().slice(0, 10);
    const bucket = dayMap.get(d);
    if (!bucket) continue;
    if (e.type === 'page_view' || e.type === 'product_view') bucket.views++;
    else if (e.type === 'affiliate_click') bucket.clicks++;
    else if (e.type.startsWith('pin') || e.type === 'hotspot_click') bucket.pinEvents++;
  }

  const searchCounts = new Map<string, number>();
  for (const s of topSearches) {
    const q = (s.query || '').trim().toLowerCase();
    if (q) searchCounts.set(q, (searchCounts.get(q) || 0) + 1);
  }
  const topSearchTerms = [...searchCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);

  return NextResponse.json({
    products, published, platforms, categories, posts, clicks, enquiries, subscribers,
    eventCounts: Object.fromEntries(events.map((e) => [e.type, e._count._all])),
    daily: [...dayMap.entries()].map(([date, v]) => ({ date, ...v })),
    topClicked: topClicked.map((t) => ({
      count: t._count.productId,
      product: topProducts.find((p) => p.id === t.productId) || null,
    })),
    topProductsByClicks: topProductsByClicks.map((t) => ({
      count: t._count.productId,
      product: topProducts.find((p) => p.id === t.productId) || null,
    })),
    topPins: topPins.map((t) => ({
      count: t._count.pinId,
      pin: topPinPosts.find((p) => p.id === t.pinId) || null,
    })),
    topSearchTerms: topSearchTerms.map(([query, count]) => ({ query, count })),
    platformClicks: platformClicks.map((p) => ({ platform: p.platform, count: p._count.platform })),
    days,
  });
}
