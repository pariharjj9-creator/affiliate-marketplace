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

    const themes = await prisma.themeSettings.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(themes);
  } catch (error) {
    console.error('Failed to fetch themes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch themes' },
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
    
    // Deactivate all existing themes
    await prisma.themeSettings.updateMany({
      data: { isActive: false },
    });

    // Create or update theme
    const theme = await prisma.themeSettings.create({
      data: {
        ...body,
        isActive: true,
      },
    });

    revalidateCatalog();

    return NextResponse.json(theme, { status: 201 });
  } catch (error) {
    console.error('Failed to save theme:', error);
    revalidateCatalog();
    return NextResponse.json(
      { error: 'Failed to save theme' },
      { status: 500 }
    );
  }
}
