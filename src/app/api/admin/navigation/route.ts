import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { revalidateCatalog } from '@/lib/cache';

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const menus = await prisma.navigationMenu.findMany({
    where: { isActive: true },
    include: { items: { orderBy: { order: 'asc' } } },
    orderBy: { name: 'asc' },
  });
  return NextResponse.json(menus);
}

// Replace all items of a menu: body { menuId, items: [{label, link, order, isNewTab}] }
export async function PUT(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { menuId, items } = await req.json();
  const menu = await prisma.navigationMenu.findUnique({ where: { id: menuId } });
  if (!menu) return NextResponse.json({ error: 'Menu not found' }, { status: 404 });

  await prisma.$transaction([
    prisma.navigationItem.deleteMany({ where: { menuId } }),
    ...items.map((it: { label: string; link: string; order?: number; isNewTab?: boolean }, i: number) =>
      prisma.navigationItem.create({
        data: { menuId, label: it.label, link: it.link, order: it.order ?? i, isNewTab: !!it.isNewTab },
      })
    ),
  ]);
  revalidateCatalog();
  return NextResponse.json({ ok: true });
}
