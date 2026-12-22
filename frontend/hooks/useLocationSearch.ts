"use client";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import apiClient from "@/app/lib/api/axios";

// Must match where locationRouter is mounted in your Express app.
const LOCATION_SEARCH_PATH = "/location/search";

export type SearchLocationType = "state" | "city" | "spot";

export interface SearchLocation {
    id: string;
    name: string;
    type: SearchLocationType;
    parent: string | null; // state name for a city, "City, State" for a spot
}

interface LocationSearchResponse {
    success: boolean;
    data: SearchLocation[];
}

export function useDebouncedValue<T>(value: T, delay = 300): T {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const t = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(t);
    }, [value, delay]);
    return debounced;
}

// Destination autocomplete. `text` is the raw input value; the request only
// fires once the user has paused typing for ~300ms.
export function useLocationSearch(text: string) {
    const trimmed = text.trim();
    const debounced = useDebouncedValue(trimmed, 300);

    const q = useQuery({
        // Starts with "locations" so existing location invalidations refresh it too
        queryKey: ["locations", "search", debounced],
        queryFn: async ({ signal }) => {
            const { data } = await apiClient.get<LocationSearchResponse>(LOCATION_SEARCH_PATH, {
                params: { q: debounced },
                signal,
            });
            return data.data;
        },
        enabled: debounced.length > 0,
        staleTime: 60_000,
        placeholderData: keepPreviousData,
    });

    return {
        options: trimmed ? (q.data ?? []) : [],
        // true while the user is still typing OR the request is in flight
        searching: trimmed.length > 0 && (trimmed !== debounced || q.isFetching),
        error: q.isError,
    };
}
