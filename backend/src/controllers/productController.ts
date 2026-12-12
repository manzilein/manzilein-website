import type { Request, Response } from 'express';
import { Prisma, InclusionType } from '../generated/prisma/index.js';
import prisma from '../config/sqlConnect.js';
import crypto from 'crypto';
import { uploadFileToCloudinary, deleteFromCloudinary, } from '../services/cloudinary.js';
import { formatProduct } from '../services/formatProduct.js';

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

// Gallery rules: every product needs 3 or 4 slider photos
const MIN_GALLERY_PHOTOS = 3;
const MAX_GALLERY_PHOTOS = 4;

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

        const { title, subtitle, description, durationDays, packagePrice, offerPrice, isQuickGetaway } = req.body;
        console.log(offerPrice);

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
        if (!title || !description) {
            return res.status(400).json({ error: 'title and description are required.' });
        }

        const duration = parseInt(durationDays, 10);
        if (Number.isNaN(duration) || duration <= 0) {
            return res.status(400).json({ error: 'durationDays must be a positive integer.' });
        }


        const price = Number(packagePrice);
        const offer = offerPrice === '' || offerPrice == null ? null : Number(offerPrice);

        if (offer !== null && (Number.isNaN(offer) || offer <= 0 || offer >= price)) {
            return res.status(400).json({
                success: false,
                message: 'Offer price must be greater than 0 and less than the package price.',
            });
        }

        // in prisma.product.create / update data:
        // packagePrice: price, offerPrice: offer, isQuickGetaway: Boolean(isQuickGetaway)

        const heroFile = files.heroImage?.[0];
        if (!heroFile) {
            return res.status(400).json({ error: 'Hero image is required.' });
        }

        // NEW: gallery photos (3 or 4) for the auto-sliding product card
        const galleryFiles = files.galleryImages ?? [];
        if (
            galleryFiles.length < MIN_GALLERY_PHOTOS ||
            galleryFiles.length > MAX_GALLERY_PHOTOS
        ) {
            return res.status(400).json({
                error: `Please upload ${MIN_GALLERY_PHOTOS} or ${MAX_GALLERY_PHOTOS} gallery photos (galleryImages).`,
            });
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

        // ---------- Upload hero + gallery + day images in parallel ----------
        const upload = async (file: Express.Multer.File, folder: string) => {
            const result = await uploadFileToCloudinary(
                file.path,
                folder,
                randomId(file.fieldname),
            );
            uploadedPublicIds.push(result.public_id); // track for rollback
            return result;
        };

        const heroPromise = upload(heroFile, 'products/hero');
        const galleryPromises = galleryFiles.map((f) => upload(f, 'products/gallery'));
        const dayPromises = days.map((d) =>
            d.imageIndex != null
                ? upload(dayImageFiles[d.imageIndex]!, 'products/itinerary')
                : Promise.resolve(null),
        );

        // Result order: [hero, ...gallery, ...days]
        const settled = await Promise.allSettled([
            heroPromise,
            ...galleryPromises,
            ...dayPromises,
        ]);
        const failed = settled.find((s) => s.status === 'rejected') as PromiseRejectedResult | undefined;
        if (failed) throw failed.reason;

        const heroResult = (settled[0] as PromiseFulfilledResult<any>).value;

        const galleryUrls: string[] = galleryPromises.map(
            (_, i) => (settled[i + 1] as PromiseFulfilledResult<any>).value.secure_url,
        );

        const dayOffset = 1 + galleryFiles.length;
        const itineraryData = days.map((d, i) => {
            const result = (settled[i + dayOffset] as PromiseFulfilledResult<any>).value;
            return {
                dayNumber: d.dayNumber,
                description: d.description ?? '',
                image: result?.secure_url ?? null,
            };
        });

        // ---------- DB write (single nested create = atomic) ----------
        const newProduct = await prisma.product.create({
            data: {
                title,
                subtitle: subtitle || null,
                description,
                heroImage: heroResult.secure_url,
                durationDays: duration,
                packagePrice: price,
                offerPrice: offerPrice,
                itineraryDays: { create: itineraryData },
                departures: { create: departureData },
                inclusions: { create: inclusionData },
                gallery: {
                    create: {
                        photo1: galleryUrls[0]!,
                        photo2: galleryUrls[1]!,
                        photo3: galleryUrls[2]!,
                        photo4: galleryUrls[3] ?? null, // only when 4 photos sent
                    },
                },
            },
            include: {
                itineraryDays: true,
                departures: true,
                inclusions: true,
                gallery: true,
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
    createdAt: true,
    updatedAt: true,
    offerPrice: true,
    isQuickGetaway: true,
    gallery: {
        select: { photo1: true, photo2: true, photo3: true, photo4: true },
    },
} satisfies Prisma.ProductSelect;


export async function getAllProducts(req: Request, res: Response) {
    try {
        const products = await prisma.product.findMany({
            select: productListSelect,
            orderBy: { createdAt: 'desc' },
        });
        const data = products.map(formatProduct);
        return res.status(200).json({ success: true, count: data.length, data });
    } catch (error) {
        console.error('Error fetching all products:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch products.' });
    }
}

export async function getQuickGetaways(req: Request, res: Response) {
    try {
        const products = await prisma.product.findMany({
            where: { isQuickGetaway: true },
            select: productListSelect,
            orderBy: { createdAt: 'desc' },
        });
        const data = products.map(formatProduct);
        return res.status(200).json({ success: true, count: data.length, data });
    } catch (error) {
        console.error('Error fetching quick getaways:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch quick getaways.' });
    }
}

export async function getProductById(req: Request, res: Response) {
    try {
        const id = req.params.id;

        if (typeof id !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Invalid product id.',
            });
        }

        const product = await prisma.product.findUnique({
            where: { id },
            include: {
                gallery: true,
                itineraryDays: { orderBy: { dayNumber: 'asc' } },
                departures: { orderBy: { startDate: 'asc' } },
                inclusions: true,
            },
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.',
            });
        }

        return res.status(200).json({
            success: true,
            data: formatProduct(product),
        });
    } catch (error) {
        console.error('Error fetching product by id:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch the product from the database.',
        });
    }
}

export async function setQuickGetaway(req: Request, res: Response) {
    try {
        const id  = req.params.id;
        const isQuickGetaway  = req.body.isQuickGetaway;

        if (typeof id !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Invalid product id.',
            });
        }

        if (typeof isQuickGetaway !== 'boolean') {
            return res.status(400).json({ success: false, message: 'isQuickGetaway must be a boolean.' });
        }

        const product = await prisma.product.update({
            where: { id },
            data: { isQuickGetaway },
            select: { id: true, isQuickGetaway: true },
        });

        return res.status(200).json({ success: true, data: product });
    } catch (error: any) {
        if (error?.code === 'P2025') {
            return res.status(404).json({ success: false, message: 'Product not found.' });
        }
        console.error('Error updating quick getaway:', error);
        return res.status(500).json({ success: false, message: 'Failed to update product.' });
    }
}