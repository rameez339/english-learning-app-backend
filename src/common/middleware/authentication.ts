import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

declare global {
    namespace Express {
        interface Request {
            user?: { id: string };
        }
    }
}

export function authentication(req: Request, res: Response, next: NextFunction): string {
    try {
        const token = req.headers.authorization;

        if (!token) {
            throw new Error("No token provided");
        }
        const bearerToken = token.startsWith("Bearer ") ? token.slice(7) : token;

        const secretKey = process.env.JWT_SECRET;
        if (!secretKey) {
            throw new Error("JWT secret key not configured");
        }

        const decoded = jwt.verify(bearerToken, secretKey) as { id: string };
        if (!decoded || !decoded.id) {
            throw new Error("Invalid token");
        }

        req.user = { id: decoded.id };
        return decoded.id;
    } catch (error) {
        throw new Error("Invalid token");
    }
}

export function createJwtToken(userId: string, email: string): string {
    const secretKey = process.env.JWT_SECRET;
    if (!secretKey) {
        throw new Error("JWT secret key not configured");
    }
    const token = jwt.sign({ id: userId, email }, secretKey, { expiresIn: "7d" });
    return token;
}
