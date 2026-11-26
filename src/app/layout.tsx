import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
});

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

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
      <body className={`${inter.variable} ${playfair.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
