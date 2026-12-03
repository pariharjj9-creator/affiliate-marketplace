import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Wishlist | Affiliate Marketplace',
  description: 'Your saved products on Affiliate Marketplace.',
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
