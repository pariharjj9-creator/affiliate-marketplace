import Link from 'next/link';
import FooterBrand from './FooterBrand';
import FooterNewsletter from './FooterNewsletter';
import FooterCopyright from './FooterCopyright';

export default function Footer() {
  return (
    <footer className="bg-[#252525] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <FooterBrand />

          {/* Platforms */}
          <div>
            <h4 className="font-semibold mb-4">Platforms</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <Link href="/amazon" className="hover:text-white transition-colors">
                  Amazon
                </Link>
              </li>
              <li>
                <Link href="/flipkart" className="hover:text-white transition-colors">
                  Flipkart
                </Link>
              </li>
              <li>
                <Link href="/meesho" className="hover:text-white transition-colors">
                  Meesho
                </Link>
              </li>
              <li>
                <Link href="/myntra" className="hover:text-white transition-colors">
                  Myntra
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-semibold mb-4">Categories</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <Link href="/categories/mens-fashion" className="hover:text-white transition-colors">
                  Men&apos;s Fashion
                </Link>
              </li>
              <li>
                <Link href="/categories/womens-fashion" className="hover:text-white transition-colors">
                  Women&apos;s Fashion
                </Link>
              </li>
              <li>
                <Link href="/categories/electronics" className="hover:text-white transition-colors">
                  Electronics
                </Link>
              </li>
              <li>
                <Link href="/categories/home-kitchen" className="hover:text-white transition-colors">
                  Home & Kitchen
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/affiliate-disclosure" className="hover:text-white transition-colors">
                  Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-white transition-colors">
                  Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Newsletter */}
        <div className="mt-12 pt-8 border-t border-white/10">
          <div className="max-w-md mx-auto text-center">
            <h4 className="font-semibold mb-2">Subscribe to our newsletter</h4>
            <p className="text-sm text-gray-300 mb-4">
              Get the latest deals and product updates
            </p>
            <FooterNewsletter />
          </div>
        </div>

        {/* Affiliate Disclosure */}
        <div className="mt-8 pt-8 border-t border-white/10 text-center text-xs text-gray-400">
          <p className="mb-2">
            Affiliate Disclosure: This website may earn commissions through qualifying affiliate purchases.
          </p>
          <p>
            Purchases, payments, deliveries, returns, and refunds are handled by the respective merchants.
          </p>
        </div>

        {/* Copyright */}
        <div className="mt-4 text-center text-sm text-gray-400">
          <FooterCopyright />
        </div>
      </div>
    </footer>
  );
}
