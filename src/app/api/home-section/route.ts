import { NextRequest, NextResponse } from 'next/server';
import { getHomeSectionData, isHomeSectionKey } from '@/lib/homeData';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get('key') || '';
  if (!isHomeSectionKey(key)) {
    return NextResponse.json({ error: 'Unknown section' }, { status: 404 });
  }
  const data = await getHomeSectionData(key);
  return NextResponse.json(
    { data },
    { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } }
  );
}
