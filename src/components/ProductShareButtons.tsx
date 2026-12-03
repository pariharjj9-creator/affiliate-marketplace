'use client';

import { useState } from 'react';
import { Share2, Check } from 'lucide-react';

interface ProductShareButtonsProps {
  name: string;
  url: string;
  image?: string | null;
  description?: string | null;
}

export default function ProductShareButtons({ name, url, image, description }: ProductShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const data = { title: name, text: description || name, url };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch {
        /* fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  const pinterestShare = () => {
    const params = new URLSearchParams({ url, description: name });
    if (image) params.set('media', image);
    window.open(`https://www.pinterest.com/pin/create/button/?${params.toString()}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <button
        onClick={share}
        className="flex items-center justify-center gap-2 px-6 py-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
      >
        {copied ? <Check className="w-5 h-5 text-green-600" /> : <Share2 className="w-5 h-5" />}
        {copied ? 'Copied' : 'Share'}
      </button>
      <button
        onClick={pinterestShare}
        className="flex items-center justify-center gap-2 px-6 py-4 bg-[#E60023] text-white rounded-lg hover:bg-[#ad081b] transition-colors font-medium"
        aria-label="Share to Pinterest"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.48 2 12c0 4.08 2.45 7.6 5.96 9.14-.08-.78-.16-1.98.03-2.83.17-.73 1.12-4.65 1.12-4.65s-.29-.58-.29-1.43c0-1.34.78-2.34 1.75-2.34.82 0 1.22.62 1.22 1.36 0 .83-.53 2.07-.8 3.22-.23.97.48 1.76 1.43 1.76 1.72 0 3.04-1.81 3.04-4.43 0-2.32-1.67-3.94-4.05-3.94-2.76 0-4.38 2.07-4.38 4.21 0 .83.32 1.73.72 2.22.08.1.09.18.07.28-.08.32-.25 1.03-.29 1.17-.05.2-.16.24-.37.15-1.38-.64-2.24-2.66-2.24-4.28 0-3.49 2.54-6.7 7.32-6.7 3.84 0 6.83 2.74 6.83 6.4 0 3.82-2.41 6.89-5.75 6.89-1.12 0-2.18-.58-2.54-1.27l-.69 2.63c-.25.96-.92 2.17-1.37 2.91.96.3 1.98.46 3.04.46 5.52 0 10-4.48 10-10S17.52 2 12 2z" />
        </svg>
        Pin it
      </button>
    </>
  );
}
