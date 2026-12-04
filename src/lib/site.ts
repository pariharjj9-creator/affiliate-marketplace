/**
 * Canonical site URL used for metadata, canonicals, sitemap and structured data.
 * Validates NEXT_PUBLIC_SITE_URL and falls back to the production domain so a
 * missing or localhost value can never leak into production SEO output.
 */
const PRODUCTION_URL = 'https://affiliate-marketplace-eta.vercel.app';

export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (raw) {
    try {
      const url = new URL(raw);
      const isLocal =
        url.hostname === 'localhost' ||
        url.hostname === '127.0.0.1' ||
        url.hostname.endsWith('.local');
      if ((url.protocol === 'https:' || url.protocol === 'http:') && !isLocal) {
        return url.origin;
      }
    } catch {
      // fall through to production default
    }
  }
  return PRODUCTION_URL;
}
