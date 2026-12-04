'use client';

import { useEffect, useState } from 'react';
import { Heart, Share2, Check } from 'lucide-react';
import { WishlistEntry, getWishlist, toggleWishlistItem } from '@/lib/wishlist';

interface ProductActionBarProps {
  product: WishlistEntry;
  shareUrl: string;
  shareTitle: string;
  shareDescription?: string | null;
  shareImage?: string | null;
}

function PinterestIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12c0 4.08 2.45 7.6 5.96 9.14-.08-.78-.16-1.98.03-2.83.17-.73 1.12-4.65 1.12-4.65s-.29-.58-.29-1.43c0-1.34.78-2.34 1.75-2.34.82 0 1.22.62 1.22 1.36 0 .83-.53 2.07-.8 3.22-.23.97.48 1.76 1.43 1.76 1.72 0 3.04-1.81 3.04-4.43 0-2.32-1.67-3.94-4.05-3.94-2.76 0-4.38 2.07-4.38 4.21 0 .83.32 1.73.72 2.22.08.1.09.18.07.28-.08.32-.25 1.03-.29 1.17-.05.2-.16.24-.37.15-1.38-.64-2.24-2.66-2.24-4.28 0-3.49 2.54-6.7 7.32-6.7 3.84 0 6.83 2.74 6.83 6.4 0 3.82-2.41 6.89-5.75 6.89-1.12 0-2.18-.58-2.54-1.27l-.69 2.63c-.25.96-.92 2.17-1.37 2.91.96.3 1.98.46 3.04.46 5.52 0 10-4.48 10-10S17.52 2 12 2z" />
    </svg>
  );
}

const btn =
  'flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#E9DED2] bg-white text-sm font-medium text-[#252525] hover:border-[#C5A88D] hover:shadow-sm transition-all';

export default function ProductActionBar({ product, shareUrl, shareTitle, shareDescription, shareImage }: ProductActionBarProps) {
  const [saved, setSaved] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    setSaved(getWishlist().some((i) => (typeof i === 'string' ? i === product.id : i.id === product.id)));
  }, [product.id]);

  const toggle = () => {
    toggleWishlistItem(product);
    setSaved((s) => !s);
  };

  const share = async () => {
    const data = { title: shareTitle, text: shareDescription || shareTitle, url: shareUrl };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch {
        /* fall through */
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const pinterest = () => {
    const params = new URLSearchParams({ url: shareUrl, description: shareTitle });
    if (shareImage) params.set('media', shareImage);
    window.open(`https://www.pinterest.com/pin/create/button/?${params.toString()}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={toggle}
        aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
        className={`${btn} ${saved ? 'border-red-200 bg-red-50 text-red-600' : ''}`}
      >
        <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
        <span className="hidden sm:inline">{mounted ? (saved ? 'Saved' : 'Wishlist') : 'Wishlist'}</span>
      </button>
      <button onClick={share} aria-label="Share product" className={btn}>
        {copied ? <Check className="w-4 h-4 text-green-600" aria-hidden="true" /> : <Share2 className="w-4 h-4" aria-hidden="true" />}
        <span className="hidden sm:inline">{copied ? 'Copied' : 'Share'}</span>
      </button>
      <button onClick={pinterest} aria-label="Share to Pinterest" className={`${btn} !border-[#E60023]/30 hover:!border-[#E60023]`}>
        <PinterestIcon className="w-4 h-4 text-[#E60023]" />
        <span className="hidden sm:inline">Pinterest</span>
      </button>
    </div>
  );
}
