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

    const posts = await prisma.inspirationPost.findMany({
      include: {
        images: {
          orderBy: { order: 'asc' },
        },
        collection: {
          select: { name: true },
        },
        products: {
          include: {
            product: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: { displayOrder: 'desc' },
    });

    return NextResponse.json(posts);
  } catch (error) {
    console.error('Failed to fetch posts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch posts' },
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

    const post = await prisma.inspirationPost.create({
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

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error('Failed to create post:', error);
    revalidateCatalog();
    return NextResponse.json(
      { error: 'Failed to create post' },
      { status: 500 }
    );
  }
}
