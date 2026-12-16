import { useMutation } from "@tanstack/react-query";
const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

async function deleteProduct(id: string) {
    const res = await fetch(`${API}/product/deleteProduct/${id}`, {
        method: "DELETE",
        credentials: "include", // sends your auth cookie; swap for an Authorization header if you use tokens
    });

    const json = await res.json().catch(() => null);

    if (!res.ok) {
        throw new Error(json?.message ?? json?.error ?? "Failed to delete product.");
    }
    return json;
}

export function useDeleteProduct() {
    return useMutation({ mutationFn: deleteProduct });
}