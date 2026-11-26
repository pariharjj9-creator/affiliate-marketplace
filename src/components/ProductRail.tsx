import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ProductCard, { ProductCardData } from '@/components/ProductCard';

interface ProductRailProps {
  title: string;
  subtitle?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  products: ProductCardData[];
  dark?: boolean;
}

export default function ProductRail({
  title,
  subtitle,
  viewAllHref,
  viewAllLabel = 'View All',
  products,
  dark = false,
}: ProductRailProps) {
  if (products.length === 0) return null;

  return (
    <section className={`py-12 ${dark ? 'bg-[#233D35] text-white' : 'bg-white'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6 gap-4">
          <div>
            <h2 className={`text-2xl lg:text-3xl font-bold font-serif ${dark ? 'text-white' : 'text-[#233D35]'}`}>
              {title}
            </h2>
            {subtitle && (
              <p className={`text-sm mt-1 ${dark ? 'text-gray-300' : 'text-gray-500'}`}>{subtitle}</p>
            )}
          </div>
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className={`hidden sm:inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap ${
                dark ? 'text-[#C5A46D] hover:text-white' : 'text-[#233D35] hover:text-[#C5A46D]'
              } transition-colors`}
            >
              {viewAllLabel} <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory [scrollbar-width:thin]">
          {products.map((product) => (
            <div key={product.id} className="w-[45vw] sm:w-56 md:w-60 flex-shrink-0 snap-start">
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        {viewAllHref && (
          <div className="sm:hidden mt-2 text-center">
            <Link
              href={viewAllHref}
              className={`inline-flex items-center gap-1.5 text-sm font-medium ${
                dark ? 'text-[#C5A46D]' : 'text-[#233D35]'
              }`}
            >
              {viewAllLabel} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
