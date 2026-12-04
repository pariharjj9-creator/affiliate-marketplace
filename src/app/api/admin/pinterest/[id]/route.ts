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
    const post = await prisma.inspirationPost.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { order: 'asc' },
        },
        collection: true,
        products: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error('Failed to fetch post:', error);
    return NextResponse.json(
      { error: 'Failed to fetch post' },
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
      title,
      slug,
      description,
      sourceUrl,
      collectionId,
      isActive,
      isFeatured,
      isTrending,
      displayOrder,
      pinCategory,
      tags,
      hotspots,
      images,
      productIds,
    } = body;

    // Delete existing images and products
    await prisma.inspirationImage.deleteMany({
      where: { inspirationPostId: id },
    });

    await prisma.inspirationProduct.deleteMany({
      where: { inspirationPostId: id },
    });

    const post = await prisma.inspirationPost.update({
      where: { id },
      data: {
        title,
        slug,
        description,
        sourceUrl,
        collectionId,
        isActive: isActive ?? true,
        isFeatured: isFeatured ?? false,
        isTrending: isTrending ?? false,
        displayOrder: displayOrder ?? 0,
        pinCategory: pinCategory || null,
        tags: Array.isArray(tags) ? tags : undefined,
        hotspots: Array.isArray(hotspots) ? hotspots : undefined,
        images: {
          create: (images || []).map((img: { url: string; altText?: string | null }, index: number) => ({
            url: img.url,
            altText: img.altText,
            order: index,
          })),
        },
        products: {
          create: (productIds || []).map((productId: string) => ({
            productId,
          })),
        },
      },
    });

    revalidateCatalog();

    return NextResponse.json(post);
  } catch (error) {
    console.error('Failed to update post:', error);
    revalidateCatalog();
    return NextResponse.json(
      { error: 'Failed to update post' },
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
    await prisma.inspirationPost.delete({
      where: { id },
    });

    revalidateCatalog();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete post:', error);
    revalidateCatalog();
    return NextResponse.json(
      { error: 'Failed to delete post' },
      { status: 500 }
    );
  }
}
