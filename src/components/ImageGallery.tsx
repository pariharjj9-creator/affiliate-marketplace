'use client';

import { useState } from 'react';
import { ZoomIn, X, ShoppingBag } from 'lucide-react';

interface Image {
  url: string;
  altText?: string | null;
}

interface ImageGalleryProps {
  images: Image[];
  productName: string;
}

export default function ImageGallery({ images, productName }: ImageGalleryProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  if (images.length === 0) {
    return (
      <div className="aspect-square bg-white rounded-xl overflow-hidden shadow-sm">
        <div className="w-full h-full flex items-center justify-center bg-gray-100">
          <ShoppingBag className="w-24 h-24 text-gray-400" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="aspect-square bg-white rounded-xl overflow-hidden shadow-sm relative group cursor-zoom-in" onClick={() => setIsZoomed(true)}>
        <img
          src={images[selectedImage].url}
          alt={`${productName} ${selectedImage + 1}`}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="bg-black/50 text-white p-2 rounded-full">
            <ZoomIn className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-4">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => setSelectedImage(index)}
              className={`aspect-square bg-white rounded-lg overflow-hidden shadow-sm transition-all ${
                selectedImage === index ? 'ring-2 ring-[#233D35]' : 'hover:shadow-md'
              }`}
            >
              <img
                src={image.url}
                alt={`${productName} ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Zoom Modal */}
      {isZoomed && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setIsZoomed(false)}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsZoomed(false);
            }}
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white p-2 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={images[selectedImage].url}
            alt={`${productName} ${selectedImage + 1}`}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
