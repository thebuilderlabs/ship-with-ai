/**
 * TanStack Query hook for products — handles caching, pagination, and
 * refetch logic in one place (data-fetching.mdc).
 */

import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ProductsResponse } from "./products-types";

const PAGE_SIZE = 20;

async function fetchProducts(
  page: number,
  search: string,
): Promise<ProductsResponse> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(PAGE_SIZE),
  });
  if (search.trim()) {
    params.set("search", search.trim());
  }
  const response = await api.get<ProductsResponse>(
    `/products?${params.toString()}`,
  );
  return response.data;
}

export function useProducts(search: string) {
  return useInfiniteQuery({
    // Include search in the key so the cache is per-query (data-fetching.mdc)
    queryKey: ["products", search] as const,
    queryFn: ({ pageParam }) => fetchProducts(pageParam, search),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,

    // Keep previous data visible while a new search loads
    placeholderData: (prev) => prev,

    // Stale after 30s — balances freshness with network efficiency
    staleTime: 30_000,
  });
}
