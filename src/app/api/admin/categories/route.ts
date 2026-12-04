import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidateCatalog } from '@/lib/cache';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const categories = await prisma.category.findMany({
      include: {
        parent: {
          select: { name: true },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Failed to fetch categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      revalidateCatalog();
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, slug, description, parentId, isActive, displayOrder, image, desktopBanner, mobileBanner, seoTitle, seoDescription, seoKeywords } = body;

    const category = await prisma.category.create({
      data: {
        name, slug, description, parentId,
        image: image || null, desktopBanner: desktopBanner || null, mobileBanner: mobileBanner || null,
        seoTitle: seoTitle || null, seoDescription: seoDescription || null, seoKeywords: seoKeywords || null,
        isActive: isActive ?? true,
        displayOrder: displayOrder ?? 0,
      },
    });

    revalidateCatalog();

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error('Failed to create category:', error);
    revalidateCatalog();
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}
