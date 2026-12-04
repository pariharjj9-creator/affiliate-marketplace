import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { revalidateCatalog } from '@/lib/cache';

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const [site, footer] = await Promise.all([
    prisma.siteSettings.findFirst(),
    prisma.footerSettings.findFirst(),
  ]);
  return NextResponse.json({ site, footer });
}

export async function PUT(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { site, footer } = await req.json();
  const s = await prisma.siteSettings.findFirst();
  const f = await prisma.footerSettings.findFirst();
  const [us, uf] = await Promise.all([
    s
      ? prisma.siteSettings.update({ where: { id: s.id }, data: site })
      : prisma.siteSettings.create({ data: site }),
    f
      ? prisma.footerSettings.update({ where: { id: f.id }, data: footer || {} })
      : prisma.footerSettings.create({ data: footer || {} }),
  ]);
  revalidateCatalog();
  return NextResponse.json({ site: us, footer: uf });
}
