import type { Metadata } from 'next';
import { Suspense } from 'react';
import MobileNav from '@/components/MobileNav';
import PageViewTracker from '@/components/PageViewTracker';
import { Manrope, Playfair_Display } from 'next/font/google';
import './globals.css';

const manrope = Manrope({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
});

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Affiliate Marketplace',
  url: BASE,
  logo: `${BASE}/favicon.ico`,
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Affiliate Marketplace',
  url: BASE,
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${BASE}/search?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE),
  title: {
    default: 'Affiliate Marketplace - Discover Products from Amazon, Flipkart, Meesho, Myntra',
    template: '%s | Affiliate Marketplace',
  },
  description: 'Your one-stop destination for discovering products from your favorite platforms',
  openGraph: {
    type: 'website',
    siteName: 'Affiliate Marketplace',
    title: 'Affiliate Marketplace',
    description: 'Discover products from Amazon, Flipkart, Meesho, Myntra and more — all in one place',
    url: BASE,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Affiliate Marketplace',
    description: 'Discover products from your favorite shopping platforms',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${playfair.variable} font-sans antialiased pb-16 lg:pb-0`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
        {children}
        <Suspense fallback={null}>
          <PageViewTracker />
        </Suspense>
        <MobileNav />
      </body>
    </html>
  );
}
