import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Terms and Conditions - Affiliate Marketplace',
  description: 'Our terms and conditions',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      <section className="bg-gradient-to-br from-[#252525] to-[#1C1C1C] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold font-serif mb-4">Terms and Conditions</h1>
          <p className="text-gray-200">Last updated: November 2024</p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 lg:p-12 space-y-8">
            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Introduction</h2>
              <p className="text-gray-600 leading-relaxed">
                Welcome to Affiliate Marketplace. By accessing or using our website, you agree to be bound by these Terms and Conditions. If you disagree with any part of these terms, you may not access our website.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Nature of Our Service</h2>
              <p className="text-gray-600 leading-relaxed">
                Affiliate Marketplace is a product discovery platform that curates and displays products from third-party e-commerce platforms. We do not sell products directly. When you click on product links, you will be redirected to the respective merchant&apos;s website to complete your purchase.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Affiliate Disclosure</h2>
              <p className="text-gray-600 leading-relaxed">
                Affiliate Marketplace participates in affiliate programs. When you click on our product links and make a purchase, we may earn a commission from the merchant at no additional cost to you. This helps us maintain and improve our platform.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Product Information</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                We strive to provide accurate and up-to-date product information. However:
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Product prices, availability, and specifications are subject to change by the merchants.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>We recommend verifying all information on the merchant&apos;s website before purchasing.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>We are not responsible for errors or omissions in product information.</span>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Purchases and Transactions</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                All purchases, payments, deliveries, returns, refunds, and customer service matters are handled directly by the respective merchants. We:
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
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">User Conduct</h2>
              <p className="text-gray-600 leading-relaxed">
                You agree to use our website for lawful purposes only. You may not use our website to:
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Violate any applicable laws or regulations.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Infringe on the intellectual property rights of others.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Transmit viruses or malicious code.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span>Attempt to gain unauthorized access to our systems.</span>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Intellectual Property</h2>
              <p className="text-gray-600 leading-relaxed">
                All content on our website, including text, graphics, logos, and images, is our property or the property of our licensors and is protected by copyright laws. You may not use our content without our prior written consent.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Disclaimer of Warranties</h2>
              <p className="text-gray-600 leading-relaxed">
                Our website is provided on an &quot;as is&quot; and &quot;as available&quot; basis. We make no warranties, express or implied, regarding the operation of our website or the information, content, or materials included on it.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Limitation of Liability</h2>
              <p className="text-gray-600 leading-relaxed">
                In no event shall we be liable for any indirect, incidental, special, or consequential damages arising out of or in connection with your use of our website.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Indemnification</h2>
              <p className="text-gray-600 leading-relaxed">
                You agree to indemnify and hold us harmless from any claims, damages, or expenses arising from your use of our website or your violation of these Terms and Conditions.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Changes to Terms</h2>
              <p className="text-gray-600 leading-relaxed">
                We reserve the right to modify these Terms and Conditions at any time. Your continued use of our website after any changes constitutes acceptance of the new terms.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Governing Law</h2>
              <p className="text-gray-600 leading-relaxed">
                These Terms and Conditions shall be governed by and construed in accordance with the laws of India. Any disputes arising under these terms shall be subject to the exclusive jurisdiction of the courts in India.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Contact Us</h2>
              <p className="text-gray-600 leading-relaxed">
                If you have any questions about these Terms and Conditions, please contact us through our contact form.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
