import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { revalidateCatalog } from '@/lib/cache';

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const links = await prisma.affiliateLink.findMany({ orderBy: { platform: 'asc' } });
  return NextResponse.json(links);
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json();
  const link = await prisma.affiliateLink.create({
    data: { platform: b.platform, url: b.url, trackingId: b.trackingId || null, isActive: b.isActive ?? true },
  });
  revalidateCatalog();
  return NextResponse.json(link, { status: 201 });
}
