import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { revalidateCatalog } from '@/lib/cache';

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const banners = await prisma.banner.findMany({ orderBy: { displayOrder: 'asc' } });
  return NextResponse.json(banners);
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json();
  const banner = await prisma.banner.create({
    data: {
      name: b.name, image: b.image, mobileImage: b.mobileImage || null,
      title: b.title || null, subtitle: b.subtitle || null, link: b.link || null,
      isActive: b.isActive ?? true, displayOrder: b.displayOrder ?? 0,
      location: b.location || 'home-hero',
    },
  });
  revalidateCatalog();
  return NextResponse.json(banner, { status: 201 });
}
