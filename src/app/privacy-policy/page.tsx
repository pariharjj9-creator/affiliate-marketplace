import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Privacy Policy - Affiliate Marketplace',
  description: 'Our privacy policy',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      <section className="bg-gradient-to-br from-[#252525] to-[#1C1C1C] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold font-serif mb-4">Privacy Policy</h1>
          <p className="text-gray-200">Last updated: November 2024</p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 lg:p-12 space-y-8">
            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Introduction</h2>
              <p className="text-gray-600 leading-relaxed">
                Affiliate Marketplace (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Information We Collect</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                We may collect information about you in various ways, including:
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span><strong>Information you provide:</strong> When you contact us through our contact form, you provide your name, email address, subject, and message.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span><strong>Automatically collected information:</strong> We may automatically collect certain information about your device, including your IP address, browser type, and operating system.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#252525] mt-1">•</span>
                  <span><strong>Wishlist data:</strong> If you use our wishlist feature, your wishlist is stored locally in your browser using local storage.</span>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">How We Use Your Information</h2>
              <p className="text-gray-600 leading-relaxed">
                We use the information we collect to respond to your inquiries, improve our website, and provide you with relevant content. We do not sell your personal information to third parties.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Cookies and Local Storage</h2>
              <p className="text-gray-600 leading-relaxed">
                We use local storage to save your wishlist preferences. This data is stored on your device and is not transmitted to our servers unless you choose to contact us. You can clear your local storage at any time through your browser settings.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Third-Party Links</h2>
              <p className="text-gray-600 leading-relaxed">
                Our website contains links to third-party websites, including Amazon, Flipkart, Meesho, Myntra, and other e-commerce platforms. We are not responsible for the privacy practices of these third-party sites. We encourage you to read their privacy policies.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Data Security</h2>
              <p className="text-gray-600 leading-relaxed">
                We implement reasonable security measures to protect your information. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Your Rights</h2>
              <p className="text-gray-600 leading-relaxed">
                You have the right to access, correct, or delete your personal information. To exercise these rights, please contact us using the information provided in our Contact section.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Changes to This Policy</h2>
              <p className="text-gray-600 leading-relaxed">
                We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-serif text-[#252525] mb-4">Contact Us</h2>
              <p className="text-gray-600 leading-relaxed">
                If you have any questions about this Privacy Policy, please contact us through our contact form.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
