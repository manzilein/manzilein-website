// hooks/useToggleQuickGetaway.ts
"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/app/lib/api/axios";
import { PRODUCTS_QUERY_KEY } from "./useProducts";

export function useToggleQuickGetaway() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, isQuickGetaway }: { id: string; isQuickGetaway: boolean }) =>
            apiClient.patch(`/product/quickGetaway/${id}`, { isQuickGetaway }),
        onSuccess: () => qc.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY }),
    });
}