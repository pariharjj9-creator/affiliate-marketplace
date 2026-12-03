import Header from '@/components/Header';
import Footer from '@/components/Footer';
import GiftFinderClient from './GiftFinderClient';

export const metadata = {
  title: 'Gift Finder - Affiliate Marketplace',
  description: 'Find the perfect gift by budget, recipient and occasion across Amazon, Flipkart, Meesho and Myntra.',
};

export default function GiftFinderPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />
      <section className="bg-white border-b border-[#E9DED2]/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <h1 className="text-4xl font-bold font-serif text-[#252525] mb-3">Gift Finder</h1>
          <p className="text-gray-500">Tell us who it&apos;s for and how much you want to spend.</p>
        </div>
      </section>
      <GiftFinderClient />
      <Footer />
    </div>
  );
}
