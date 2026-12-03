import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Affiliate Disclosure - Affiliate Marketplace',
  description: 'Our affiliate disclosure',
};

export default function AffiliateDisclosurePage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      <section className="bg-gradient-to-br from-[#252525] to-[#1C1C1C] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold font-serif mb-4">Affiliate Disclosure</h1>
          <p className="text-gray-200">Transparency about our affiliate relationships</p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 lg:p-12 space-y-8">
            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">What This Means</h2>
              <p className="text-gray-600 leading-relaxed">
                Affiliate Marketplace is a participant in various affiliate programs, including the Amazon Associates Program, Flipkart Affiliate Program, and others. This means that when you click on product links on our website and make a purchase, we may earn a commission from the merchant at no additional cost to you.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">How It Works</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Here&apos;s how our affiliate relationships work:
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>We feature products from trusted e-commerce platforms like Amazon, Flipkart, Meesho, and Myntra.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>When you click on a product link, you are redirected to the merchant&apos;s website.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>If you make a purchase, the merchant may pay us a small commission.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>This commission does not affect the price you pay.</span>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">No Extra Cost to You</h2>
              <p className="text-gray-600 leading-relaxed">
                Importantly, using our affiliate links does not cost you anything extra. You pay the same price as you would by going directly to the merchant&apos;s website. The commission is paid by the merchant out of their marketing budget, not from your pocket.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Our Commitment to You</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                We are committed to:
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Providing honest and unbiased product recommendations.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Featuring products we genuinely believe offer value to our users.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Clearly disclosing our affiliate relationships.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Not allowing affiliate relationships to influence our content.</span>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Third-Party Transactions</h2>
              <p className="text-gray-600 leading-relaxed">
                All transactions, including payments, shipping, returns, and customer service, are handled directly by the respective merchants. We do not process payments, handle orders, or provide customer support for purchases made through our links. For any order-related issues, please contact the merchant directly.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Your Support</h2>
              <p className="text-gray-600 leading-relaxed">
                By using our affiliate links, you help support our website at no extra cost to you. This allows us to continue providing valuable content, maintaining our platform, and discovering new products for you. We appreciate your support!
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Questions?</h2>
              <p className="text-gray-600 leading-relaxed">
                If you have any questions about our affiliate relationships or how they work, please don&apos;t hesitate to contact us through our contact form. We&apos;re happy to provide more information.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
