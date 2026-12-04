import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { revalidateCatalog } from '@/lib/cache';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await ctx.params;
  const b = await req.json();
  const data: Record<string, unknown> = {};
  for (const f of ['name','slug','description','logo','affiliateUrl','isActive','displayOrder','seoTitle','seoDescription','seoKeywords'] as const) {
    if (b[f] !== undefined) data[f] = b[f] === '' ? null : b[f];
  }
  try {
    const platform = await prisma.platform.update({ where: { id }, data: data as Prisma.PlatformUncheckedUpdateInput });
    revalidateCatalog();
    return NextResponse.json(platform);
  } catch {
    revalidateCatalog();
    return NextResponse.json({ error: 'Platform not found' }, { status: 404 });
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await ctx.params;
  const count = await prisma.product.count({ where: { platformId: id } });
  if (count > 0) {
    revalidateCatalog();
    return NextResponse.json({ error: `Cannot delete: ${count} products use this platform` }, { status: 400 });
  }
  try {
    await prisma.platform.delete({ where: { id } });
    revalidateCatalog();
    return NextResponse.json({ ok: true });
  } catch {
    revalidateCatalog();
    return NextResponse.json({ error: 'Platform not found or in use' }, { status: 400 });
  }
}
