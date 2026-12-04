import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { revalidateCatalog } from '@/lib/cache';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await ctx.params;
  const b = await req.json();
  const banner = await prisma.banner.update({
    where: { id },
    data: {
      name: b.name, image: b.image, mobileImage: b.mobileImage || null,
      title: b.title || null, subtitle: b.subtitle || null, link: b.link || null,
      isActive: b.isActive, displayOrder: b.displayOrder, location: b.location,
    },
  });
  revalidateCatalog();
  return NextResponse.json(banner);
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await ctx.params;
  await prisma.banner.delete({ where: { id } });
  revalidateCatalog();
  return NextResponse.json({ ok: true });
}
