export interface PlatformTheme {
  slug: string;
  heroFrom: string;
  heroTo: string;
  heroPattern: 'grid' | 'dots' | 'waves' | 'none';
  accent: string;
  accentSoft: string;
  badge: string;
  cta: string;
  ctaHover: string;
  chip: string;
  tagline: string;
}

export const PLATFORM_THEMES: Record<string, PlatformTheme> = {
  amazon: {
    slug: 'amazon',
    heroFrom: '#1a1a1a',
    heroTo: '#2d2d2d',
    heroPattern: 'grid',
    accent: '#FF9900',
    accentSoft: '#FF9900/15',
    badge: 'bg-[#FF9900] text-black',
    cta: 'bg-[#FF9900] text-black hover:bg-[#e8890c]',
    ctaHover: '',
    chip: 'border-[#FF9900]/40 hover:border-[#FF9900]',
    tagline: 'Electronics, gadgets & everything tech',
  },
  flipkart: {
    slug: 'flipkart',
    heroFrom: '#2874f0',
    heroTo: '#1a5fd0',
    heroPattern: 'dots',
    accent: '#FFE500',
    accentSoft: '#FFE500/20',
    badge: 'bg-[#FFE500] text-[#212121]',
    cta: 'bg-[#FFE500] text-[#212121] hover:bg-[#f0d900]',
    ctaHover: '',
    chip: 'border-white/30 hover:border-[#FFE500]',
    tagline: 'Deals, electronics & budget finds',
  },
  meesho: {
    slug: 'meesho',
    heroFrom: '#f9a8d4',
    heroTo: '#e9d5f5',
    heroPattern: 'waves',
    accent: '#ec4899',
    accentSoft: '#ec4899/10',
    badge: 'bg-[#ec4899] text-white',
    cta: 'bg-[#ec4899] text-white hover:bg-[#db2777]',
    ctaHover: '',
    chip: 'border-[#ec4899]/40 hover:border-[#ec4899]',
    tagline: 'Affordable fashion & lifestyle',
  },
  myntra: {
    slug: 'myntra',
    heroFrom: '#111111',
    heroTo: '#2a2a2a',
    heroPattern: 'none',
    accent: '#C5A88D',
    accentSoft: '#C5A88D/15',
    badge: 'bg-[#C5A88D] text-white',
    cta: 'bg-white text-black hover:bg-[#E9DED2]',
    ctaHover: '',
    chip: 'border-white/25 hover:border-[#C5A88D]',
    tagline: 'Premium fashion, editorial style',
  },
  pinterest: {
    slug: 'pinterest',
    heroFrom: '#E60023',
    heroTo: '#ad081b',
    heroPattern: 'dots',
    accent: '#E60023',
    accentSoft: '#E60023/10',
    badge: 'bg-[#E60023] text-white',
    cta: 'bg-white text-[#E60023] hover:bg-white/90',
    ctaHover: '',
    chip: 'border-white/30 hover:border-white',
    tagline: 'Shoppable inspiration & discovery',
  },
};

export function getPlatformTheme(slug: string): PlatformTheme {
  return (
    PLATFORM_THEMES[slug] || {
      slug,
      heroFrom: '#252525',
      heroTo: '#1C1C1C',
      heroPattern: 'none',
      accent: '#C5A88D',
      accentSoft: '#C5A88D/15',
      badge: 'bg-[#252525] text-white',
      cta: 'bg-[#252525] text-white hover:bg-[#1C1C1C]',
      ctaHover: '',
      chip: 'border-[#E9DED2] hover:border-[#252525]',
      tagline: 'Curated products, honestly priced',
    }
  );
}
