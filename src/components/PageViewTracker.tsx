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

  // Delegated affiliate-click tracking: any <a data-track="affiliate_click">
  // (rendered by TrackedLink) is tracked without a per-link client island.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const a = target?.closest?.('a[data-track="affiliate_click"]');
      if (!a) return;
      trackEvent({
        type: 'affiliate_click',
        productId: a.getAttribute('data-product-id') ?? undefined,
        platform: a.getAttribute('data-platform') ?? undefined,
        pinId: a.getAttribute('data-pin-id') ?? undefined,
        path: window.location.pathname,
      });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
