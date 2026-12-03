import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Disclaimer - Affiliate Marketplace',
  description: 'Our disclaimer',
};

export default function DisclaimerPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      <section className="bg-gradient-to-br from-[#252525] to-[#1C1C1C] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold font-serif mb-4">Disclaimer</h1>
          <p className="text-gray-200">Important information about our platform</p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 lg:p-12 space-y-8">
            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">General Disclaimer</h2>
              <p className="text-gray-600 leading-relaxed">
                The information provided on Affiliate Marketplace is for general informational purposes only. While we strive to keep the information accurate and up-to-date, we make no representations or warranties of any kind, express or implied, about the completeness, accuracy, reliability, suitability, or availability of the information contained on the website.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Product Information</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                All product information, including prices, specifications, availability, and images, is provided by third-party merchants and may be subject to change without notice. We:
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Do not guarantee the accuracy or completeness of product information.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Recommend verifying all details on the merchant&apos;s website before purchasing.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Are not responsible for errors in product descriptions or pricing.</span>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Third-Party Websites</h2>
              <p className="text-gray-600 leading-relaxed">
                Our website contains links to third-party websites, including Amazon, Flipkart, Meesho, Myntra, and other e-commerce platforms. We have no control over the content, policies, or practices of these third-party sites. Access to third-party websites is at your own risk, and we are not responsible for the content or services provided by these sites.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Purchase Transactions</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Affiliate Marketplace does not sell products directly. All purchases are made through third-party merchants. We:
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Do not process payments or handle transactions.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Are not responsible for shipping, delivery, or product quality.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Cannot assist with returns, refunds, or order modifications.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Have no control over merchant policies or customer service.</span>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Product Reviews and Recommendations</h2>
              <p className="text-gray-600 leading-relaxed">
                Any product reviews, recommendations, or opinions expressed on our website are based on our own research and analysis. Individual experiences may vary. We encourage users to conduct their own research and read customer reviews before making purchase decisions.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">No Professional Advice</h2>
              <p className="text-gray-600 leading-relaxed">
                The content on our website is not intended as professional advice, whether financial, legal, medical, or otherwise. You should consult with a qualified professional for advice specific to your situation.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Availability and Pricing</h2>
              <p className="text-gray-600 leading-relaxed">
                Product availability and pricing are subject to change without notice. We cannot guarantee that products will be available at the stated prices or that listed products will be in stock. Final prices and availability should be verified on the merchant&apos;s website.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Technical Issues</h2>
              <p className="text-gray-600 leading-relaxed">
                We strive to maintain our website and ensure its availability. However, we do not guarantee that the website will be uninterrupted, error-free, or free from viruses or other harmful components. We are not responsible for any damage to your device or data resulting from use of our website.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Limitation of Liability</h2>
              <p className="text-gray-600 leading-relaxed">
                To the fullest extent permitted by law, we disclaim all liability for any direct, indirect, incidental, special, or consequential damages arising out of or in connection with your use of our website or any products purchased through our links.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Changes to Disclaimer</h2>
              <p className="text-gray-600 leading-relaxed">
                We reserve the right to modify this disclaimer at any time. Changes will be posted on this page, and your continued use of the website constitutes acceptance of the updated disclaimer.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Contact Us</h2>
              <p className="text-gray-600 leading-relaxed">
                If you have any questions about this disclaimer, please contact us through our contact form.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
