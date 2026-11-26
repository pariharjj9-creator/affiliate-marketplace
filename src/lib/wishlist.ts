export interface WishlistEntry {
  id: string;
  name: string;
  slug: string;
  currentPrice?: number | null;
  originalPrice?: number | null;
  platformName?: string;
  platformSlug?: string;
  image?: string | null;
  affiliateUrl?: string;
  isFeatured?: boolean;
  isTrending?: boolean;
  isBestDeal?: boolean;
  isNewArrival?: boolean;
}

const KEY = 'wishlist';

export type StoredWishlistItem = WishlistEntry | string;

export function getWishlist(): StoredWishlistItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function isWishlisted(id: string): boolean {
  return getWishlist().some((i) => (typeof i === 'string' ? i === id : i.id === id));
}

export function toggleWishlistItem(item: WishlistEntry | string): StoredWishlistItem[] {
  const list = getWishlist();
  const id = typeof item === 'string' ? item : item.id;
  const exists = list.some((i) => (typeof i === 'string' ? i === id : i.id === id));
  let next: StoredWishlistItem[];
  if (exists) {
    next = list.filter((i) => (typeof i === 'string' ? i !== id : i.id !== id));
  } else {
    next = [...list, item];
  }
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function removeWishlistItem(id: string) {
  const next = getWishlist().filter((i) => (typeof i === 'string' ? i !== id : i.id !== id));
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
