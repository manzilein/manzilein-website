import { isAxiosError } from "axios";
import apiClient from "./axios";
import type { LocationKind } from "../locationConfig";
import type { ItemResponse, ListResponse, LocationItem } from "@/types/location";

// Must match where the backend router is mounted (your products use /product/...).
const BASE = "/location";

const multipart = { headers: { "Content-Type": "multipart/form-data" } };

export type ListParams = Record<string, string | number | undefined>;

export const locationApi = {
    list: (kind: LocationKind, params: ListParams = {}) =>
        apiClient
            .get<ListResponse<LocationItem>>(`${BASE}/${kind}`, { params })
            .then((r) => r.data),

    get: (kind: LocationKind, id: string) =>
        apiClient
            .get<ItemResponse<LocationItem>>(`${BASE}/${kind}/${id}`)
            .then((r) => r.data.data),

    create: (kind: LocationKind, data: FormData) =>
        apiClient.post<ItemResponse<LocationItem>>(`${BASE}/${kind}`, data, multipart),

    update: (kind: LocationKind, id: string, data: FormData) =>
        apiClient.patch<ItemResponse<LocationItem>>(`${BASE}/${kind}/${id}`, data, multipart),

    remove: (kind: LocationKind, id: string) =>
        apiClient.delete(`${BASE}/${kind}/${id}`),
};

// Same idea as the helper in ProductForm, but reads both { message } and { error }.
export const getErrorMessage = (error: unknown): string => {
    if (isAxiosError(error)) {
        const data = error.response?.data;
        const serverMessage = data?.message ?? data?.error;
        if (serverMessage) return serverMessage;

        if (!error.response) {
            return "Cannot reach the server. Please check your connection.";
        }
        if (error.response.status === 413) {
            return "Image is too large. Please upload a smaller file.";
        }
        return "Something went wrong. Please try again.";
    }
    if (error instanceof Error) return error.message;
    return "Something went wrong. Please try again.";
};