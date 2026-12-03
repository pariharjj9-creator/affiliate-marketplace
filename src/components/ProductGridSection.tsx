import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ProductCard, { ProductCardData } from '@/components/ProductCard';

interface ProductGridSectionProps {
  title: string;
  subtitle?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  products: ProductCardData[];
  columns?: 4 | 5;
}

export default function ProductGridSection({
  title,
  subtitle,
  viewAllHref,
  viewAllLabel = 'View All',
  products,
  columns = 4,
}: ProductGridSectionProps) {
  if (products.length === 0) return null;

  return (
    <section className="py-12 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6 gap-4">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold font-serif text-[#252525]">{title}</h2>
            {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
          </div>
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[#252525] hover:text-[#C5A88D] transition-colors whitespace-nowrap"
            >
              {viewAllLabel} <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
        <div
          className={`grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 ${
            columns === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
          }`}
        >
          {products.slice(0, columns === 5 ? 10 : 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        {viewAllHref && (
          <div className="sm:hidden mt-4 text-center">
            <Link href={viewAllHref} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#252525]">
              {viewAllLabel} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
