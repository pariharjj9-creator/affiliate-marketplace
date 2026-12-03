import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us | Affiliate Marketplace',
  description: 'Affiliate Marketplace - Contact Us.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
