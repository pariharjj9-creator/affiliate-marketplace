import type { ReactNode } from 'react';

interface TrackedLinkProps {
  href: string;
  productId?: string;
  platform?: string;
  pinId?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Server-renderable affiliate link. Click tracking is handled by a single
 * delegated listener in PageViewTracker via data-track attributes, so this
 * component no longer needs to be a client island.
 */
export default function TrackedLink({ href, productId, platform, pinId, className, children }: TrackedLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer sponsored"
      data-track="affiliate_click"
      data-product-id={productId}
      data-platform={platform}
      data-pin-id={pinId}
      className={className}
    >
      {children}
    </a>
  );
}
