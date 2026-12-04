import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';
import { siteUrl } from '@/lib/site';

const BASE = siteUrl();

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    '', '/products', '/categories', '/collections', '/deals', '/trending',
    '/featured', '/new-arrivals', '/pinterest', '/wishlist', '/about', '/contact',
    '/faq', '/privacy-policy', '/terms', '/affiliate-disclosure', '/disclaimer',
  ].map((p) => ({
    url: `${BASE}${p}`,
    changeFrequency: 'daily' as const,
    priority: p === '' ? 1 : 0.7,
  }));

  const [products, categories, platforms, collections, pages, posts] = await Promise.all([
    prisma.product.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true } }),
    prisma.category.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    prisma.platform.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    prisma.collection.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    prisma.page.findMany({ where: { status: 'PUBLISHED', isCustom: true }, select: { slug: true, updatedAt: true } }),
    prisma.inspirationPost.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
  ]);

  return [
    ...staticRoutes,
    ...platforms.map((p) => ({ url: `${BASE}/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'daily' as const, priority: 0.8 })),
    ...categories.map((c) => ({ url: `${BASE}/categories/${c.slug}`, lastModified: c.updatedAt, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...products.map((p) => ({ url: `${BASE}/products/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...collections.map((c) => ({ url: `${BASE}/collections/${c.slug}`, lastModified: c.updatedAt, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...posts.map((p) => ({ url: `${BASE}/pinterest/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'weekly' as const, priority: 0.5 })),
    ...pages.map((p) => ({ url: `${BASE}/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'monthly' as const, priority: 0.5 })),
  ];
}
