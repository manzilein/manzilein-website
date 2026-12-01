import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

type AuthPayload = { id: string; role: string };

declare global {
    namespace Express {
        interface Request {
            user?: AuthPayload;
        }
    }
}

// 1) Who is calling? Reads the JWT from the cookie or the Authorization header.
export const adminMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    const token =
        req.cookies?.token ?? (header?.startsWith("Bearer ") ? header.slice(7) : undefined);

    if (!token) {
        return res.status(401).json({ success: false, message: "Not authenticated" });
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET as string) as AuthPayload;
        next();
    } catch {
        return res.status(401).json({ success: false, message: "Invalid or expired token" });
    }
};

// 2) Are they allowed? Only role "admin" passes.
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role?.toLowerCase() !== "admin") {
        return res.status(403).json({ success: false, message: "Admin access only" });
    }
    next();
};