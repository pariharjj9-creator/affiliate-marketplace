import type { WishlistEntry } from './wishlist';

const KEY = 'recently-viewed';
const MAX = 12;

export function getRecentlyViewed(): WishlistEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function addRecentlyViewed(item: WishlistEntry) {
  if (typeof window === 'undefined') return;
  const list = getRecentlyViewed().filter((i) => i.id !== item.id);
  list.unshift(item);
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
  window.dispatchEvent(new Event('recently-viewed-change'));
}
