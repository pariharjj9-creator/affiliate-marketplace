import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Saved Pins | Affiliate Marketplace',
  description: 'Your saved Pinterest-style inspiration pins on Affiliate Marketplace.',
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
