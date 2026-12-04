'use client';

import WishlistIconButton from './WishlistIconButton';
import QuickViewButton from './QuickViewButton';
import { calcDiscount } from '@/lib/utils';
import type { WishlistEntry } from '@/lib/wishlist';
import type { ProductCardData } from './ProductCard';

/**
 * Single client island per product card: wishlist heart, discount badge
 * and the quick-view button + modal. Replaces three separate islands
 * (wishlist, quick view, tracked link) to cut hydration cost.
 */
export default function CardActions({ product }: { product: ProductCardData }) {
  const image = product.images?.[0]?.url;
  const discount = product.discount ?? calcDiscount(product.originalPrice, product.currentPrice);

  const wishlistEntry: WishlistEntry = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    currentPrice: product.currentPrice != null ? Number(product.currentPrice) : null,
    originalPrice: product.originalPrice != null ? Number(product.originalPrice) : null,
    platformName: product.platform?.name,
    platformSlug: product.platform?.slug,
    image: image || null,
    affiliateUrl: product.affiliateUrl,
    isFeatured: product.isFeatured,
    isTrending: product.isTrending,
    isBestDeal: product.isBestDeal,
    isNewArrival: product.isNewArrival,
  };

  return (
    <>
      <div className="absolute top-2 right-2 flex flex-col items-end gap-1">
        <WishlistIconButton product={wishlistEntry} />
        {discount ? (
          <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold rounded-full shadow-sm">
            {discount}% OFF
          </span>
        ) : null}
      </div>
      <QuickViewButton product={product} />
    </>
  );
}
