/**
 * Product domain types — shared across components and hooks.
 * Kept in a dedicated file to avoid circular imports (architecture.mdc).
 */

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
}

export interface ProductsResponse {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ProductsQueryParams {
  search?: string;
  page?: number;
  pageSize?: number;
}
