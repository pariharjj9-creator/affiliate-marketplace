import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { revalidateCatalog } from '@/lib/cache';

async function getOrCreate() {
  return (await prisma.seoSettings.findFirst()) || prisma.seoSettings.create({ data: {} });
}

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json(await getOrCreate());
}

export async function PUT(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json();
  const s = await getOrCreate();
  const updated = await prisma.seoSettings.update({
    where: { id: s.id },
    data: {
      googleAnalyticsId: b.googleAnalyticsId || null,
      googleSearchConsole: b.googleSearchConsole || null,
      robotsTxt: b.robotsTxt || null,
      sitemapEnabled: b.sitemapEnabled ?? true,
    },
  });
  revalidateCatalog();
  return NextResponse.json(updated);
}
