import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const originalProduct = await prisma.product.findUnique({
      where: { id },
      include: {
        images: true,
        categories: true,
      },
    });

    if (!originalProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const duplicate = await prisma.product.create({
      data: {
        name: `${originalProduct.name} (Copy)`,
        slug: `${originalProduct.slug}-copy-${Date.now()}`,
        sku: originalProduct.sku ? `${originalProduct.sku}-copy` : null,
        platformId: originalProduct.platformId,
        affiliateUrl: originalProduct.affiliateUrl,
        originalUrl: originalProduct.originalUrl,
        originalPrice: originalProduct.originalPrice,
        currentPrice: originalProduct.currentPrice,
        currency: originalProduct.currency,
        discount: originalProduct.discount,
        shortDescription: originalProduct.shortDescription,
        fullDescription: originalProduct.fullDescription,
        highlights: originalProduct.highlights as any,
        specifications: originalProduct.specifications as any,
        availableSizes: originalProduct.availableSizes as any,
        availableColors: originalProduct.availableColors as any,
        isFeatured: false,
        isTrending: false,
        isBestDeal: false,
        isNewArrival: false,
        displayPriority: 0,
        status: 'DRAFT',
        customCtaText: originalProduct.customCtaText,
        seoTitle: originalProduct.seoTitle,
        seoDescription: originalProduct.seoDescription,
        seoKeywords: originalProduct.seoKeywords,
        ogImage: originalProduct.ogImage,
        images: {
          create: originalProduct.images.map((img) => ({
            url: img.url,
            altText: img.altText,
            isMain: img.isMain,
            order: img.order,
          })),
        },
        categories: {
          create: originalProduct.categories.map((cat) => ({
            categoryId: cat.categoryId,
            isPrimary: cat.isPrimary,
          })),
        },
      },
    });

    return NextResponse.json(duplicate, { status: 201 });
  } catch (error) {
    console.error('Failed to duplicate product:', error);
    return NextResponse.json(
      { error: 'Failed to duplicate product' },
      { status: 500 }
    );
  }
}
