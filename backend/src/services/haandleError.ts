import type { Response } from "express";
import { Prisma } from "../generated/prisma/index.js";

export function handleError(res: Response, err: unknown, entity: string) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        switch (err.code) {
            case "P2002": // unique constraint
                return res.status(409).json({
                    success: false,
                    message: `${entity} with the same name/slug already exists`,
                });
            case "P2003": // FK constraint (onDelete: Restrict or bad parent id)
                return res.status(409).json({
                    success: false,
                    message: `${entity} is linked to other records or a referenced parent does not exist`,
                });
            case "P2025": // record not found on update/delete
                return res
                    .status(404)
                    .json({ success: false, message: `${entity} not found` });
        }
    }
    console.error(`[${entity}]`, err);
    return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
}

export const getPagination = (query: Record<string, unknown>) => {
    const page = Math.max(parseInt(String(query.page ?? "1"), 10) || 1, 1);
    const limit = Math.min(
        Math.max(parseInt(String(query.limit ?? "20"), 10) || 20, 1),
        100
    );
    return { page, limit, skip: (page - 1) * limit };
};