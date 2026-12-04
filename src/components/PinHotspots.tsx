'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import AppImage from '@/components/AppImage';

export interface PinHotspotProduct {
  productId: string;
  name: string;
  slug: string;
  image: string | null;
  price: number | null;
  platformName: string;
  affiliateUrl: string;
}

export interface PinHotspot {
  productId: string;
  x: number; // percent 0-100
  y: number; // percent 0-100
}

interface PinHotspotsProps {
  imageUrl: string;
  imageAlt: string;
  hotspots: PinHotspot[];
  products: PinHotspotProduct[];
}

export default function PinHotspots({ imageUrl, imageAlt, hotspots, products }: PinHotspotsProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  if (!hotspots.length || !products.length) return null;

  const byProduct = new Map(products.map((p) => [p.productId, p]));

  return (
    <div className="relative w-full aspect-[4/5] bg-[#E9DED2]/40 rounded-2xl overflow-hidden">
      <AppImage src={imageUrl} alt={imageAlt} className="absolute inset-0 w-full h-full object-cover"  fill sizes="100vw" />
      {hotspots.map((h) => {
        const p = byProduct.get(h.productId);
        if (!p) return null;
        const isActive = activeId === h.productId;
        return (
          <div key={`${h.productId}-${h.x}-${h.y}`} className="absolute" style={{ left: `${h.x}%`, top: `${h.y}%` }}>
            <button
              onClick={() => {
                trackEvent({ type: 'hotspot_click', productId: h.productId });
                setActiveId(isActive ? null : h.productId);
              }}
              className={`-translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-2 transition-all ${
                isActive ? 'bg-[#E60023] border-white scale-110' : 'bg-white border-[#252525] hover:bg-[#E60023] hover:border-white'
              }`}
              aria-label={`View product: ${p.name}`}
              aria-expanded={isActive}
            >
              <ShoppingBag className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#252525]'}`} />
            </button>
            {isActive && (
              <div className="absolute left-1/2 top-full mt-2 -translate-x-1/2 z-20 w-56 bg-white rounded-xl shadow-xl border border-[#E9DED2] p-3">
                <div className="flex gap-3">
                  <div className="w-12 h-12 flex-shrink-0 bg-[#FAF8F5] rounded-lg overflow-hidden">
                    {p.image ? (
                      <AppImage src={p.image} alt={p.name} className="w-full h-full object-cover"  fill sizes="100vw" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingBag className="w-5 h-5 text-gray-300" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8A6F52]">{p.platformName}</p>
                    <p className="text-xs font-medium text-gray-900 line-clamp-2">{p.name}</p>
                    {p.price != null && <p className="text-sm font-bold text-[#252525] mt-0.5">₹{p.price.toLocaleString('en-IN')}</p>}
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <Link
                    href={`/products/${p.slug}`}
                    className="flex-1 text-center px-2 py-1.5 text-xs font-medium border border-[#252525] rounded-lg text-[#252525] hover:bg-[#252525] hover:text-white transition-colors"
                  >
                    Details
                  </Link>
                  <a
                    href={p.affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium bg-[#E60023] text-white rounded-lg hover:bg-[#ad081b] transition-colors"
                  >
                    Shop <ArrowRight className="w-3 h-3" />
                  </a>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
