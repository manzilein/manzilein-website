"use client";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/app/lib/api/axios";
import type { ProductListItem } from "@/types/product";

interface FetchProductsResponse {
    success: boolean;
    count: number;
    data: ProductListItem[];
}

// Shared key so other code can invalidate it, e.g.
// queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY })
export const PRODUCTS_QUERY_KEY = ["products"] as const;

export const fetchProducts = async (): Promise<ProductListItem[]> => {
    const { data } = await apiClient.get<FetchProductsResponse>(
        "/product/fetchProducts"
    );
    return data.data;
};

// Same return shape as the old custom hook, so existing pages keep working
export function useProducts() {
    const query = useQuery({
        queryKey: PRODUCTS_QUERY_KEY,
        queryFn: fetchProducts,
    });

    return {
        products: query.data ?? [],
        loading: query.isPending,
        error: query.isError
            ? query.error instanceof Error
                ? query.error.message
                : "Failed to load products."
            : undefined,
        reload: () => {
            void query.refetch();
        },
        isFetching: query.isFetching,
    };
}
