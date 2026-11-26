import ListingPage from '@/components/ListingPage';
import { Star } from 'lucide-react';
import { ListingParams } from '@/lib/productQuery';

export const metadata = {
  title: 'Featured Products - Affiliate Marketplace',
  description: 'Handpicked featured products',
};

export default async function FeaturedPage({
  searchParams,
}: {
  searchParams: Promise<ListingParams>;
}) {
  const sp = await searchParams;
  return (
    <ListingPage
      path="/featured"
      title="Featured Products"
      subtitle="Handpicked products our editors love"
      icon={<Star className="w-8 h-8" />}
      preset={{ featured: '1' }}
      searchParams={sp}
    />
  );
}
