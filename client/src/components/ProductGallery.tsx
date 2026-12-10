import React, { useState } from 'react';

interface ProductGalleryProps {
  images: string[];
  title: string;
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({ images, title }) => {
  const safeImages =
    images.length > 0
      ? images
      : ['https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?w=600'];
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <div className="space-y-2.5">
      <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/70 dark:border-zinc-700/70">
        <img
          src={safeImages[selectedIndex] || safeImages[0]}
          alt={`${title} photo ${selectedIndex + 1}`}
          className="w-full h-full object-cover"
        />
      </div>

      {safeImages.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {safeImages.map((src, idx) => (
            <button
              key={src + idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                selectedIndex === idx
                  ? 'border-teal-600 ring-2 ring-teal-500/20'
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={src}
                alt={`${title} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
