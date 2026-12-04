'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import AppImage from '@/components/AppImage';

export interface HeroSlide {
  id: string;
  title: string;
  subtitle?: string | null;
  image?: string | null;
  mobileImage?: string | null;
  link?: string | null;
  ctaText?: string | null;
}

interface HeroSliderProps {
  slides: HeroSlide[];
}

export default function HeroSlider({ slides }: HeroSliderProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [slides.length]);

  if (slides.length === 0) return null;

  return (
    <div className="relative w-full overflow-hidden bg-[#252525]">
      <div
        className="flex transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {slides.map((slide, slideIndex) => (
          <div key={slide.id} className="w-full flex-shrink-0 relative">
            {slide.image && (
              <AppImage
                src={slide.image}
                alt={slide.title}
                className="absolute inset-0 w-full h-full object-cover"
               fill sizes="100vw"
                priority={slideIndex === 0} />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#252525]/95 via-[#252525]/70 to-[#252525]/30" />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
              <div className="max-w-xl">
                {slideIndex === 0 ? (
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-serif text-white mb-4">
                    {slide.title}
                  </h1>
                ) : (
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-serif text-white mb-4">
                    {slide.title}
                  </h2>
                )}
                {slide.subtitle && (
                  <p className="text-base sm:text-lg text-gray-200 mb-8">{slide.subtitle}</p>
                )}
                {slide.link && (
                  <Link
                    href={slide.link}
                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C5A88D] text-[#252525] rounded-lg hover:bg-[#A98B6D] hover:text-white transition-colors font-medium"
                  >
                    {slide.ctaText || 'Shop Now'}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
          {slides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              className="w-6 h-6 flex items-center justify-center"
            >
              <span
                className={`block rounded-full transition-all ${
                  i === index ? 'bg-[#C5A88D] w-6 h-2.5' : 'bg-white/50 hover:bg-white/80 w-2.5 h-2.5'
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
