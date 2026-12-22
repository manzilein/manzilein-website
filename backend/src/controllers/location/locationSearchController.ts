import type { Request, Response } from "express";
import prisma from "../../config/sqlConnect.js";
import { handleError } from "../../services/haandleError.js";

const PER_TABLE = 20; // fetch a few extra per table so ranking has something to work with
const TYPE_ORDER = { state: 0, city: 1, spot: 2 } as const;

// GET /locations/search?q=man&limit=8
// Searches states, cities and tourist spots in one call.
export const searchLocations = async (req: Request, res: Response) => {
    try {
        const raw = req.query.q;
        if (raw !== undefined && typeof raw !== "string") {
            return res.status(400).json({ success: false, message: "q must be a string" });
        }
        const q = (raw ?? "").trim();
        if (!q) return res.json({ success: true, data: [] });
        if (q.length > 80) {
            return res.status(400).json({ success: false, message: "q is too long" });
        }

        const limitParam = Number(req.query.limit);
        const limit = Number.isInteger(limitParam) ? Math.min(Math.max(limitParam, 1), 20) : 8;

        const name = { contains: q, mode: "insensitive" as const };

        const [states, cities, spots] = await Promise.all([
            prisma.state.findMany({
                where: { name },
                take: PER_TABLE,
                orderBy: { name: "asc" },
                select: { id: true, name: true },
            }),
            prisma.city.findMany({
                where: { name },
                take: PER_TABLE,
                orderBy: { name: "asc" },
                select: { id: true, name: true, state: { select: { name: true } } },
            }),
            prisma.touristSpot.findMany({
                where: { name },
                take: PER_TABLE,
                orderBy: { name: "asc" },
                select: {
                    id: true,
                    name: true,
                    city: { select: { name: true, state: { select: { name: true } } } },
                },
            }),
        ]);

        const all = [
            ...states.map((s) => ({ id: s.id, name: s.name, type: "state" as const, parent: null as string | null })),
            ...cities.map((c) => ({ id: c.id, name: c.name, type: "city" as const, parent: c.state.name as string | null })),
            ...spots.map((s) => ({
                id: s.id,
                name: s.name,
                type: "spot" as const,
                parent: `${s.city.name}, ${s.city.state.name}` as string | null,
            })),
        ];

        const needle = q.toLowerCase();
        const data = all
            .sort((a, b) => {
                // names that START with the query first, then state > city > spot, then A-Z
                const pa = a.name.toLowerCase().startsWith(needle) ? 0 : 1;
                const pb = b.name.toLowerCase().startsWith(needle) ? 0 : 1;
                return pa - pb || TYPE_ORDER[a.type] - TYPE_ORDER[b.type] || a.name.localeCompare(b.name);
            })
            .slice(0, limit);

        return res.json({ success: true, data });
    } catch (err) {
        return handleError(res, err, "Location");
    }
};
