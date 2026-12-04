'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, X, Loader2, Clock, ArrowRight } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { trackEvent } from '@/lib/analytics';
import AppImage from '@/components/AppImage';

interface SuggestionProduct {
  id: string;
  name: string;
  slug: string;
  currentPrice: number | null;
  platform: { name: string; slug: string };
  image: string | null;
}

interface SuggestionCategory {
  name: string;
  slug: string;
  parentId: string | null;
}

interface SuggestionPlatform {
  name: string;
  slug: string;
}

interface SuggestionPin {
  id: string;
  title: string;
  slug: string;
  pinCategory: string | null;
  image: string | null;
}

interface Suggestions {
  products: SuggestionProduct[];
  categories: SuggestionCategory[];
  platforms: SuggestionPlatform[];
  pins?: SuggestionPin[];
}

const RECENT_KEY = 'recentSearches';

function getRecent(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
  } catch {
    return [];
  }
}

export function addRecentSearch(term: string) {
  const recent = getRecent().filter((t) => t.toLowerCase() !== term.toLowerCase());
  recent.unshift(term);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent.slice(0, 8)));
}

interface SearchBarProps {
  autoFocus?: boolean;
  large?: boolean;
  onNavigate?: () => void;
}

export default function SearchBar({ autoFocus = false, large = false, onNavigate }: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestions | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecent(getRecent());
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim() || query.trim().length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSuggestions(null);
       
      setLoading(false);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        if (res.ok) setSuggestions(await res.json());
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const flatItems: { type: string; href: string; label: string }[] = [];
  if (suggestions) {
    suggestions.products.forEach((p) =>
      flatItems.push({ type: 'product', href: `/products/${p.slug}`, label: p.name })
    );
    suggestions.categories.forEach((c) =>
      flatItems.push({ type: 'category', href: `/categories/${c.slug}`, label: c.name })
    );
    suggestions.platforms.forEach((p) =>
      flatItems.push({ type: 'platform', href: `/${p.slug}`, label: p.name })
    );
    suggestions.pins?.forEach((p) =>
      flatItems.push({ type: 'pin', href: `/pinterest/${p.slug}`, label: p.title })
    );
  }

  const goToSearch = (term?: string) => {
    const q = (term ?? query).trim();
    if (!q) return;
    addRecentSearch(q);
    trackEvent({ type: 'search', query: q });
    setOpen(false);
    onNavigate?.();
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, flatItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && flatItems[activeIndex]) {
        const item = flatItems[activeIndex];
        addRecentSearch(query.trim());
        setOpen(false);
        onNavigate?.();
        router.push(item.href);
      } else {
        goToSearch();
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const hasResults =
    suggestions &&
    (suggestions.products.length > 0 ||
      suggestions.categories.length > 0 ||
      suggestions.platforms.length > 0 ||
      (suggestions.pins?.length ?? 0) > 0);

  return (
    <div ref={wrapRef} className="relative w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
        <input
          type="text"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search products, categories, platforms..."
          className={`w-full pl-9 pr-16 ${large ? 'py-3.5 text-base' : 'py-2.5 text-sm'} bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#252525] focus:border-transparent focus:bg-white transition`}
          role="combobox"
          aria-expanded={open}
          aria-controls="searchbar-suggestions"
          aria-label="Search products"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {loading && <Loader2 className="w-4 h-4 text-gray-500 animate-spin" />}
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setSuggestions(null);
                setOpen(false);
              }}
              aria-label="Clear search"
              className="p-1 text-gray-500 hover:text-gray-600 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Suggestions dropdown */}
      {open && (query.trim().length >= 2 || recent.length > 0) && (
        <div id="searchbar-suggestions" role="listbox" className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 z-[60] overflow-hidden max-h-[70vh] overflow-y-auto">
          {!query.trim() && recent.length > 0 && (
            <div className="p-3">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-2 mb-2 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Recent searches
              </p>
              {recent.map((term) => (
                <button
                  key={term}
                  onClick={() => goToSearch(term)}
                  className="w-full text-left px-2 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg flex items-center justify-between"
                >
                  <span className="truncate">{term}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-300" />
                </button>
              ))}
            </div>
          )}

          {query.trim().length >= 2 && (
            <>
              {hasResults ? (
                <div className="p-2">
                  {suggestions!.products.length > 0 && (
                    <div className="mb-1">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-2 py-1">Products</p>
                      {suggestions!.products.map((p) => {
                        const idx = flatItems.findIndex((f) => f.href === `/products/${p.slug}` && f.type === 'product');
                        return (
                          <Link
                            key={p.id}
                            href={`/products/${p.slug}`}
                            onClick={() => {
                              addRecentSearch(query.trim());
                              setOpen(false);
                              onNavigate?.();
                            }}
                            className={`flex items-center gap-3 px-2 py-2 rounded-lg ${activeIndex === idx ? 'bg-[#252525]/5' : 'hover:bg-gray-50'}`}
                          >
                            <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                              {p.image ? (
                                <AppImage src={p.image} alt={p.name} className="w-full h-full object-cover"  fill sizes="100vw" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Search className="w-4 h-4 text-gray-300" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                              <p className="text-xs text-gray-500">{p.platform.name}</p>
                            </div>
                            {p.currentPrice != null && (
                              <p className="text-sm font-semibold text-[#252525] flex-shrink-0">{formatPrice(p.currentPrice)}</p>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                  {suggestions!.categories.length > 0 && (
                    <div className="mb-1">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-2 py-1">Categories</p>
                      {suggestions!.categories.map((c) => {
                        const idx = flatItems.findIndex((f) => f.href === `/categories/${c.slug}`);
                        return (
                          <Link
                            key={c.slug}
                            href={`/categories/${c.slug}`}
                            onClick={() => {
                              addRecentSearch(query.trim());
                              setOpen(false);
                              onNavigate?.();
                            }}
                            className={`block px-2 py-2 text-sm text-gray-700 rounded-lg ${activeIndex === idx ? 'bg-[#252525]/5' : 'hover:bg-gray-50'}`}
                          >
                            {c.name}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                  {suggestions!.pins && suggestions!.pins.length > 0 && (
                    <div className="mb-1">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-2 py-1">Inspiration</p>
                      {suggestions!.pins.map((p) => {
                        const idx = flatItems.findIndex((f) => f.href === `/pinterest/${p.slug}`);
                        return (
                          <Link
                            key={p.id}
                            href={`/pinterest/${p.slug}`}
                            onClick={() => {
                              addRecentSearch(query.trim());
                              setOpen(false);
                              onNavigate?.();
                            }}
                            className={`flex items-center gap-3 px-2 py-2 rounded-lg ${activeIndex === idx ? 'bg-[#252525]/5' : 'hover:bg-gray-50'}`}
                          >
                            <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                              {p.image ? (
                                <AppImage src={p.image} alt={p.title} className="w-full h-full object-cover"  fill sizes="100vw" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Search className="w-4 h-4 text-gray-300" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">{p.title}</p>
                              <p className="text-xs text-[#E60023]">{p.pinCategory || 'Inspiration'}</p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                  {suggestions!.platforms.length > 0 && (
                    <div className="mb-1">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-2 py-1">Platforms</p>
                      {suggestions!.platforms.map((p) => {
                        const idx = flatItems.findIndex((f) => f.href === `/${p.slug}` && f.type === 'platform');
                        return (
                          <Link
                            key={p.slug}
                            href={`/${p.slug}`}
                            onClick={() => {
                              addRecentSearch(query.trim());
                              setOpen(false);
                              onNavigate?.();
                            }}
                            className={`block px-2 py-2 text-sm text-gray-700 rounded-lg ${activeIndex === idx ? 'bg-[#252525]/5' : 'hover:bg-gray-50'}`}
                          >
                            {p.name}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                  <button
                    onClick={() => goToSearch()}
                    className="w-full text-left px-3 py-2.5 mt-1 text-sm font-medium text-[#252525] bg-[#252525]/5 hover:bg-[#252525]/10 rounded-lg flex items-center justify-between"
                  >
                    See all results for &quot;{query.trim()}&quot;
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : !loading ? (
                <div className="p-6 text-center">
                  <p className="text-sm text-gray-500">No matches for &quot;{query.trim()}&quot;</p>
                  <button
                    onClick={() => goToSearch()}
                    className="mt-2 text-sm font-medium text-[#252525] hover:underline"
                  >
                    Search all products
                  </button>
                </div>
              ) : null}
            </>
          )}
        </div>
      )}
    </div>
  );
}
