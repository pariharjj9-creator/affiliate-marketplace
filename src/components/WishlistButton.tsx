'use client';

import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { WishlistEntry, getWishlist, toggleWishlistItem } from '@/lib/wishlist';

interface WishlistButtonProps {
  product: WishlistEntry;
  className?: string;
}

export default function WishlistButton({ product, className = '' }: WishlistButtonProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
     
    setIsSaved(getWishlist().some((i) => (typeof i === 'string' ? i === product.id : i.id === product.id)));
  }, [product.id]);

  const toggle = () => {
    toggleWishlistItem(product);
    setIsSaved(!isSaved);
  };

  if (!mounted) {
    return <div className={`px-6 py-4 border border-gray-300 rounded-lg ${className}`} />;
  }

  return (
    <button
      onClick={toggle}
      className={`flex items-center justify-center gap-2 px-6 py-4 border rounded-lg transition-colors ${
        isSaved
          ? 'border-red-500 text-red-500 bg-red-50'
          : 'border-gray-300 hover:bg-gray-50'
      } ${className}`}
    >
      <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
      {isSaved ? 'Wishlisted' : 'Wishlist'}
    </button>
  );
}
