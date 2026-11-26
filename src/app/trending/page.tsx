import ListingPage from '@/components/ListingPage';
import { TrendingUp } from 'lucide-react';
import { ListingParams } from '@/lib/productQuery';

export const metadata = {
  title: 'Trending Products - Affiliate Marketplace',
  description: 'The hottest products everyone is talking about',
};

export default async function TrendingPage({
  searchParams,
}: {
  searchParams: Promise<ListingParams>;
}) {
  const sp = await searchParams;
  return (
    <ListingPage
      path="/trending"
      title="Trending Now"
      subtitle="The hottest products everyone is talking about"
      icon={<TrendingUp className="w-8 h-8" />}
      preset={{ trending: '1' }}
      searchParams={sp}
    />
  );
}
