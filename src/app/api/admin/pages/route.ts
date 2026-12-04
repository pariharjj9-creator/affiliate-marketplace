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

    const pages = await prisma.page.findMany({
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json(pages);
  } catch (error) {
    console.error('Failed to fetch pages:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pages' },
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
    const {
      name,
      slug,
      title,
      description,
      content,
      desktopBanner,
      mobileBanner,
      layoutConfig,
      sections,
      status,
      isCustom,
      seoTitle,
      seoDescription,
      seoKeywords,
      templateId,
      platformId,
      categoryId,
      collectionId,
    } = body;

    const page = await prisma.page.create({
      data: {
        name,
        slug,
        title,
        description,
        content,
        desktopBanner,
        mobileBanner,
        layoutConfig,
        sections,
        status: status || 'DRAFT',
        isCustom: isCustom || false,
        seoTitle,
        seoDescription,
        seoKeywords,
        templateId,
        platformId,
        categoryId,
        collectionId,
      },
    });

    revalidateCatalog();

    return NextResponse.json(page, { status: 201 });
  } catch (error) {
    console.error('Failed to create page:', error);
    revalidateCatalog();
    return NextResponse.json(
      { error: 'Failed to create page' },
      { status: 500 }
    );
  }
}
