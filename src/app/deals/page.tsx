import ListingPage from '@/components/ListingPage';
import { Tag } from 'lucide-react';
import { ListingParams } from '@/lib/productQuery';

export const metadata = {
  title: 'Best Deals - Affiliate Marketplace',
  description: 'Hot deals and discounts',
};

export default async function DealsPage({
  searchParams,
}: {
  searchParams: Promise<ListingParams>;
}) {
  const sp = await searchParams;
  return (
    <ListingPage
      path="/deals"
      title="Best Deals"
      subtitle="Limited time offers and exclusive discounts"
      heroClass="bg-gradient-to-br from-red-700 to-red-800 text-white"
      icon={<Tag className="w-8 h-8" />}
      preset={{ bestDeal: '1' }}
      defaultSort="discount"
      searchParams={sp}
    />
  );
}
