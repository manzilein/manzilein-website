// hooks/useProduct.ts
"use client";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import apiClient from "@/app/lib/api/axios";
import type { ProductDetail } from "@/types/product";

interface FetchProductResponse {
    success: boolean;
    data: ProductDetail;
}

export const productQueryKey = (id: string) => ["products", id] as const;

export const fetchProductById = async (id: string): Promise<ProductDetail> => {
    // Must match the route you mounted for getProductById
    const { data } = await apiClient.get<FetchProductResponse>(
        `/product/getProductById/${id}`
    );
    return data.data;
};

export function useProduct(id?: string) {
    const query = useQuery({
        queryKey: productQueryKey(id ?? ""),
        queryFn: () => fetchProductById(id as string),
        enabled: !!id,
        // no point retrying a 404
        retry: (count, err) =>
            axios.isAxiosError(err) && err.response?.status === 404 ? false : count < 2,
    });

    const notFound =
        query.isError &&
        axios.isAxiosError(query.error) &&
        query.error.response?.status === 404;

    return {
        product: query.data,
        loading: query.isPending,
        notFound,
        error: query.isError && !notFound
            ? query.error instanceof Error
                ? query.error.message
                : "Failed to load product."
            : undefined,
        reload: () => {
            void query.refetch();
        },
    };
}