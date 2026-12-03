import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Public navigation data for header / mega menu (cached briefly)
export async function GET() {
  const [categories, platforms, collections] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: { displayOrder: 'asc' },
      take: 16,
      select: {
        id: true, name: true, slug: true, image: true,
        children: {
          where: { isActive: true },
          orderBy: { displayOrder: 'asc' },
          take: 8,
          select: { id: true, name: true, slug: true },
        },
      },
    }),
    prisma.platform.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      select: { id: true, name: true, slug: true, logo: true },
    }),
    prisma.collection.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      take: 8,
      select: { id: true, name: true, slug: true, image: true },
    }),
  ]);

  const [site, footer] = await Promise.all([
    prisma.siteSettings.findFirst({ select: { websiteName: true, websiteTagline: true, facebookUrl: true, twitterUrl: true, instagramUrl: true, pinterestUrl: true, youtubeUrl: true } }),
    prisma.footerSettings.findFirst({ select: { socialLinks: true } }),
  ]);

  // Merge DB social links with site settings URLs
  const social: Record<string, string> = {};
  const sl = footer?.socialLinks;
  if (sl && typeof sl === 'object') {
    for (const [k, v] of Object.entries(sl as Record<string, unknown>)) {
      if (typeof v === 'string' && v.trim()) social[k] = v.trim();
    }
  }
  if (site?.facebookUrl) social.facebook = site.facebookUrl;
  if (site?.instagramUrl) social.instagram = site.instagramUrl;
  if (site?.twitterUrl) social.twitter = site.twitterUrl;
  if (site?.pinterestUrl) social.pinterest = site.pinterestUrl;
  if (site?.youtubeUrl) social.youtube = site.youtubeUrl;

  return NextResponse.json({ categories, platforms, collections, site, social });
}
