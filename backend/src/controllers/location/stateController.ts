import type{ Request, Response } from "express";
import prisma from "../../config/sqlConnect.js";
import { slugify } from "../../services/slugify.js";
import { getPagination, handleError } from "../../services/haandleError.js";


// POST /states
export const createState = async (req: Request, res: Response) => {
    try {
        const { name, slug, image, description } = req.body;
        if (!name?.trim()) {
            return res.status(400).json({ success: false, message: "name is required" });
        }

        const state = await prisma.state.create({
            data: {
                name: name.trim(),
                slug: slugify(slug || name),
                image,
                description,
            },
        });
        return res.status(201).json({ success: true, data: state });
    } catch (err) {
        return handleError(res, err, "State");
    }
};

// GET /states?search=&page=&limit=
export const getStates = async (req: Request, res: Response) => {
    try {
        const { page, limit, skip } = getPagination(req.query);
        const search = req.query.search ? String(req.query.search) : undefined;

        const where = search
            ? { name: { contains: search, mode: "insensitive" as const } }
            : {};

        const [items, total] = await Promise.all([
            prisma.state.findMany({
                where,
                skip,
                take: limit,
                orderBy: { name: "asc" },
                include: { _count: { select: { cities: true, products: true } } },
            }),
            prisma.state.count({ where }),
        ]);

        return res.json({
            success: true,
            data: items,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (err) {
        return handleError(res, err, "State");
    }
};

// GET /states/:id
export const getStateById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const state = await prisma.state.findUnique({
            where: { id },
            include: { cities: { orderBy: { name: "asc" } } },
        });
        if (!state) {
            return res.status(404).json({ success: false, message: "State not found" });
        }
        return res.json({ success: true, data: state });
    } catch (err) {
        return handleError(res, err, "State");
    }
};

// GET /states/slug/:slug
export const getStateBySlug = async (req: Request, res: Response) => {
    try {
        const { slug } = req.params as { slug: string };
        const state = await prisma.state.findUnique({
            where: { slug },
            include: { cities: { orderBy: { name: "asc" } } },
        });
        if (!state) {
            return res.status(404).json({ success: false, message: "State not found" });
        }
        return res.json({ success: true, data: state });
    } catch (err) {
        return handleError(res, err, "State");
    }
};

// PATCH /states/:id
// Slug is only changed when explicitly provided, so public URLs don't break on renames.
export const updateState = async (req: Request, res: Response) => {
    try {
        const { id } = req.params as { id: string };
        const { name, slug, image, description } = req.body;

        const state = await prisma.state.update({
            where: { id },
            data: {
                ...(name !== undefined && { name: name.trim() }),
                ...(slug !== undefined && { slug: slugify(slug) }),
                ...(image !== undefined && { image }),
                ...(description !== undefined && { description }),
            },
        });
        return res.json({ success: true, data: state });
    } catch (err) {
        return handleError(res, err, "State");
    }
};

// DELETE /states/:id
// City.stateId is onDelete: Restrict, so a state with cities cannot be deleted.
export const deleteState = async (req: Request, res: Response) => {
    try {
        const { id } = req.params as { id: string };

        const cityCount = await prisma.city.count({ where: { stateId: id } });
        if (cityCount > 0) {
            return res.status(409).json({
                success: false,
                message: `Cannot delete: state has ${cityCount} city(ies). Delete or move them first.`,
            });
        }

        await prisma.state.delete({ where: { id } });
        return res.json({ success: true, message: "State deleted" });
    } catch (err) {
        return handleError(res, err, "State");
    }
};