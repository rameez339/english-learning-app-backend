import type { Request, RequestHandler, Response } from "express";
import { aiService } from "./aiService";

class AIController {
	public chat: RequestHandler = async (req: Request, res: Response) => {
		const { message, context, conversationId } = req.body;
		const response = await aiService.chat(message, context, conversationId);
		res.status(response.statusCode).send(response);
	};

	public correct: RequestHandler = async (req: Request, res: Response) => {
		const { text, mode } = req.body;
		const response = await aiService.correct(text, mode);
		res.status(response.statusCode).send(response);
	};

	public wordExplain: RequestHandler = async (req: Request, res: Response) => {
		const { word, level } = req.body;
		const response = await aiService.wordExplain(word, level);
		res.status(response.statusCode).send(response);
	};

	public practice: RequestHandler = async (req: Request, res: Response) => {
		const { type, words, level } = req.body;
		const response = await aiService.practice(type, words, level);
		res.status(response.statusCode).send(response);
	};

	public lessonHelp: RequestHandler = async (req: Request, res: Response) => {
		const { topic, level } = req.body;
		const response = await aiService.lessonHelp(topic, level);
		res.status(response.statusCode).send(response);
	};
}

export const aiController = new AIController();
