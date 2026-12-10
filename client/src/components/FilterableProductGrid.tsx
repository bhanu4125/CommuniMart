import React, { useEffect, useMemo, useState } from 'react';
import { IProduct } from '../types';
import {
  CatalogUrlFilters,
  parseCatalogFilters,
  serializeCatalogFilters
} from '../lib/catalogQueryParams';
import { ProductCard } from './ProductCard';

interface FilterableProductGridProps {
  products: IProduct[];
  categories: string[];
  onSelectProduct: (product: IProduct) => void;
  onOpenChat: (product: IProduct) => void;
}

export const FilterableProductGrid: React.FC<FilterableProductGridProps> = ({
  products,
  categories,
  onSelectProduct,
  onOpenChat
}) => {
  const [filters, setFilters] = useState<CatalogUrlFilters>(() =>
    typeof window !== 'undefined'
      ? parseCatalogFilters(window.location.search)
      : { category: 'All', minPrice: '', maxPrice: '' }
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const nextSearch = serializeCatalogFilters(filters);
    const nextUrl = `${window.location.pathname}${nextSearch}`;
    window.history.replaceState(null, '', nextUrl);
  }, [filters]);

  const filteredProducts = useMemo(() => {
    const min = filters.minPrice ? Number(filters.minPrice) : null;
    const max = filters.maxPrice ? Number(filters.maxPrice) : null;

    return products.filter((item) => {
      if (filters.category !== 'All' && item.category !== filters.category) return false;
      if (min !== null && Number.isFinite(min) && item.price < min) return false;
      if (max !== null && Number.isFinite(max) && item.price > max) return false;
      return true;
    });
  }, [products, filters]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Filter by category"
          value={filters.category}
          onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
          className="text-xs px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 font-semibold"
        >
          <option value="All">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="number"
          min={0}
          placeholder="Min ₹"
          value={filters.minPrice}
          onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
          className="w-24 text-xs px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
        />

        <input
          type="number"
          min={0}
          placeholder="Max ₹"
          value={filters.maxPrice}
          onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
          className="w-24 text-xs px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredProducts.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            onSelect={onSelectProduct}
            onOpenChat={onOpenChat}
          />
        ))}
      </div>
    </div>
  );
};
