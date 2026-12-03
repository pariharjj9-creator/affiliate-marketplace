import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'About Us - Affiliate Marketplace',
  description: 'Learn about our affiliate marketplace platform',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      <section className="bg-gradient-to-br from-[#252525] to-[#1C1C1C] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold font-serif mb-4">About Us</h1>
          <p className="text-gray-200 max-w-2xl">
            Your trusted destination for discovering products from Amazon, Flipkart, Meesho, Myntra, and more
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 lg:p-12 space-y-8">
            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Our Mission</h2>
              <p className="text-gray-600 leading-relaxed">
                We believe in making online shopping easier by bringing together the best products from multiple trusted platforms in one place. Our mission is to help you discover, compare, and find the perfect products without having to browse through multiple websites.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">What We Do</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                We curate and showcase products from leading e-commerce platforms including Amazon, Flipkart, Meesho, Myntra, and Pinterest inspiration. Our platform allows you to:
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Browse products from multiple platforms in one place</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Discover trending, featured, and best deal products</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Get inspired with Pinterest-style fashion and home decor ideas</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Save your favorite products to your wishlist</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Shop directly from your favorite merchants</span>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">How It Works</h2>
              <p className="text-gray-600 leading-relaxed">
                We earn commissions through qualifying affiliate purchases when you click on our product links and make a purchase. This comes at no extra cost to you and helps us continue providing this service. All purchases, payments, deliveries, returns, and refunds are handled directly by the respective merchants.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Our Commitment</h2>
              <p className="text-gray-600 leading-relaxed">
                We are committed to providing accurate product information, honest recommendations, and a seamless shopping experience. We regularly update our product listings and strive to offer the best deals and trending products to our users.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
