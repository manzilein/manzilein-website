import type { Request, Response } from "express";
import prisma from "../../config/sqlConnect.js";
import { slugify } from "../../services/slugify.js";
import { handleError, getPagination} from "../../services/haandleError.js";

// POST /cities
export const createCity = async (req: Request, res: Response) => {
    try {
        const { name, slug, stateId, image, description } = req.body;
        if (!name?.trim() || !stateId) {
            return res
                .status(400)
                .json({ success: false, message: "name and stateId are required" });
        }

        const state = await prisma.state.findUnique({ where: { id: stateId } });
        if (!state) {
            return res.status(404).json({ success: false, message: "State not found" });
        }

        const city = await prisma.city.create({
            data: {
                name: name.trim(),
                slug: slugify(slug || name),
                stateId,
                image,
                description,
            },
            include: { state: { select: { id: true, name: true, slug: true } } },
        });
        return res.status(201).json({ success: true, data: city });
    } catch (err) {
        return handleError(res, err, "City");
    }
};

// GET /cities?stateId=&stateSlug=&search=&page=&limit=
export const getCities = async (req: Request, res: Response) => {
    try {
        const { page, limit, skip } = getPagination(req.query);
        const { stateId, stateSlug, search } = req.query;

        const where = {
            ...(stateId && { stateId: String(stateId) }),
            ...(stateSlug && { state: { slug: String(stateSlug) } }),
            ...(search && {
                name: { contains: String(search), mode: "insensitive" as const },
            }),
        };

        const [items, total] = await Promise.all([
            prisma.city.findMany({
                where,
                skip,
                take: limit,
                orderBy: { name: "asc" },
                include: {
                    state: { select: { id: true, name: true, slug: true } },
                    _count: { select: { spots: true, products: true } },
                },
            }),
            prisma.city.count({ where }),
        ]);

        return res.json({
            success: true,
            data: items,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (err) {
        return handleError(res, err, "City");
    }
};

// GET /cities/:id
export const getCityById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const city = await prisma.city.findUnique({
            where: { id },
            include: {
                state: { select: { id: true, name: true, slug: true } },
                spots: { orderBy: { name: "asc" } },
            },
        });
        if (!city) {
            return res.status(404).json({ success: false, message: "City not found" });
        }
        return res.json({ success: true, data: city });
    } catch (err) {
        return handleError(res, err, "City");
    }
};

// GET /states/:stateSlug/cities/:citySlug  (slug is only unique per state)
export const getCityBySlug = async (req: Request, res: Response) => {
    try {
        const { stateSlug, citySlug } = req.params as {
            stateSlug: string;
            citySlug: string;
        };
        const city = await prisma.city.findFirst({
            where: { slug: citySlug, state: { slug: stateSlug } },
            include: {
                state: { select: { id: true, name: true, slug: true } },
                spots: { orderBy: { name: "asc" } },
            },
        });
        if (!city) {
            return res.status(404).json({ success: false, message: "City not found" });
        }
        return res.json({ success: true, data: city });
    } catch (err) {
        return handleError(res, err, "City");
    }
};

// PATCH /cities/:id
export const updateCity = async (req: Request, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const { name, slug, stateId, image, description } = req.body;

        if (stateId) {
            const state = await prisma.state.findUnique({ where: { id: stateId } });
            if (!state) {
                return res.status(404).json({ success: false, message: "State not found" });
            }
        }

        const city = await prisma.city.update({
            where: { id },
            data: {
                ...(name !== undefined && { name: name.trim() }),
                ...(slug !== undefined && { slug: slugify(slug) }),
                ...(stateId !== undefined && { stateId }),
                ...(image !== undefined && { image }),
                ...(description !== undefined && { description }),
            },
        });
        return res.json({ success: true, data: city });
    } catch (err) {
        return handleError(res, err, "City");
    }
};

// DELETE /cities/:id
// TouristSpot.cityId is onDelete: Restrict, so a city with spots cannot be deleted.
export const deleteCity = async (req: Request, res: Response) => {
    try {
        const { id } = req.params as { id: string };

        const spotCount = await prisma.touristSpot.count({ where: { cityId: id } });
        if (spotCount > 0) {
            return res.status(409).json({
                success: false,
                message: `Cannot delete: city has ${spotCount} tourist spot(s). Delete or move them first.`,
            });
        }

        await prisma.city.delete({ where: { id } });
        return res.json({ success: true, message: "City deleted" });
    } catch (err) {
        return handleError(res, err, "City");
    }
};