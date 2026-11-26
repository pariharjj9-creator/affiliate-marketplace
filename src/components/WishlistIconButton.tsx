'use client';

import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { WishlistEntry, getWishlist, toggleWishlistItem } from '@/lib/wishlist';

interface WishlistIconButtonProps {
  product: WishlistEntry;
  className?: string;
}

export default function WishlistIconButton({ product, className = '' }: WishlistIconButtonProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
     
    setIsSaved(getWishlist().some((i) => (typeof i === 'string' ? i === product.id : i.id === product.id)));
  }, [product.id]);

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlistItem(product);
    setIsSaved(!isSaved);
  };

  if (!mounted) {
    return <div className={`w-8 h-8 ${className}`} />;
  }

  return (
    <button
      onClick={toggle}
      aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
      className={`w-8 h-8 rounded-full bg-white/90 backdrop-blur shadow flex items-center justify-center transition-all hover:scale-110 ${
        isSaved ? 'text-red-500' : 'text-gray-600 hover:text-red-500'
      } ${className}`}
    >
      <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
    </button>
  );
}
