'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X, ArrowRight, Eye, Share2, Check } from 'lucide-react';
import WishlistIconButton from './WishlistIconButton';
import { isDemoProduct, formatPrice, calcDiscount } from '@/lib/utils';
import type { WishlistEntry } from '@/lib/wishlist';
import type { ProductCardData } from './ProductCard';
import AppImage from '@/components/AppImage';

interface QuickViewButtonProps {
  product: ProductCardData;
}

export default function QuickViewButton({ product }: QuickViewButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const image = product.images?.[0]?.url;
  const discount = product.discount ?? calcDiscount(product.originalPrice, product.currentPrice);
  const demo = isDemoProduct(product.affiliateUrl);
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

  const share = async () => {
    const url = `${window.location.origin}/products/${product.slug}`;
    const data = { title: product.name, url };
    if (navigator.share) {
      try { await navigator.share(data); return; } catch { /* fall through */ }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  };

  const pinterestShare = () => {
    const params = new URLSearchParams({
      url: `${window.location.origin}/products/${product.slug}`,
      description: product.name,
    });
    if (image) params.set('media', image);
    window.open(`https://www.pinterest.com/pin/create/button/?${params.toString()}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="absolute bottom-2 right-2 z-10 w-9 h-9 rounded-full bg-white/95 backdrop-blur shadow-md flex items-center justify-center text-[#252525] hover:bg-[#252525] hover:text-white transition-colors"
        aria-label={`Quick view ${product.name}`}
      >
        <Eye className="w-4 h-4" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view: ${product.name}`}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E9DED2]/60 sticky top-0 bg-white rounded-t-2xl z-10">
              <p className="text-sm font-semibold text-[#252525]">Quick View</p>
              <button
                onClick={() => setOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-500"
                aria-label="Close quick view"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-5">
              <div className="aspect-square bg-[#FAF8F5] rounded-xl overflow-hidden">
                {image ? (
                  <AppImage src={image} alt={product.name} className="w-full h-full object-cover"  fill sizes="100vw" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Eye className="w-16 h-16 text-gray-300" />
                  </div>
                )}
              </div>

              <div className="flex flex-col">
                {product.platform && (
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#8A6F52] mb-1">
                    {product.platform.name}
                  </p>
                )}
                <h3 className="text-xl font-bold font-serif text-[#252525] leading-snug">
                  {product.name}
                </h3>

                <div className="flex items-baseline gap-2 mt-3">
                  {product.currentPrice != null && (
                    <p className="text-2xl font-bold text-[#252525]">{formatPrice(product.currentPrice)}</p>
                  )}
                  {product.originalPrice != null && Number(product.originalPrice) > Number(product.currentPrice ?? 0) && (
                    <p className="text-sm text-gray-500 line-through">{formatPrice(product.originalPrice)}</p>
                  )}
                  {discount ? (
                    <span className="px-2 py-0.5 bg-red-600 text-white text-xs font-bold rounded-full">{discount}% OFF</span>
                  ) : null}
                </div>

                {product.shortDescription && (
                  <p className="text-sm text-gray-600 mt-3 line-clamp-4">{product.shortDescription}</p>
                )}

                <div className="mt-auto pt-5 space-y-2">
                  <Link
                    href={`/products/${product.slug}`}
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-[#252525] text-white rounded-xl font-medium hover:bg-[#1C1C1C] transition-colors"
                  >
                    View Full Details <ArrowRight className="w-4 h-4" />
                  </Link>
                  {demo ? (
                    <div className="w-full text-center px-4 py-3 bg-gray-100 text-gray-500 rounded-xl font-medium cursor-not-allowed">
                      Demo Product
                    </div>
                  ) : (
                    <a
                      href={product.affiliateUrl}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-[#C5A88D] text-[#252525] rounded-xl font-medium hover:bg-[#A98B6D] hover:text-white transition-colors"
                    >
                      Shop Now <ArrowRight className="w-4 h-4" />
                    </a>
                  )}
                  <div className="flex gap-2">
                    <WishlistIconButton product={wishlistEntry} />
                    <button
                      onClick={share}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      {copied ? <Check className="w-4 h-4 text-green-600" /> : <Share2 className="w-4 h-4" />}
                      {copied ? 'Copied' : 'Share'}
                    </button>
                    <button
                      onClick={pinterestShare}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 bg-[#E60023] text-white rounded-xl text-sm font-medium hover:bg-[#ad081b] transition-colors"
                      aria-label="Share to Pinterest"
                    >
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                        <path d="M12 2C6.48 2 2 6.48 2 12c0 4.08 2.45 7.6 5.96 9.14-.08-.78-.16-1.98.03-2.83.17-.73 1.12-4.65 1.12-4.65s-.29-.58-.29-1.43c0-1.34.78-2.34 1.75-2.34.82 0 1.22.62 1.22 1.36 0 .83-.53 2.07-.8 3.22-.23.97.48 1.76 1.43 1.76 1.72 0 3.04-1.81 3.04-4.43 0-2.32-1.67-3.94-4.05-3.94-2.76 0-4.38 2.07-4.38 4.21 0 .83.32 1.73.72 2.22.08.1.09.18.07.28-.08.32-.25 1.03-.29 1.17-.05.2-.16.24-.37.15-1.38-.64-2.24-2.66-2.24-4.28 0-3.49 2.54-6.7 7.32-6.7 3.84 0 6.83 2.74 6.83 6.4 0 3.82-2.41 6.89-5.75 6.89-1.12 0-2.18-.58-2.54-1.27l-.69 2.63c-.25.96-.92 2.17-1.37 2.91.96.3 1.98.46 3.04.46 5.52 0 10-4.48 10-10S17.52 2 12 2z" />
                      </svg>
                      Pinterest
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
