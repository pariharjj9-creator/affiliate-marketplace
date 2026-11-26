export function isDemoProduct(affiliateUrl?: string | null): boolean {
  if (!affiliateUrl) return true;
  return affiliateUrl.startsWith('#') || affiliateUrl === '';
}

export function formatPrice(value: unknown): string {
  if (value === null || value === undefined) return '';
  const n = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(n)) return String(value);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

export function calcDiscount(originalPrice: unknown, currentPrice: unknown): number | null {
  const o = Number(originalPrice);
  const c = Number(currentPrice);
  if (!o || !c || o <= c) return null;
  return Math.round(((o - c) / o) * 100);
}
