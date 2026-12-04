import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { revalidateCatalog } from '@/lib/cache';

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
  return NextResponse.json(assets);
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json();
  if (!b.url || !b.name) return NextResponse.json({ error: 'Name and URL required' }, { status: 400 });
  const asset = await prisma.mediaAsset.create({
    data: {
      name: b.name, url: b.url, type: b.type || 'image',
      size: b.size ?? 0, width: b.width ?? null, height: b.height ?? null,
      altText: b.altText || null, folder: b.folder || null,
    },
  });
  revalidateCatalog();
  return NextResponse.json(asset, { status: 201 });
}
