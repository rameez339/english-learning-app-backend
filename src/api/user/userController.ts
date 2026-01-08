import type { Request, RequestHandler, Response } from "express";
import { userService } from "@/api/user/userService";
import { logger } from "@/server";

class UserController {
	// -----------------------------
	// POST /users/register
	// -----------------------------
	public registerUser: RequestHandler = async (req: Request, res: Response) => {
		const serviceResponse = await userService.register(req.body);
		res.status(serviceResponse.statusCode).send(serviceResponse);
	};

	// -----------------------------
	// POST /users/guest
	// -----------------------------
	public registerGuestUser: RequestHandler = async (req: Request, res: Response) => {
		const serviceResponse = await userService.registerGuest();
		res.status(serviceResponse.statusCode).send(serviceResponse);
	};

	// -----------------------------
	// POST /users/logout
	// -----------------------------
	public logoutUser: RequestHandler = async (req: Request, res: Response) => {
		const token = req.headers.authorization?.split(" ")[1] || "";
		const serviceResponse = await userService.logout(token);
		res.status(serviceResponse.statusCode).send(serviceResponse);
	};

	// -----------------------------
	// GET /users/profile
	// -----------------------------
	public getProfile: RequestHandler = async (req: Request, res: Response) => {
		const userId = req.user?.id as string; // assume middleware sets req.user
		const serviceResponse = await userService.getProfile(userId);
		res.status(serviceResponse.statusCode).send(serviceResponse);
	};

	// -----------------------------
	// PATCH /users/profile
	// -----------------------------
	public updateProfile: RequestHandler = async (req: Request, res: Response) => {
		const userId = req.user?.id;
		const updates = req.body;
		const serviceResponse = await userService.updateProfile(userId, updates);
		res.status(serviceResponse.statusCode).send(serviceResponse);
	};
}

export const userController = new UserController();
