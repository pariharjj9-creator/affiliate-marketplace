import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ListingParams } from '@/lib/productQuery';

interface PaginationProps {
  basePath: string;
  params: ListingParams;
  page: number;
  totalPages: number;
  total: number;
}

export default function Pagination({ basePath, params, page, totalPages, total }: PaginationProps) {
  if (totalPages <= 1) return null;

  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v && k !== 'page') sp.set(k, v);
    }
    if (p > 1) sp.set('page', String(p));
    const qs = sp.toString();
    return `${basePath}${qs ? `?${qs}` : ''}`;
  };

  const pages: number[] = [];
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  for (let i = start; i <= Math.min(totalPages, start + 4); i++) pages.push(i);

  return (
    <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4">
      <p className="text-sm text-gray-500">
        Page {page} of {totalPages} · {total} products
      </p>
      <div className="flex items-center gap-1">
        {page > 1 ? (
          <Link href={href(page - 1)} className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-white"><ChevronLeft className="w-4 h-4" /></Link>
        ) : (
          <span className="p-2 rounded-lg border border-gray-100 text-gray-300"><ChevronLeft className="w-4 h-4" /></span>
        )}
        {pages.map((p) => (
          <Link
            key={p}
            href={href(p)}
            className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium ${
              p === page ? 'bg-[#252525] text-white' : 'border border-gray-200 text-gray-600 hover:bg-white'
            }`}
          >
            {p}
          </Link>
        ))}
        {page < totalPages ? (
          <Link href={href(page + 1)} className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-white"><ChevronRight className="w-4 h-4" /></Link>
        ) : (
          <span className="p-2 rounded-lg border border-gray-100 text-gray-300"><ChevronRight className="w-4 h-4" /></span>
        )}
      </div>
    </div>
  );
}
