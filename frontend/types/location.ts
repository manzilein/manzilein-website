export interface Meta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ListResponse<T> {
    success: boolean;
    data: T[];
    meta: Meta;
}

export interface ItemResponse<T> {
    success: boolean;
    data: T;
}

interface Ref {
    id: string;
    name: string;
    slug: string;
}

interface BaseItem {
    id: string;
    name: string;
    slug: string;
    image: string | null;
    description: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface State extends BaseItem {
    _count?: { cities: number; products: number };
}

export interface City extends BaseItem {
    stateId: string;
    state?: Ref;
    _count?: { spots: number; products: number };
}

export interface TouristSpot extends BaseItem {
    cityId: string;
    city?: Ref & { state: Ref };
    _count?: { products: number };
}

export type LocationItem = State | City | TouristSpot;

export interface Option {
    id: string;
    name: string;
}