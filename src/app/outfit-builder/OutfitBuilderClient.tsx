'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Save, Share2, Shirt, ShoppingBag } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import AppImage from '@/components/AppImage';

interface BuilderProduct {
  id: string;
  name: string;
  slug: string;
  affiliateUrl: string;
  currentPrice: number | null;
  originalPrice: number | null;
  platform: { name: string; slug: string } | null;
  image: string | null;
}

interface Pools {
  top: BuilderProduct[];
  bottom: BuilderProduct[];
  shoes: BuilderProduct[];
  accessory: BuilderProduct[];
}

const SLOTS = [
  { key: 'top', label: 'Top', icon: Shirt },
  { key: 'bottom', label: 'Bottom', icon: ShoppingBag },
  { key: 'shoes', label: 'Shoes', icon: ShoppingBag },
  { key: 'accessory', label: 'Accessory', icon: ShoppingBag },
] as const;

export default function OutfitBuilderClient({ pools }: { pools: Pools }) {
  const [selected, setSelected] = useState<Record<string, BuilderProduct | null>>({
    top: null, bottom: null, shoes: null, accessory: null,
  });
  const [saved, setSaved] = useState(false);

  const total = useMemo(
    () => Object.values(selected).reduce((sum, p) => sum + (p?.currentPrice ?? 0), 0),
    [selected]
  );
  const count = Object.values(selected).filter(Boolean).length;

  const pick = (slot: string, product: BuilderProduct) => {
    setSelected((prev) => ({ ...prev, [slot]: prev[slot]?.id === product.id ? null : product }));
    setSaved(false);
  };

  const saveOutfit = () => {
    const outfit = Object.entries(selected)
      .filter(([, p]) => p)
      .map(([slot, p]) => ({ slot, id: p!.id, name: p!.name, slug: p!.slug, price: p!.currentPrice, affiliateUrl: p!.affiliateUrl, image: p!.image }));
    localStorage.setItem('saved-outfit', JSON.stringify({ savedAt: Date.now(), total, items: outfit }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const shareOutfit = async () => {
    const names = Object.values(selected).filter(Boolean).map((p) => p!.name).join(', ');
    const url = `${window.location.origin}/outfit-builder`;
    const data = { title: 'My Outfit', text: names || 'Check out my outfit', url };
    if (navigator.share) {
      try { await navigator.share(data); return; } catch { /* fall through */ }
    }
    try { await navigator.clipboard.writeText(url); } catch { /* ignore */ }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Slots */}
        <div className="lg:col-span-2 space-y-8">
          {SLOTS.map(({ key, label }) => {
            const items = pools[key as keyof Pools] || [];
            if (!items.length) return null;
            const sel = selected[key];
            return (
              <div key={key}>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold font-serif text-[#252525]">{label}</h2>
                  {sel && <span className="text-xs text-green-600 font-medium">Selected</span>}
                </div>
                <div className="flex gap-3 overflow-x-auto pb-3 snap-x [scrollbar-width:none]">
                  {items.map((p) => {
                    const active = sel?.id === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => pick(key, p)}
                        className={`flex-shrink-0 w-36 text-left rounded-xl border-2 overflow-hidden transition-all snap-start ${
                          active ? 'border-[#252525] shadow-md' : 'border-transparent hover:border-[#E9DED2]'
                        }`}
                      >
                        <div className="aspect-square bg-white">
                          {p.image ? (
                            <AppImage src={p.image} alt={p.name} className="w-full h-full object-cover" loading="lazy"  fill sizes="100vw" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-[#E9DED2]/40">
                              <ShoppingBag className="w-8 h-8 text-gray-300" />
                            </div>
                          )}
                        </div>
                        <div className="p-2 bg-white">
                          <p className="text-xs font-medium text-[#252525] line-clamp-2">{p.name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{p.currentPrice != null ? formatPrice(p.currentPrice) : ''}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:sticky lg:top-24 h-fit">
          <div className="bg-white rounded-2xl border border-[#E9DED2]/60 p-6">
            <h2 className="text-xl font-bold font-serif text-[#252525] mb-4">Your Outfit</h2>
            {count === 0 ? (
              <p className="text-sm text-gray-500">Pick at least one item to start building.</p>
            ) : (
              <div className="space-y-3 mb-4">
                {Object.entries(selected).map(([slot, p]) =>
                  p ? (
                    <div key={slot} className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-[#FAF8F5] overflow-hidden flex-shrink-0">
                        {p.image && <AppImage src={p.image} alt={p.name} className="w-full h-full object-cover"  fill sizes="100vw" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-500 capitalize">{slot}</p>
                        <p className="text-sm font-medium text-[#252525] truncate">{p.name}</p>
                      </div>
                      <p className="text-sm font-bold text-[#252525]">{p.currentPrice != null ? formatPrice(p.currentPrice) : '—'}</p>
                    </div>
                  ) : null
                )}
              </div>
            )}
            <div className="border-t border-[#E9DED2]/60 pt-4 mb-4">
              <div className="flex justify-between items-baseline">
                <span className="text-sm text-gray-500">Estimated total</span>
                <span className="text-2xl font-bold text-[#252525]">{total > 0 ? formatPrice(total) : '—'}</span>
              </div>
              <p className="text-[11px] text-gray-500 mt-1">Final prices may differ on each retailer&apos;s site.</p>
            </div>
            <div className="space-y-2">
              {Object.entries(selected).map(([slot, p]) =>
                p ? (
                  <a
                    key={slot}
                    href={p.affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-[#252525] text-white rounded-xl text-sm font-medium hover:bg-[#1C1C1C] transition-colors"
                  >
                    Shop {slot} <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                ) : null
              )}
              <div className="flex gap-2 pt-1">
                <button
                  onClick={saveOutfit}
                  disabled={count === 0}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 border border-[#E9DED2] rounded-xl text-sm font-medium text-[#252525] hover:border-[#252525] disabled:opacity-50 transition-colors"
                >
                  <Save className="w-4 h-4" /> {saved ? 'Saved!' : 'Save'}
                </button>
                <button
                  onClick={shareOutfit}
                  disabled={count === 0}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 border border-[#E9DED2] rounded-xl text-sm font-medium text-[#252525] hover:border-[#252525] disabled:opacity-50 transition-colors"
                >
                  <Share2 className="w-4 h-4" /> Share
                </button>
              </div>
              <Link
                href="/pinterest"
                className="block text-center text-xs text-[#E60023] font-medium hover:underline pt-1"
              >
                Find outfit inspiration →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
