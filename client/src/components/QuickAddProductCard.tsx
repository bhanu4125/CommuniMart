import React from 'react';
import { Plus, MapPin, AlertTriangle } from 'lucide-react';
import { IProduct } from '../types';
import { formatINR } from '../lib/utils';

interface QuickAddProductCardProps {
  product: IProduct & { stock?: number };
  onSelect: (product: IProduct) => void;
  onQuickAdd: (product: IProduct) => void;
}

export const QuickAddProductCard: React.FC<QuickAddProductCardProps> = ({
  product,
  onSelect,
  onQuickAdd
}) => {
  const stock = typeof product.stock === 'number' ? product.stock : product.available ? 1 : 0;
  const isOutOfStock = !product.available || stock <= 0;
  const isLowStock = !isOutOfStock && stock <= 2;

  return (
    <div
      onClick={() => onSelect(product)}
      className="glass-card rounded-2xl overflow-hidden cursor-pointer group flex flex-col justify-between transition hover:shadow-glass-hover"
    >
      <div>
        <div className="relative aspect-[4/3] bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
          <img
            src={
              product.images[0] ||
              'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?w=600'
            }
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-800/90 text-white backdrop-blur-sm">
              {product.listingMode === 'giveaway'
                ? 'Free'
                : product.listingMode === 'rent'
                  ? `${formatINR(product.price)}/${product.rentDuration || 'day'}`
                  : formatINR(product.price)}
            </span>

            {isOutOfStock ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-600 text-white">
                Out of Stock
              </span>
            ) : isLowStock ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-zinc-950">
                <AlertTriangle className="w-3 h-3" />
                Only {stock} left
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
                In Stock
              </span>
            )}
          </div>
        </div>

        <div className="p-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-zinc-500">
            <span className="font-semibold text-teal-700 dark:text-teal-400 truncate">
              {product.category}
            </span>
            <span className="inline-flex items-center gap-0.5 font-medium">
              <MapPin className="w-3 h-3 text-teal-600" />
              {product.block}
            </span>
          </div>
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1">
            {product.title}
          </h3>
          <p className="text-xs text-zinc-500 line-clamp-2">{product.description}</p>
        </div>
      </div>

      <div className="px-3.5 pb-3.5 pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
        <span className="text-[11px] font-medium text-zinc-500 truncate">
          {product.seller?.name || 'Verified Neighbor'}
        </span>
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={(e) => {
            e.stopPropagation();
            onQuickAdd(product);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-[11px] font-bold transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>
    </div>
  );
};
