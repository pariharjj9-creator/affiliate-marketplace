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
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        platform: true,
        images: {
          orderBy: { order: 'asc' },
        },
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error('Failed to fetch product:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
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

    // Delete existing images and categories
    await prisma.productImage.deleteMany({
      where: { productId: id },
    });

    await prisma.productCategory.deleteMany({
      where: { productId: id },
    });

    const product = await prisma.product.update({
      where: { id },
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

    return NextResponse.json(product);
  } catch (error) {
    console.error('Failed to update product:', error);
    revalidateCatalog();
    return NextResponse.json(
      { error: 'Failed to update product' },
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
    await prisma.product.delete({
      where: { id },
    });

    revalidateCatalog();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete product:', error);
    revalidateCatalog();
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}
