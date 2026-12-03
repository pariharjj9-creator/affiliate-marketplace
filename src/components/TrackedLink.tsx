'use client';

import type { ReactNode } from 'react';
import { trackEvent } from '@/lib/analytics';

interface TrackedLinkProps {
  href: string;
  productId?: string;
  platform?: string;
  pinId?: string;
  className?: string;
  children: ReactNode;
}

export default function TrackedLink({ href, productId, platform, pinId, className, children }: TrackedLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer sponsored"
      className={className}
      onClick={() =>
        trackEvent({
          type: pinId ? 'affiliate_click' : 'affiliate_click',
          productId,
          platform,
          pinId,
          path: window.location.pathname,
        })
      }
    >
      {children}
    </a>
  );
}
