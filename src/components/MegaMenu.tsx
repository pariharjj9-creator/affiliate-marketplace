'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, LayoutGrid, ArrowRight } from 'lucide-react';
import AppImage from '@/components/AppImage';

interface NavData {
  categories: { id: string; name: string; slug: string; image: string | null; children: { id: string; name: string; slug: string }[] }[];
  platforms: { id: string; name: string; slug: string; logo: string | null }[];
  collections: { id: string; name: string; slug: string; image: string | null }[];
}

export default function MegaMenu() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<NavData | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || data) return;
    fetch('/api/nav')
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, [open, data]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const cats = data?.categories || [];

  return (
    <div ref={wrapRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        onMouseEnter={() => setOpen(true)}
        aria-expanded={open}
        aria-haspopup="true"
        className="flex items-center gap-1 text-sm text-gray-700 hover:text-[#252525] transition-colors whitespace-nowrap py-2"
      >
        <LayoutGrid className="w-4 h-4" />
        Shop
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-[70]">
          <div className="w-[720px] max-w-[92vw] bg-white rounded-2xl shadow-2xl border border-[#E9DED2] overflow-hidden">
            {!data ? (
              <div className="p-8 grid grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-16 bg-[#E9DED2]/40 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-0">
                {/* Categories */}
                <div className="col-span-3 p-5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#A98B6D] mb-3">Categories</p>
                  <div className="grid grid-cols-3 gap-1">
                    {cats.map((c) => (
                      <div key={c.id}>
                        <Link
                          href={`/categories/${c.slug}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm font-medium text-gray-800 hover:bg-[#FAF8F5] hover:text-[#252525] transition-colors"
                        >
                          {c.image ? (
                            <AppImage src={c.image} alt="" className="w-6 h-6 rounded-md object-cover"  width={24} height={24} />
                          ) : null}
                          {c.name}
                        </Link>
                        {c.children.slice(0, 3).map((ch) => (
                          <Link
                            key={ch.id}
                            href={`/categories/${c.slug}/${ch.slug}`}
                            onClick={() => setOpen(false)}
                            className="block pl-8 pr-2 py-1 text-xs text-gray-500 hover:text-[#252525] hover:bg-[#FAF8F5] rounded-lg transition-colors"
                          >
                            {ch.name}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Side rail: platforms + collections */}
                <div className="col-span-1 bg-[#FAF8F5] border-l border-[#E9DED2]/60 p-5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#A98B6D] mb-3">Shop by Platform</p>
                  <div className="space-y-1 mb-5">
                    {data.platforms.map((p) => (
                      <Link
                        key={p.id}
                        href={`/${p.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between px-2 py-1.5 rounded-lg text-sm text-gray-700 hover:bg-white hover:text-[#252525] transition-colors"
                      >
                        {p.name}
                        <ArrowRight className="w-3.5 h-3.5 text-gray-300" />
                      </Link>
                    ))}
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#A98B6D] mb-3">Collections</p>
                  <div className="space-y-1">
                    {data.collections.slice(0, 5).map((c) => (
                      <Link
                        key={c.id}
                        href={`/collections/${c.slug}`}
                        onClick={() => setOpen(false)}
                        className="block px-2 py-1.5 rounded-lg text-sm text-gray-700 hover:bg-white hover:text-[#252525] transition-colors truncate"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
