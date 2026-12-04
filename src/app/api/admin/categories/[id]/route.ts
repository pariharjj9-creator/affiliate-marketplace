import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { revalidateCatalog } from '@/lib/cache';

type Ctx = { params: Promise<{ id: string }> };

const FIELDS = ['name','slug','description','image','desktopBanner','mobileBanner','parentId','isActive','displayOrder','seoTitle','seoDescription','seoKeywords'] as const;

export async function PATCH(req: NextRequest, ctx: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await ctx.params;
  const b = await req.json();
  const data: Record<string, unknown> = {};
  for (const f of FIELDS) if (b[f] !== undefined) data[f] = b[f] === '' ? null : b[f];
  try {
    const category = await prisma.category.update({ where: { id }, data: data as Prisma.CategoryUncheckedUpdateInput });
    revalidateCatalog();
    return NextResponse.json(category);
  } catch {
    revalidateCatalog();
    return NextResponse.json({ error: 'Category not found' }, { status: 404 });
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await ctx.params;
  try {
    await prisma.category.delete({ where: { id } });
    revalidateCatalog();
    return NextResponse.json({ ok: true });
  } catch {
    revalidateCatalog();
    return NextResponse.json({ error: 'Cannot delete category (in use or not found)' }, { status: 400 });
  }
}
