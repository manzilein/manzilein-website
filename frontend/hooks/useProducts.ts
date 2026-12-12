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
    // console.log(data);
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

export const QUICK_GETAWAYS_QUERY_KEY = ["products", "quick-getaways"] as const;

export const fetchQuickGetaways = async (): Promise<ProductListItem[]> => {
    const { data } = await apiClient.get<FetchProductsResponse>("/product/fetchQuickGetaways");
    return data.data;
};

export function useQuickGetaways() {
    const query = useQuery({
        queryKey: QUICK_GETAWAYS_QUERY_KEY,
        queryFn: fetchQuickGetaways,
    });

    return {
        products: query.data ?? [],
        loading: query.isPending,
        error: query.isError
            ? query.error instanceof Error ? query.error.message : "Failed to load quick getaways."
            : undefined,
        reload: () => { void query.refetch(); },
    };
}

// add at the bottom of hooks/useProducts.ts

export type ProductSource = "products" | "quick-getaways";

export function useSectionProducts(source?: ProductSource) {
    // Both queries are declared (hooks can't be conditional),
    // but `enabled` makes only the matching one fetch.
    const all = useQuery({
        queryKey: PRODUCTS_QUERY_KEY,
        queryFn: fetchProducts,
        enabled: source === "products",
    });
    const quick = useQuery({
        queryKey: QUICK_GETAWAYS_QUERY_KEY,
        queryFn: fetchQuickGetaways,
        enabled: source === "quick-getaways",
    });

    const q = source === "quick-getaways" ? quick : all;

    return {
        products: q.data ?? [],
        loading: source ? q.isPending : false,
        error: q.isError
            ? q.error instanceof Error
                ? q.error.message
                : "Failed to load trips."
            : undefined,
        reload: () => {
            void q.refetch();
        },
    };
}