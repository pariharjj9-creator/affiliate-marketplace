'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useState } from 'react';
import AppImage from '@/components/AppImage';

interface InspirationImage {
  url: string;
  altText?: string | null;
}

interface AssociatedProduct {
  product: {
    id: string;
    name: string;
    slug: string;
    currentPrice: number | null;
    platform: {
      name: string;
    };
    images: { url: string }[];
  };
}

interface InspirationPost {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  pinCategory?: string | null;
  images: InspirationImage[];
  products: AssociatedProduct[];
}

interface MasonryGridProps {
  posts: InspirationPost[];
}

export default function MasonryGrid({ posts }: MasonryGridProps) {
  const [hoveredPost, setHoveredPost] = useState<string | null>(null);

  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
      {posts.map((post) => (
        <Link
          key={post.id}
          href={`/pinterest/${post.slug}`}
          className="break-inside-avoid block group"
          onMouseEnter={() => setHoveredPost(post.id)}
          onMouseLeave={() => setHoveredPost(null)}
        >
          <div className="relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 bg-white border border-[#E9DED2]/50">
            {post.images[0] && (
              <AppImage
                src={post.images[0].url}
                alt={post.title}
                className="w-full object-cover group-hover:scale-105 transition-transform duration-300"
               fill sizes="100vw" />
            )}

            {post.pinCategory && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur text-[11px] font-semibold text-[#252525] shadow-sm">
                {post.pinCategory}
              </span>
            )}

            {/* Overlay */}
            <div className={`absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent transition-opacity duration-300 ${
              hoveredPost === post.id ? 'opacity-100' : 'opacity-0'
            }`}>
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="text-white font-semibold mb-2 line-clamp-2">
                  {post.title}
                </h3>
                {post.products.length > 0 && (
                  <div className="flex items-center gap-2 text-white/80 text-sm">
                    <Heart className="w-4 h-4" />
                    <span>{post.products.length} products</span>
                  </div>
                )}
              </div>
            </div>

            {/* Product thumbnails */}
            {post.products.length > 0 && (
              <div className="absolute top-3 right-3 flex -space-x-2">
                {post.products.slice(0, 3).map((item, index) => (
                  <div
                    key={index}
                    className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-white"
                  >
                    {item.product.images[0] && (
                      <AppImage
                        src={item.product.images[0].url}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                       fill sizes="100vw" />
                    )}
                  </div>
                ))}
                {post.products.length > 3 && (
                  <div className="w-8 h-8 rounded-full border-2 border-white bg-[#252525] flex items-center justify-center text-white text-xs font-medium">
                    +{post.products.length - 3}
                  </div>
                )}
              </div>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}
