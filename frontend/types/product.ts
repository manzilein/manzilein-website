export interface Product {
    id: string;
    title: string;
    subtitle?: string;
    description: string;
    heroImage: string;
    durationDays: number;
    packagePrice: number;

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