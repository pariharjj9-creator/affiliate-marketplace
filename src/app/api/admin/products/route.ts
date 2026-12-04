import { NextRequest, NextResponse } from 'next/server';
import { ProductStatus, type Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidateCatalog } from '@/lib/cache';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const platform = searchParams.get('platform');
    const category = searchParams.get('category');

    const where: Prisma.ProductWhereInput = {};
    if (status && status !== 'all') {
      where.status = status as ProductStatus;
    }
    if (platform) {
      where.platformId = platform;
    }
    if (category) {
      where.categories = {
        some: {
          categoryId: category,
        },
      };
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        platform: {
          select: { name: true },
        },
        images: {
          orderBy: { order: 'asc' },
        },
        categories: {
          include: {
            category: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: { displayPriority: 'desc' },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error('Failed to fetch products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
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
      sku,
      platformId,
      affiliateUrl,
      originalUrl,
      originalPrice,
      currentPrice,
      currency,
      discount,
      shortDescription,
      fullDescription,
      highlights,
      specifications,
      availableSizes,
      availableColors,
      isFeatured,
      isTrending,
      isBestDeal,
      isNewArrival,
      displayPriority,
      status,
      customCtaText,
      seoTitle,
      seoDescription,
      seoKeywords,
      ogImage,
      images,
      categoryIds,
    } = body;

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        sku,
        platformId,
        affiliateUrl,
        originalUrl,
        originalPrice: originalPrice ? Number(originalPrice) : null,
        currentPrice: currentPrice ? Number(currentPrice) : null,
        currency: currency || 'INR',
        discount: discount ? Number(discount) : null,
        shortDescription,
        fullDescription,
        highlights: highlights || [],
        specifications,
        availableSizes: availableSizes || [],
        availableColors: availableColors || [],
        isFeatured: isFeatured || false,
        isTrending: isTrending || false,
        isBestDeal: isBestDeal || false,
        isNewArrival: isNewArrival || false,
        displayPriority: displayPriority || 0,
        status: status || 'DRAFT',
        customCtaText,
        seoTitle,
        seoDescription,
        seoKeywords,
        ogImage,
        images: {
          create: (images || []).map((img: { url: string; altText?: string | null }, index: number) => ({
            url: img.url,
            altText: img.altText,
            isMain: index === 0,
            order: index,
          })),
        },
        categories: {
          create: (categoryIds || []).map((categoryId: string, index: number) => ({
            categoryId,
            isPrimary: index === 0,
          })),
        },
      },
    });

    revalidateCatalog();

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('Failed to create product:', error);
    revalidateCatalog();
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}
