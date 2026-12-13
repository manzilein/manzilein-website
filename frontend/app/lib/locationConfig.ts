import type { City, LocationItem, TouristSpot } from "@/types/location";

// Same value is used in the URL (?type=cities, /locations/cities/:id/edit) and the API path.
export type LocationKind = "states" | "cities" | "tourist-spots";

export const LOCATION_KINDS: LocationKind[] = ["states", "cities", "tourist-spots"];

export const isLocationKind = (v: unknown): v is LocationKind =>
    typeof v === "string" && (LOCATION_KINDS as string[]).includes(v);

export const parseKind = (v?: string): LocationKind =>
    isLocationKind(v) ? v : "states";

interface Meta {
    plural: string;
    singular: string;
    // the record this kind belongs to (city -> state, spot -> city)
    parent?: { kind: LocationKind; field: "stateId" | "cityId"; label: string };
}

export const LOCATION_META: Record<LocationKind, Meta> = {
    states: { plural: "States", singular: "State" },
    cities: {
        plural: "Cities",
        singular: "City",
        parent: { kind: "states", field: "stateId", label: "State" },
    },
    "tourist-spots": {
        plural: "Tourist spots",
        singular: "Tourist spot",
        parent: { kind: "cities", field: "cityId", label: "City" },
    },
};

export const getParentId = (kind: LocationKind, item: LocationItem): string =>
    kind === "cities"
        ? (item as City).stateId
        : kind === "tourist-spots"
            ? (item as TouristSpot).cityId
            : "";