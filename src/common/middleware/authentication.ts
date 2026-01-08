import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";
import { ServiceResponse } from "../models/serviceResponse";

declare global {
    namespace Express {
        interface Request {
            user?: { id: string };
        }
    }
}

export function authentication(req: Request, res: Response, next: NextFunction): void {
    try {
        const token = req.headers.authorization;

        if (!token) {
            throw new Error("No token provided");
        }
        const bearerToken = token.startsWith("Bearer ") ? token.slice(7) : token;

        const secretKey = process.env.JWT_SECRET;
        if (!secretKey) {
            res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(ServiceResponse.failure("Invalid authentication data", null, StatusCodes.INTERNAL_SERVER_ERROR));
            return;
        }

        const decoded = jwt.verify(bearerToken, secretKey) as { id: string };
        if (!decoded || !decoded.id) {
            res.status(StatusCodes.BAD_REQUEST).json(ServiceResponse.failure("Invalid authentication data", null, StatusCodes.BAD_REQUEST));
            return;
        }

        req.user = { id: decoded.id };
        next();
    } catch (error) {
        throw new Error(`Invalid token : ${(error as Error).message}`);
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
