'use client';

import { useState } from 'react';
import { ZoomIn, X, ShoppingBag } from 'lucide-react';
import PinHotspots, { PinHotspot, PinHotspotProduct } from './PinHotspots';
import AppImage from '@/components/AppImage';

interface Image {
  url: string;
  altText?: string | null;
}

interface PinDetailGalleryProps {
  images: Image[];
  title: string;
  hotspots?: PinHotspot[];
  hotspotProducts?: PinHotspotProduct[];
}

export default function PinDetailGallery({ images, title, hotspots = [], hotspotProducts = [] }: PinDetailGalleryProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  if (images.length === 0) {
    return (
      <div className="aspect-[4/5] bg-[#E9DED2]/40 rounded-2xl flex items-center justify-center">
        <ShoppingBag className="w-24 h-24 text-gray-300" />
      </div>
    );
  }

  const showHotspots = selectedImage === 0 && hotspots.length > 0;

  return (
    <div className="space-y-4">
      <div className="relative">
        {showHotspots ? (
          <PinHotspots
            imageUrl={images[0].url}
            imageAlt={`${title} ${selectedImage + 1}`}
            hotspots={hotspots}
            products={hotspotProducts}
          />
        ) : (
          <button
            type="button"
            onClick={() => setIsZoomed(true)}
            className="relative w-full aspect-[4/5] bg-[#E9DED2]/40 rounded-2xl overflow-hidden group cursor-zoom-in"
            aria-label="Zoom image"
          >
            <AppImage
              src={images[selectedImage].url}
              alt={`${title} ${selectedImage + 1}`}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
             fill sizes="100vw" />
            <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="bg-black/50 text-white p-2 rounded-full">
                <ZoomIn className="w-5 h-5" />
              </div>
            </div>
          </button>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none]">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => setSelectedImage(index)}
              className={`relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden transition-all ${
                selectedImage === index ? 'ring-2 ring-[#E60023] ring-offset-2' : 'opacity-70 hover:opacity-100'
              }`}
              aria-label={`View image ${index + 1}`}
            >
              <AppImage src={image.url} alt={`${title} ${index + 1}`} className="w-full h-full object-cover"  fill sizes="100vw" />
            </button>
          ))}
        </div>
      )}

      {isZoomed && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setIsZoomed(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsZoomed(false);
            }}
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white p-2 rounded-full transition-colors"
            aria-label="Close preview"
          >
            <X className="w-6 h-6" />
          </button>
          <AppImage
            src={images[selectedImage].url}
            alt={`${title} ${selectedImage + 1}`}
            className="object-contain"
            onClick={(e) => e.stopPropagation()}
            fill
            sizes="100vw"
          />
        </div>
      )}
    </div>
  );
}
