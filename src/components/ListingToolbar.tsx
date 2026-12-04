'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import { SlidersHorizontal, X, ArrowUpDown } from 'lucide-react';
import { SORT_OPTIONS, ListingParams } from '@/lib/productQuery';

export interface FilterOption {
  slug: string;
  name: string;
}

interface ListingToolbarProps {
  resultCount: number;
  basePath: string;
  platforms?: FilterOption[];
  categories?: FilterOption[];
  currentParams: ListingParams;
}

const FLAG_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'trending', label: 'Trending' },
  { value: 'deal', label: 'Best Deals' },
  { value: 'new', label: 'New Arrivals' },
];

export default function ListingToolbar({
  resultCount,
  basePath,
  platforms,
  categories,
  currentParams,
}: ListingToolbarProps) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [platform, setPlatform] = useState(currentParams.platform || '');
  const [category, setCategory] = useState(currentParams.category || '');
  const [minPrice, setMinPrice] = useState(currentParams.minPrice || '');
  const [maxPrice, setMaxPrice] = useState(currentParams.maxPrice || '');
  const [flags, setFlags] = useState<Set<string>>(
    new Set((currentParams.flags || '').split(',').filter(Boolean))
  );
  const sort = currentParams.sort || 'featured';

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const activeCount = useMemo(() => {
    let n = 0;
    if (platform) n++;
    if (category) n++;
    if (minPrice || maxPrice) n++;
    n += flags.size;
    return n;
  }, [platform, category, minPrice, maxPrice, flags]);

  const buildUrl = (overrides: Record<string, string | undefined> = {}) => {
    const params = new URLSearchParams();
    const merged = { ...currentParams, ...overrides };
    for (const [k, v] of Object.entries(merged)) {
      if (v) params.set(k, v);
    }
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const applySort = (value: string) => {
    router.push(buildUrl({ sort: value === 'featured' ? undefined : value }));
  };

  const toggleFlag = (f: string) => {
    setFlags((prev) => {
      const next = new Set(prev);
      if (next.has(f)) next.delete(f);
      else next.add(f);
      return next;
    });
  };

  const applyFilters = () => {
    const flagStr = Array.from(flags).join(',');
    router.push(
      buildUrl({
        platform: platform || undefined,
        category: category || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        flags: flagStr || undefined,
        sort: sort === 'featured' ? undefined : sort,
      })
    );
    setDrawerOpen(false);
  };

  const clearAll = () => {
    setPlatform('');
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setFlags(new Set());
    router.push(basePath);
    setDrawerOpen(false);
  };

  const drawer = drawerOpen && mounted
    ? createPortal(
        <>
          <div
            className="fixed inset-0 bg-black/50 z-[70]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="fixed top-0 left-0 h-full w-[85vw] max-w-sm bg-white z-[80] shadow-2xl flex flex-col animate-[slideIn_0.25s_ease-out]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-[#252525] font-serif">
                Filters {activeCount > 0 && <span className="ml-1 text-sm font-sans font-semibold text-[#8A6F52]">({activeCount})</span>}
              </h2>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="p-2 rounded-full hover:bg-gray-100 text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {platforms && platforms.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Platform</h3>
                  <div className="space-y-2">
                    {platforms.map((p) => (
                      <label key={p.slug} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                        <input
                          type="radio"
                          name="platform"
                          checked={platform === p.slug}
                          onChange={() => setPlatform(platform === p.slug ? '' : p.slug)}
                          className="accent-[#252525]"
                        />
                        {p.name}
                      </label>
                    ))}
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                      <input
                        type="radio"
                        name="platform"
                        checked={!platform}
                        onChange={() => setPlatform('')}
                        className="accent-[#252525]"
                      />
                      All Platforms
                    </label>
                  </div>
                </div>
              )}

              {categories && categories.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Category</h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                      <input
                        type="radio"
                        name="category"
                        checked={!category}
                        onChange={() => setCategory('')}
                        className="accent-[#252525]"
                      />
                      All Categories
                    </label>
                    {categories.map((c) => (
                      <label key={c.slug} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                        <input
                          type="radio"
                          name="category"
                          checked={category === c.slug}
                          onChange={() => setCategory(category === c.slug ? '' : c.slug)}
                          className="accent-[#252525]"
                        />
                        {c.name}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Price Range (₹)</h3>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#252525]"
                  />
                  <span className="text-gray-400">–</span>
                  <input
                    type="number"
                    min="0"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#252525]"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Product Type</h3>
                <div className="space-y-2">
                  {FLAG_OPTIONS.map((f) => (
                    <label key={f.value} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={flags.has(f.value)}
                        onChange={() => toggleFlag(f.value)}
                        className="accent-[#252525] w-4 h-4"
                      />
                      {f.label}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-gray-100 flex gap-3">
              <button
                onClick={clearAll}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Clear All
              </button>
              <button
                onClick={applyFilters}
                className="flex-1 px-4 py-2.5 text-sm font-medium bg-[#252525] text-white rounded-lg hover:bg-[#1C1C1C] transition-colors"
              >
                Apply Filters
              </button>
            </div>
          </aside>
        </>,
        document.body
      )
    : null;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <p className="text-sm text-gray-600">
          <span className="font-semibold text-gray-900">{resultCount}</span> product{resultCount === 1 ? '' : 's'} found
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-gray-300 bg-white rounded-lg hover:border-[#252525] hover:text-[#252525] transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 bg-[#252525] text-white text-xs rounded-full">{activeCount}</span>
            )}
          </button>
          <div className="relative">
            <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <select
              value={sort}
              onChange={(e) => applySort(e.target.value)}
              aria-label="Sort products"
              className="pl-9 pr-8 py-2 text-sm border border-gray-300 bg-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#252525] appearance-none cursor-pointer"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      {drawer}
    </>
  );
}
