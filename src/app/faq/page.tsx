'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      question: 'What is Affiliate Marketplace?',
      answer: 'Affiliate Marketplace is a product discovery platform that curates products from multiple e-commerce platforms including Amazon, Flipkart, Meesho, Myntra, and Pinterest inspiration. We help you discover and compare products in one place.',
    },
    {
      question: 'How do affiliate links work?',
      answer: 'When you click on a product link and make a purchase, we may earn a commission from the merchant at no extra cost to you. This helps us maintain and improve our platform. All purchases are handled directly by the respective merchants.',
    },
    {
      question: 'Do I pay extra when using your links?',
      answer: 'No, you pay the same price as you would by going directly to the merchant. The commission is paid by the merchant, not by you.',
    },
    {
      question: 'How accurate are the product prices?',
      answer: 'We strive to keep prices up-to-date, but prices are controlled by the merchants and may change without notice. Always verify the final price on the merchant\'s website before purchasing.',
    },
    {
      question: 'How do I handle returns or refunds?',
      answer: 'All returns, refunds, and customer service matters are handled directly by the merchant where you made your purchase. Please contact the merchant\'s customer support for any order-related issues.',
    },
    {
      question: 'Can I trust the products listed on your site?',
      answer: 'We only list products from reputable merchants like Amazon, Flipkart, Meesho, and Myntra. However, we recommend reading product reviews and checking seller ratings before making a purchase.',
    },
    {
      question: 'How do I use the wishlist feature?',
      answer: 'Simply click the heart icon on any product to add it to your wishlist. Your wishlist is saved in your browser\'s local storage, so you can access it anytime. You can also remove items from your wishlist at any time.',
    },
    {
      question: 'What is the Pinterest section?',
      answer: 'Our Pinterest section features fashion inspiration, home decor ideas, and lifestyle content. Each inspiration post may be associated with affiliate products, allowing you to "shop the look" directly.',
    },
    {
      question: 'How often do you update your product listings?',
      answer: 'We regularly update our product listings to show trending items, new arrivals, and best deals. Our team works to ensure you have access to the latest products and offers.',
    },
    {
      question: 'Can I suggest products to be featured?',
      answer: 'Yes! We welcome suggestions. Please contact us through our contact form with product recommendations, and we\'ll consider adding them to our platform.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      <section className="bg-gradient-to-br from-[#252525] to-[#1C1C1C] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold font-serif mb-4">Frequently Asked Questions</h1>
          <p className="text-gray-200">Find answers to common questions about our platform</p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
              >
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-50 transition-colors"
                >
                  <h3 className="font-semibold text-gray-900 pr-4">{faq.question}</h3>
                  {openIndex === index ? (
                    <ChevronUp className="w-5 h-5 text-gray-500 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500 flex-shrink-0" />
                  )}
                </button>
                {openIndex === index && (
                  <div className="px-6 pb-6">
                    <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <p className="text-gray-600 mb-4">Still have questions?</p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#252525] text-white rounded-lg hover:bg-[#1C1C1C] transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
