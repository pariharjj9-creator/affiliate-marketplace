import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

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
      displayOrder,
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
        displayOrder: displayOrder ?? 0,
        images: {
          create: (images || []).map((img: any, index: number) => ({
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

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error('Failed to create post:', error);
    return NextResponse.json(
      { error: 'Failed to create post' },
      { status: 500 }
    );
  }
}
