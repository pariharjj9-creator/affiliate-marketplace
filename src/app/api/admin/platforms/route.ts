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

    const platforms = await prisma.platform.findMany({
      orderBy: { displayOrder: 'asc' },
    });

    return NextResponse.json(platforms);
  } catch (error) {
    console.error('Failed to fetch platforms:', error);
    return NextResponse.json(
      { error: 'Failed to fetch platforms' },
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
    const { name, slug, description, logo, affiliateUrl, isActive, displayOrder } =
      body;

    const platform = await prisma.platform.create({
      data: {
        name,
        slug,
        description,
        logo,
        affiliateUrl,
        isActive: isActive ?? true,
        displayOrder: displayOrder ?? 0,
      },
    });

    revalidateCatalog();

    return NextResponse.json(platform, { status: 201 });
  } catch (error) {
    console.error('Failed to create platform:', error);
    revalidateCatalog();
    return NextResponse.json(
      { error: 'Failed to create platform' },
      { status: 500 }
    );
  }
}
