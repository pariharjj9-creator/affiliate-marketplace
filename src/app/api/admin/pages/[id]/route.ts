import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidateCatalog } from '@/lib/cache';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const page = await prisma.page.findUnique({
      where: { id },
    });

    if (!page) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error) {
    console.error('Failed to fetch page:', error);
    return NextResponse.json(
      { error: 'Failed to fetch page' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      revalidateCatalog();
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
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
      seoTitle,
      seoDescription,
      seoKeywords,
    } = body;

    const page = await prisma.page.update({
      where: { id },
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
        status,
        seoTitle,
        seoDescription,
        seoKeywords,
      },
    });

    revalidateCatalog();

    return NextResponse.json(page);
  } catch (error) {
    console.error('Failed to update page:', error);
    revalidateCatalog();
    return NextResponse.json(
      { error: 'Failed to update page' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      revalidateCatalog();
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    await prisma.page.delete({
      where: { id },
    });

    revalidateCatalog();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete page:', error);
    revalidateCatalog();
    return NextResponse.json(
      { error: 'Failed to delete page' },
      { status: 500 }
    );
  }
}
