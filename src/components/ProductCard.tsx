import Link from 'next/link';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import WishlistIconButton from './WishlistIconButton';
import QuickViewButton from './QuickViewButton';
import TrackedLink from './TrackedLink';
import type { WishlistEntry } from '@/lib/wishlist';
import { isDemoProduct, formatPrice, calcDiscount } from '@/lib/utils';
import AppImage from '@/components/AppImage';

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  affiliateUrl: string;
  originalPrice?: unknown;
  currentPrice?: unknown;
  discount?: number | null;
  isFeatured?: boolean;
  isTrending?: boolean;
  isBestDeal?: boolean;
  isNewArrival?: boolean;
  shortDescription?: string | null;
  platform?: { name: string; slug: string } | null;
  images?: { url: string; altText?: string | null }[];
}

interface ProductCardProps {
  product: ProductCardData;
  showPlatform?: boolean;
}

export default function ProductCard({ product, showPlatform = true }: ProductCardProps) {
  const image = product.images?.[0]?.url;
  const discount = product.discount ?? calcDiscount(product.originalPrice, product.currentPrice);
  const demo = isDemoProduct(product.affiliateUrl);

  const badges: { label: string; cls: string }[] = [];
  if (product.isFeatured) badges.push({ label: 'Featured', cls: 'bg-[#C5A88D] text-white' });
  if (product.isTrending) badges.push({ label: 'Trending', cls: 'bg-[#252525] text-white' });
  if (product.isBestDeal) badges.push({ label: 'Best Deal', cls: 'bg-red-600 text-white' });
  if (product.isNewArrival) badges.push({ label: 'New', cls: 'bg-[#E9DED2] text-[#252525]' });

  return (
    <div className="group bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col h-full">
      {/* Image */}
      <div className="relative aspect-square bg-gray-100 overflow-hidden">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          {image ? (
            <AppImage
              src={image}
              alt={product.images?.[0]?.altText || product.name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
             fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-100">
              <ShoppingBag className="w-12 h-12 text-gray-300" />
            </div>
          )}
        </Link>

        {/* Top badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {showPlatform && product.platform && (
            <span className="px-2 py-0.5 bg-white/95 backdrop-blur text-[10px] font-semibold uppercase tracking-wide text-[#252525] rounded-full shadow-sm">
              {product.platform.name}
            </span>
          )}
          {badges.slice(0, 2).map((b) => (
            <span key={b.label} className={`px-2 py-0.5 text-[10px] font-semibold rounded-full shadow-sm ${b.cls}`}>
              {b.label}
            </span>
          ))}
          {demo && (
            <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-semibold rounded-full shadow-sm">
              Demo
            </span>
          )}
        </div>

        {/* Wishlist + discount */}
        <div className="absolute top-2 right-2 flex flex-col items-end gap-1">
          <WishlistIconButton
            product={{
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
            } satisfies WishlistEntry}
          />
          {discount ? (
            <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold rounded-full shadow-sm">
              {discount}% OFF
            </span>
          ) : null}
        </div>

        <QuickViewButton
          product={{
            id: product.id,
            name: product.name,
            slug: product.slug,
            affiliateUrl: product.affiliateUrl,
            currentPrice: product.currentPrice != null ? Number(product.currentPrice) : null,
            originalPrice: product.originalPrice != null ? Number(product.originalPrice) : null,
            discount: product.discount ?? null,
            isFeatured: product.isFeatured,
            isTrending: product.isTrending,
            isBestDeal: product.isBestDeal,
            isNewArrival: product.isNewArrival,
            shortDescription: product.shortDescription ?? null,
            platform: product.platform
              ? { name: product.platform.name, slug: product.platform.slug }
              : null,
            images: product.images?.map((img) => ({ url: img.url, altText: img.altText ?? null })),
          }}
        />
      </div>

      {/* Body */}
      <div className="p-3 sm:p-4 flex flex-col flex-1">
        {showPlatform && product.platform && (
          <p className="text-[11px] font-medium text-[#C5A88D] uppercase tracking-wide mb-1 truncate">
            {product.platform.name}
          </p>
        )}
        <Link href={`/products/${product.slug}`} className="block">
          <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2 mb-2 group-hover:text-[#252525] transition-colors min-h-[2.5rem]">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-baseline gap-2 mb-3">
          {product.currentPrice != null && (
            <p className="font-bold text-[#252525] text-base">{formatPrice(product.currentPrice)}</p>
          )}
          {product.originalPrice != null && Number(product.originalPrice) > Number(product.currentPrice ?? 0) && (
            <p className="text-xs text-gray-400 line-through">{formatPrice(product.originalPrice)}</p>
          )}
        </div>

        <div className="mt-auto flex gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="flex-1 text-center px-3 py-2 text-xs font-medium border border-[#252525] text-[#252525] rounded-lg hover:bg-[#252525] hover:text-white transition-colors"
          >
            View Details
          </Link>
          {demo ? (
            <span
              title="Demo product — affiliate link disabled until configured"
              className="flex-1 px-3 py-2 text-xs font-medium bg-gray-100 text-gray-400 rounded-lg cursor-not-allowed text-center"
            >
              Demo
            </span>
          ) : (
            <TrackedLink
              href={product.affiliateUrl}
              productId={product.id}
              platform={product.platform?.slug}
              className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium bg-[#252525] text-white rounded-lg hover:bg-[#1C1C1C] transition-colors"
            >
              Shop Now <ArrowRight className="w-3 h-3" />
            </TrackedLink>
          )}
        </div>
      </div>
    </div>
  );
}
