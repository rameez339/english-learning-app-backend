import type { Request, RequestHandler, Response } from "express";
import { contentService } from "./contentService";

class ContentController {
	public searchWords: RequestHandler = async (req: Request, res: Response) => {
		const { q } = req.query as { q: string };
		const response = await contentService.searchWords(q);
		res.status(response.statusCode).send(response);
	};

	public getWordById: RequestHandler = async (req, res) => {
		const response = await contentService.getWordById(req.params.id);
		res.status(response.statusCode).send(response);
	};

	public getCategories: RequestHandler = async (_req, res) => {
		const response = await contentService.getCategories();
		res.status(response.statusCode).send(response);
	};

	public getWordsByCategory: RequestHandler = async (req, res) => {
		const response = await contentService.getWordsByCategory(req.params.id);
		res.status(response.statusCode).send(response);
	};

	public getWordOfDay: RequestHandler = async (_req, res) => {
		const response = await contentService.getWordOfDay();
		res.status(response.statusCode).send(response);
	};

	public getLessons: RequestHandler = async (_req, res) => {
		const response = await contentService.getLessons();
		res.status(response.statusCode).send(response);
	};
}

export const contentController = new ContentController();
