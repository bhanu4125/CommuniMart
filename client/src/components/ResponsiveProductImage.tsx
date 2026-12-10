import React, { useMemo, useState } from 'react';

interface ResponsiveProductImageProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  widths?: number[];
  fallbackSrc?: string;
}

const DEFAULT_FALLBACK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#64748b" font-family="sans-serif" font-size="16">CommuniMart</text></svg>'
  );

function buildCloudinarySrcSet(url: string, widths: number[]): string | undefined {
  if (!url.includes('/upload/')) return undefined;
  return widths
    .map((width) => `${url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`)} ${width}w`)
    .join(', ');
}

export const ResponsiveProductImage: React.FC<ResponsiveProductImageProps> = ({
  src,
  alt,
  className = 'h-full w-full object-cover',
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  widths = [320, 640, 960],
  fallbackSrc = DEFAULT_FALLBACK
}) => {
  const [errored, setErrored] = useState(false);

  const srcSet = useMemo(() => {
    if (errored || !src) return undefined;
    return buildCloudinarySrcSet(src, widths);
  }, [src, widths, errored]);

  return (
    <img
      src={errored || !src ? fallbackSrc : src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setErrored(true)}
      className={className}
    />
  );
};

export default ResponsiveProductImage;
