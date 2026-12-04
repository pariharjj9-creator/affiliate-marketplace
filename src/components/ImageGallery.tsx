'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Expand, ShoppingBag, X } from 'lucide-react';
import AppImage from '@/components/AppImage';

interface GalleryImage {
  url: string;
  altText?: string | null;
}

interface ImageGalleryProps {
  images: GalleryImage[];
  productName: string;
  /** Optional overlay content (badges) pinned to the top-left of the main image. */
  badges?: ReactNode;
}

export default function ImageGallery({ images, productName, badges }: ImageGalleryProps) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const touchX = useRef<number | null>(null);

  const count = images.length;
  const go = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i + dir + count) % count),
    [count]
  );

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [zoomed, go]);

  if (count === 0) {
    return (
      <div className="aspect-[4/5] lg:aspect-square bg-[#FAF8F5] rounded-2xl border border-[#E9DED2]/60 flex items-center justify-center">
        <ShoppingBag className="w-20 h-20 text-gray-300" aria-hidden="true" />
      </div>
    );
  }

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current == null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 48) go(dx < 0 ? 1 : -1);
  };

  const thumb = (img: GalleryImage, i: number, size: string) => (
    <button
      key={i}
      onClick={() => setIndex(i)}
      aria-label={`View image ${i + 1} of ${count}`}
      aria-current={i === index}
      className={`relative flex-shrink-0 rounded-xl overflow-hidden border bg-white transition-all ${
        i === index ? 'border-[#252525] ring-1 ring-[#252525]' : 'border-[#E9DED2]/70 hover:border-[#C5A88D]'
      } ${size}`}
    >
      <AppImage
        src={img.url}
        alt={img.altText || `${productName} ${i + 1}`}
        className="w-full h-full object-contain"
        fill
        sizes="96px"
        loading="lazy"
      />
    </button>
  );

  return (
    <div className="space-y-3 lg:space-y-0 lg:flex lg:gap-4">
      {/* Desktop thumbnails (vertical rail) */}
      {count > 1 && (
        <div className="hidden lg:flex lg:flex-col gap-3 order-2 lg:order-1 lg:w-20 flex-shrink-0">
          {images.map((img, i) => thumb(img, i, 'w-20 h-20'))}
        </div>
      )}

      <div className="relative order-1 lg:order-2 flex-1 min-w-0">
        <div
          className="relative aspect-[4/5] lg:aspect-square bg-[#FAF8F5] rounded-2xl border border-[#E9DED2]/60 overflow-hidden touch-pan-y select-none"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label={`Zoom product image ${index + 1} of ${count}`}
            className="absolute inset-0 w-full h-full cursor-zoom-in"
          >
            <AppImage
              src={images[index].url}
              alt={images[index].altText || `${productName} ${index + 1}`}
              className="w-full h-full object-contain"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              priority={index === 0}
            />
          </button>

          {badges && <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5 z-10 pointer-events-none">{badges}</div>}

          {/* Counter */}
          {count > 1 && (
            <span className="absolute bottom-3 left-3 z-10 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur text-white text-[11px] font-medium tracking-wide">
              {index + 1} / {count}
            </span>
          )}

          {/* Expand */}
          <span className="absolute bottom-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 backdrop-blur shadow flex items-center justify-center text-[#252525]">
            <Expand className="w-4 h-4" aria-hidden="true" />
          </span>

          {/* Prev / next (desktop + touch fallback) */}
          {count > 1 && (
            <>
              <button
                onClick={() => go(-1)}
                aria-label="Previous image"
                className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 backdrop-blur shadow items-center justify-center text-[#252525] hover:bg-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => go(1)}
                aria-label="Next image"
                className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 backdrop-blur shadow items-center justify-center text-[#252525] hover:bg-white transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Mobile thumbnails (horizontal scroll) */}
        {count > 1 && (
          <div className="flex gap-2.5 overflow-x-auto pb-1 snap-x [scrollbar-width:none] lg:hidden">
            {images.map((img, i) => thumb(img, i, 'w-16 h-16 snap-start'))}
          </div>
        )}
      </div>

      {/* Fullscreen zoom */}
      {zoomed && (
        <div
          className="fixed inset-0 z-[95] bg-black/95 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} image viewer`}
          onClick={() => setZoomed(false)}
        >
          <button
            onClick={() => setZoomed(false)}
            aria-label="Close image viewer"
            className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          {count > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); go(-1); }}
                aria-label="Previous image"
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); go(1); }}
                aria-label="Next image"
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
          <div className="relative w-[92vw] h-[82vh]" onClick={(e) => e.stopPropagation()}>
            <AppImage
              src={images[index].url}
              alt={images[index].altText || `${productName} ${index + 1}`}
              className="object-contain"
              fill
              sizes="100vw"
            />
          </div>
          {count > 1 && (
            <span className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-white/10 text-white text-xs font-medium">
              {index + 1} / {count}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
