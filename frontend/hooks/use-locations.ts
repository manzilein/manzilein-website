import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import { getErrorMessage, locationApi, type ListParams } from "@/app/lib/api/location";
import type { LocationKind } from "@/app/lib/locationConfig";
import type { LocationItem, Option } from "@/types/location";
import { isAxiosError } from "axios";

// Every location query starts with "locations", so one invalidate refreshes lists,
// counts and dropdown options after any create / edit / delete.
const ALL = ["locations"] as const;

// List for the manage page. Same return shape as useProducts.
export function useLocations(kind: LocationKind, params: ListParams) {
    const q = useQuery({
        queryKey: [...ALL, kind, "list", params],
        queryFn: () => locationApi.list(kind, params),
        placeholderData: keepPreviousData, // keep old rows while the next page loads
    });

    return {
        items: q.data?.data ?? [],
        meta: q.data?.meta,
        loading: q.isPending,
        fetching: q.isFetching,
        error: q.error ? getErrorMessage(q.error) : undefined,
        reload: () => void q.refetch(),
    };
}

// Single record for the edit page.
export function useLocation(kind: LocationKind, id: string) {
    const q = useQuery({
        queryKey: [...ALL, kind, "detail", id],
        queryFn: () => locationApi.get(kind, id),
    });

    return {
        location: q.data,
        loading: q.isPending,
        error: q.error ? getErrorMessage(q.error) : undefined,
        reload: () => void q.refetch(),
    };
}

const toOption = (i: LocationItem): Option => ({
    id: i.id,
    name: "state" in i && i.state ? `${i.name}, ${i.state.name}` : i.name,
});

// Dropdown options (states for a city, cities for a spot). Backend caps limit at 100.
export function useLocationOptions(kind?: LocationKind): Option[] {
    const q = useQuery({
        queryKey: [...ALL, kind, "options"],
        queryFn: async () => (await locationApi.list(kind!, { limit: 100 })).data.map(toOption),
        enabled: !!kind,
    });
    return q.data ?? [];
}

// Create (no id) or update (id).
export function useSaveLocation(kind: LocationKind, id?: string) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: FormData) =>
            id ? locationApi.update(kind, id, data) : locationApi.create(kind, data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ALL }),
    });
}

export function useDeleteLocation(kind: LocationKind) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => locationApi.remove(kind, id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ALL }),
    });
}


export function useStateCities(stateSlug: string) {
    const q = useQuery({
        queryKey: [...ALL, "states", stateSlug, "cities"],
        queryFn: () => locationApi.citiesByState(stateSlug),
    });

    return {
        items: q.data ?? [],
        loading: q.isPending,
        error: q.error ? getErrorMessage(q.error) : undefined,
        reload: () => void q.refetch(),
    };
}

export function useCityProducts(stateSlug: string, citySlug: string) {
    const q = useQuery({
        queryKey: [...ALL, "states", stateSlug, "cities", citySlug, "products"],
        queryFn: () => locationApi.cityProducts(stateSlug, citySlug),
        // A 404 won't fix itself, so don't retry it
        retry: (count, err) => !(isAxiosError(err) && err.response?.status === 404) && count < 3,
    });

    return {
        city: q.data?.city,
        products: q.data?.products ?? [],
        loading: q.isPending,
        notFound: isAxiosError(q.error) && q.error.response?.status === 404,
        error: q.error && !(isAxiosError(q.error) && q.error.response?.status === 404) ? getErrorMessage(q.error) : undefined,
        reload: () => void q.refetch(),
    };
}