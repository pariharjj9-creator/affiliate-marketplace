import Image, { type ImageProps } from 'next/image';
import type { CSSProperties } from 'react';

const OPTIMIZABLE_HOSTS = ['res.cloudinary.com'];

function canOptimize(src: string): boolean {
  if (src.startsWith('/') || src.startsWith('data:')) return true;
  try {
    const host = new URL(src).hostname;
    return OPTIMIZABLE_HOSTS.includes(host);
  } catch {
    return false;
  }
}

type AppImageProps = Omit<ImageProps, 'fill' | 'sizes' | 'unoptimized'> & {
  fill?: boolean;
  sizes?: string;
};

/**
 * Drop-in replacement for <img> that uses next/image.
 * Local assets and trusted hosts (Cloudinary) go through the Next.js
 * optimizer; arbitrary affiliate/external merchant hosts fall back to
 * unoptimized rendering so nothing breaks.
 * Use `fill` inside a positioned, aspect-sized parent for cover crops.
 */
export default function AppImage({
  alt = '',
  fill = false,
  sizes = '100vw',
  style,
  src,
  ...rest
}: AppImageProps) {
  const imageStyle: CSSProperties = { ...(style || {}), ...(fill ? {} : { width: '100%', height: 'auto' }) };
  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      sizes={sizes}
      unoptimized={!canOptimize(String(src))}
      style={imageStyle}
      {...rest}
    />
  );
}
