import ListingPage from '@/components/ListingPage';
import { Sparkles } from 'lucide-react';
import { ListingParams } from '@/lib/productQuery';

export const metadata = {
  title: 'New Arrivals - Affiliate Marketplace',
  description: 'The latest products just added',
};

export default async function NewArrivalsPage({
  searchParams,
}: {
  searchParams: Promise<ListingParams>;
}) {
  const sp = await searchParams;
  return (
    <ListingPage
      path="/new-arrivals"
      title="New Arrivals"
      subtitle="The latest products just added to the marketplace"
      icon={<Sparkles className="w-8 h-8" />}
      preset={{ newArrival: '1' }}
      defaultSort="newest"
      searchParams={sp}
    />
  );
}
