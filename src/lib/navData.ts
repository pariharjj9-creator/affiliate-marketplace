export interface NavCategory {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  children: { id: string; name: string; slug: string }[];
}

export interface NavPlatform {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
}

export interface NavCollection {
  id: string;
  name: string;
  slug: string;
  image: string | null;
}

export interface NavData {
  categories: NavCategory[];
  platforms: NavPlatform[];
  collections: NavCollection[];
  site?: { websiteName?: string; websiteTagline?: string };
  social?: Record<string, string>;
}

let navCache: Promise<Partial<NavData>> | null = null;

/** Memoized client-side fetch of /api/nav (shared by footer/menu islands). */
export function getNavData(): Promise<Partial<NavData>> {
  if (typeof window === 'undefined') return Promise.resolve({});
  if (!navCache) {
    navCache = fetch('/api/nav')
      .then((r) => (r.ok ? r.json() : {}))
      .then((d) => (d && typeof d === 'object' ? (d as Partial<NavData>) : {}))
      .catch(() => ({}));
  }
  return navCache;
}
