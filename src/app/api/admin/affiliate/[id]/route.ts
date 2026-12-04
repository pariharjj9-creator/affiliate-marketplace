import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { revalidateCatalog } from '@/lib/cache';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await ctx.params;
  const b = await req.json();
  const link = await prisma.affiliateLink.update({
    where: { id },
    data: { platform: b.platform, url: b.url, trackingId: b.trackingId || null, isActive: b.isActive },
  });
  revalidateCatalog();
  return NextResponse.json(link);
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await ctx.params;
  await prisma.affiliateLink.delete({ where: { id } });
  revalidateCatalog();
  return NextResponse.json({ ok: true });
}
