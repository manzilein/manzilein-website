export interface Product {
    id: string;
    title: string;
    subtitle?: string;
    description: string;
    heroImage: string;
    durationDays: number;
    packagePrice: number;

    gallery?: {
        photo1: string;
        photo2: string;
        photo3: string;
        photo4?: string | null;
    } | null;

    itineraryDays: {
        id: string;
        dayNumber: number;
        image?: string;
        description: string;
    }[];

    departures: {
        id: string;
        startDate: Date | string;
        endDate: Date | string;
        totalSeats: number;
        availableSeats: number;
    }[];

    inclusions: {
        id: string;
        category: "FOOD" | "TRANSPORT" | "TAX" | "FEES" | "OTHER";
        title: string;
        description: string;
    }[];
}

// Shape returned by GET /product/fetchProducts (list view, no nested relations)
export interface ProductListItem {
    id: string;
    title: string;
    subtitle?: string | null;
    heroImage: string;
    durationDays: number;
    packagePrice: number;
    images: string[]; // slider photos (falls back to [heroImage])
    createdAt: string;
    updatedAt: string;
}