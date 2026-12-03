import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const ALLOWED_TYPES = new Set([
  'page_view',
  'product_view',
  'affiliate_click',
  'pin_view',
  'pin_save',
  'pin_share',
  'hotspot_click',
  'search',
]);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const type = typeof body.type === 'string' ? body.type.slice(0, 40) : '';
    if (!ALLOWED_TYPES.has(type)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.slice(0, max) : null);

    await prisma.analyticsEvent.create({
      data: {
        type,
        path: str(body.path, 500),
        productId: str(body.productId, 64),
        pinId: str(body.pinId, 64),
        platform: str(body.platform, 64),
        query: str(body.query, 200),
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    // Never break UX for analytics failures
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
