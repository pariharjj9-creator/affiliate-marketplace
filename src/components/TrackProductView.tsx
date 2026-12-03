'use client';

import { useEffect } from 'react';
import { addRecentlyViewed } from '@/lib/recentlyViewed';
import { trackEvent } from '@/lib/analytics';
import type { WishlistEntry } from '@/lib/wishlist';

export default function TrackProductView({ product }: { product: WishlistEntry }) {
  useEffect(() => {
    addRecentlyViewed(product);
    trackEvent({ type: 'product_view', productId: product.id, platform: product.platformSlug });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);
  return null;
}
