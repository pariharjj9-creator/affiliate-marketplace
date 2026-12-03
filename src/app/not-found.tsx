import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
      <div className="text-center">
        <div className="w-24 h-24 mx-auto mb-6 bg-[#E9DED2] rounded-full flex items-center justify-center">
          <ShoppingBag className="w-12 h-12 text-[#252525]" />
        </div>
        <h1 className="text-4xl font-bold font-serif text-[#252525] mb-4">
          Page Not Found
        </h1>
        <p className="text-gray-600 mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#252525] text-white rounded-lg hover:bg-[#1C1C1C] transition-colors font-medium"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
