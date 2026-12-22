import type { Request, Response } from "express";
import prisma from "../config/sqlConnect.js";
import { getPagination, handleError } from "../services/haandleError.js";
import {
    departureWhere,
    locationWhere,
    parseSearchDates,
    type LocationType,
} from "../services/searchFilters.js";

type ProductWhere = NonNullable<Parameters<typeof prisma.product.findMany>[0]>["where"];

interface ResolvedLocation {
    id: string;
    name: string;
    type: LocationType;
    parent: string | null;
}

// Same fields getProductsByCity returns, so the existing product card works unchanged.
const productSelect = {
    id: true,
    title: true,
    subtitle: true,
    heroImage: true,
    durationDays: true,
    packagePrice: true,
    offerPrice: true,
    isQuickGetaway: true,
    gallery: { select: { photo1: true, photo2: true, photo3: true, photo4: true } },
} as const;

// A locationId can belong to a state, a city or a tourist spot (separate tables,
// UUID keys), so look it up in all three at once by primary key.
async function resolveLocation(id: string): Promise<ResolvedLocation | null> {
    const [state, city, spot] = await Promise.all([
        prisma.state.findUnique({ where: { id }, select: { id: true, name: true } }),
        prisma.city.findUnique({
            where: { id },
            select: { id: true, name: true, state: { select: { name: true } } },
        }),
        prisma.touristSpot.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                city: { select: { name: true, state: { select: { name: true } } } },
            },
        }),
    ]);

    if (state) return { id: state.id, name: state.name, type: "state", parent: null };
    if (city) return { id: city.id, name: city.name, type: "city", parent: city.state.name };
    if (spot) {
        return {
            id: spot.id,
            name: spot.name,
            type: "spot",
            parent: `${spot.city.name}, ${spot.city.state.name}`,
        };
    }
    return null;
}

// GET /product/search?locationId=&from=&to=&when=&page=&limit=
export const searchProducts = async (req: Request, res: Response) => {
    try {
        const rawLocation = req.query.locationId;
        if (rawLocation !== undefined && (typeof rawLocation !== "string" || rawLocation.length > 64)) {
            return res.status(400).json({ success: false, message: "locationId is invalid" });
        }
        const locationId = typeof rawLocation === "string" && rawLocation.trim() ? rawLocation.trim() : undefined;

        const dates = parseSearchDates(req.query);
        if (!dates.ok) {
            return res.status(400).json({ success: false, message: dates.message });
        }

        let location: ResolvedLocation | null = null;
        if (locationId) {
            location = await resolveLocation(locationId);
            if (!location) {
                return res.status(404).json({ success: false, message: "Destination not found" });
            }
        }

        const where: ProductWhere = {
            AND: [
                ...(location ? [locationWhere(location.type, location.id)] : []),
                ...(dates.range ? [departureWhere(dates.range)] : []),
            ],
        };

        const { page, limit, skip } = getPagination(req.query);

        const [items, total] = await Promise.all([
            prisma.product.findMany({
                where,
                skip,
                take: limit,
                orderBy: [{ createdAt: "desc" }, { id: "asc" }], // stable order across pages
                select: productSelect,
            }),
            prisma.product.count({ where }),
        ]);

        const data = items.map(({ gallery, packagePrice, offerPrice, ...rest }) => ({
            ...rest,
            packagePrice: Number(packagePrice), // Decimal -> number
            offerPrice: offerPrice == null ? null : Number(offerPrice),
            images: gallery
                ? [gallery.photo1, gallery.photo2, gallery.photo3, gallery.photo4].filter(Boolean)
                : [],
        }));

        return res.json({
            success: true,
            data,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
            // Echoed back so the results page can label the filters without extra requests
            filters: { location, from: dates.from, to: dates.to },
        });
    } catch (err) {
        return handleError(res, err, "Product");
    }
};
