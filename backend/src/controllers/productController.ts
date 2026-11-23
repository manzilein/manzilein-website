// src/controllers/productController.ts
import type { Request, Response } from 'express';
import prisma from '../config/sqlConnect.js';
import crypto from 'crypto';
import { InclusionType, Prisma } from '@prisma/client';
import {
    uploadFileToCloudinary,
    deleteFromCloudinary,
} from '../services/cloudinary.js';

// ---------- Types ----------
interface DayInput {
    dayNumber: number;
    description: string;
    imageIndex: number | null; // index into files.dayImages, null = no image
}

interface DepartureInput {
    startDate: string;
    endDate: string;
    availableSeats: number;
    totalSeats: number;
}

interface InclusionInput {
    category: InclusionType;
    title: string;
    description?: string;
}

// multipart fields arrive as strings; JSON fields must be parsed
const parseJsonField = <T>(value: unknown, fallback: T): T => {
    if (value === undefined || value === null || value === '') return fallback;
    if (typeof value !== 'string') return value as T;
    return JSON.parse(value) as T;
};

const randomId = (prefix: string) =>
    `${prefix}-${crypto.randomBytes(16).toString('hex')}`;

export const createProduct = async (req: Request, res: Response) => {
    const uploadedPublicIds: string[] = [];

    try {
        const files = (req.files ?? {}) as {
            [fieldname: string]: Express.Multer.File[];
        };

        const { title, subtitle, description, durationDays, packagePrice } = req.body;
        console.log(req.body);

        // ---------- Parse JSON fields ----------
        let days: DayInput[];
        let departureDates: DepartureInput[];
        let inclusions: InclusionInput[];

        try {
            days = parseJsonField<DayInput[]>(req.body.days, []);
            departureDates = parseJsonField<DepartureInput[]>(req.body.departureDates, []);
            inclusions = parseJsonField<InclusionInput[]>(req.body.inclusions, []);
        } catch {
            return res.status(400).json({ error: 'Invalid JSON in days, departureDates or inclusions.' });
        }

        // ---------- Validate BEFORE uploading anything ----------
        if (!title || !subtitle || !description) {
            return res.status(400).json({ error: 'title, subtitle and description are required.' });
        }

        const duration = parseInt(durationDays, 10);
        if (Number.isNaN(duration) || duration <= 0) {
            return res.status(400).json({ error: 'durationDays must be a positive integer.' });
        }

        const price = parseFloat(packagePrice);
        if (Number.isNaN(price) || price < 0) {
            return res.status(400).json({ error: 'packagePrice must be a valid non-negative number.' });
        }

        const heroFile = files.heroImage?.[0];
        if (!heroFile) {
            return res.status(400).json({ error: 'Hero image is required.' });
        }

        const dayImageFiles = files.dayImages ?? [];

        for (const d of days) {
            if (d.imageIndex != null && !dayImageFiles[d.imageIndex]) {
                return res.status(400).json({
                    error: `Image missing for day ${d.dayNumber}.`,
                });
            }
        }

        const departureData = [];
        for (const dep of departureDates) {
            const start = new Date(dep.startDate);
            const end = new Date(dep.endDate);
            const total = Number(dep.totalSeats);
            const available = Number(dep.availableSeats);

            if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
                return res.status(400).json({ error: 'Invalid departure date.' });
            }
            if (end <= start) {
                return res.status(400).json({ error: 'Departure endDate must be after startDate.' });
            }
            if (!Number.isInteger(total) || !Number.isInteger(available) || total < 0 || available < 0 || available > total) {
                return res.status(400).json({ error: 'Invalid seat counts (availableSeats must be <= totalSeats).' });
            }

            departureData.push({
                startDate: start,
                endDate: end,
                totalSeats: total,
                availableSeats: available,
            });
        }

        const inclusionData = [];
        for (const inc of inclusions) {
            if (!inc.category || !inc.title) {
                return res.status(400).json({ error: 'Each inclusion needs a category and title.' });
            }
            inclusionData.push({
                category: inc.category,
                title: inc.title,
                description: inc.description ?? '',
            });
        }

        // ---------- Upload hero + day images in parallel ----------
        const upload = async (file: Express.Multer.File, folder: string) => {
            const result = await uploadFileToCloudinary(
                file.path,
                folder,
                randomId(file.fieldname),
            );
            uploadedPublicIds.push(result.public_id); // track for rollback
            return result;
        };
        console.log("Hii");
        const heroPromise = upload(heroFile, 'products/hero');
        console.log("Hii 2");
        const dayPromises = days.map((d) =>
            d.imageIndex != null
                ? upload(dayImageFiles[d.imageIndex]!, 'products/itinerary')
                : Promise.resolve(null),
        );
        console.log("Hii 3");

        const settled = await Promise.allSettled([heroPromise, ...dayPromises]);
        console.log("Hii 4");
        const failed = settled.find((s) => s.status === 'rejected') as PromiseRejectedResult | undefined;

        console.log("Hii 5");
        if (failed) throw failed.reason;
        console.log("Hii 6")
        const heroResult = (settled[0] as PromiseFulfilledResult<any>).value;
        console.log("HII 7");
        const itineraryData = days.map((d, i) => {
            const result = (settled[i + 1] as PromiseFulfilledResult<any>).value;
            return {
                dayNumber: d.dayNumber,
                description: d.description ?? '',
                image: result?.secure_url ?? null,
            };
        });
        console.log("Last Hii");
        // ---------- DB write (single nested create = atomic) ----------
        const newProduct = await prisma.product.create({
            data: {
                title,
                subtitle,
                description,
                heroImage: heroResult.secure_url,
                durationDays: duration,
                packagePrice: price,
                itineraryDays: { create: itineraryData },
                departures: { create: departureData },
                inclusions: { create: inclusionData },
            },
            include: {
                itineraryDays: true,
                departures: true,
                inclusions: true,
            },
        });

        return res.status(201).json(newProduct);
    } catch (error) {
        console.error('Product creation failed:', error);

        // Roll back Cloudinary uploads if anything failed
        await Promise.allSettled(
            uploadedPublicIds.map((id) => deleteFromCloudinary(id)),
        );

        return res.status(500).json({ error: 'Internal server error' });
    }
};

const productListSelect = {
    id: true,
    title: true,
    subtitle: true,
    heroImage: true,
    durationDays: true,
    packagePrice: true,
} satisfies Prisma.ProductSelect;


export async function getAllProducts(req: Request, res: Response) {
    try {
        const products = await prisma.product.findMany({
            select: productListSelect,
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Optional: Convert Prisma Decimal to standard JS number
        const formattedProducts = products.map((product) => ({
            ...product,
            packagePrice: product.packagePrice.toNumber(),
        }));

        // Send the response back to Postman
        return res.status(200).json({
            success: true,
            count: formattedProducts.length,
            data: formattedProducts,
        });
    } catch (error) {
        console.error('Error fetching all products:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch products from the database.',
        });
    }
}