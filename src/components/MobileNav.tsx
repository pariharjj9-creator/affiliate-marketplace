'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Sparkles, Heart, Bookmark } from 'lucide-react';

const ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/products', label: 'Discover', icon: Search },
  { href: '/pinterest', label: 'Pinterest', icon: Sparkles },
  { href: '/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/pinterest/saved', label: 'Saved', icon: Bookmark },
];

export default function MobileNav() {
  const pathname = usePathname();

  // Hide on admin pages
  if (pathname?.startsWith('/admin')) return null;

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-[#E9DED2] pb-[env(safe-area-inset-bottom)]"
      aria-label="Mobile navigation"
    >
      <div className="grid grid-cols-5">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors ${
                active ? 'text-[#E60023]' : 'text-gray-500 hover:text-[#252525]'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'text-[#E60023]' : ''}`} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
