'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { trackEvent } from '@/lib/analytics';

export default function PageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const qs = searchParams?.toString();
    trackEvent({ type: 'page_view', path: qs ? `${pathname}?${qs}` : pathname ?? '/' });
  }, [pathname, searchParams]);

  return null;
}
