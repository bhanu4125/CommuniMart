export interface CatalogUrlFilters {
  category: string;
  minPrice: string;
  maxPrice: string;
}

export const parseCatalogFilters = (search: string): CatalogUrlFilters => {
  const params = new URLSearchParams(search);
  return {
    category: params.get('category') || 'All',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || ''
  };
};

export const serializeCatalogFilters = (filters: CatalogUrlFilters): string => {
  const params = new URLSearchParams();
  if (filters.category && filters.category !== 'All') {
    params.set('category', filters.category);
  }
  if (filters.minPrice.trim()) {
    params.set('minPrice', filters.minPrice.trim());
  }
  if (filters.maxPrice.trim()) {
    params.set('maxPrice', filters.maxPrice.trim());
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '';
};
