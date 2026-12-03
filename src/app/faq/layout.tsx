import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQ | Affiliate Marketplace',
  description: 'Affiliate Marketplace - FAQ.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
