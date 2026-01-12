import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";
import {
	AIChatSchema,
	AICorrectSchema,
	AILessonSchema,
	AIPracticeSchema,
	AIWordExplainSchema,
} from "@/api/intelligence/aiValidator";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { aiController } from "./aiController";

export const aiRegistry = new OpenAPIRegistry();
export const aiRouter: Router = express.Router();

// Register schema for OpenAPI
aiRegistry.register("AIChat", AIChatSchema);

// ------------------------
// POST /ai/chat
// ------------------------
aiRegistry.registerPath({
	method: "post",
	path: "/ai/chat",
	tags: ["AI"],
	request: { body: { content: { "application/json": { schema: AIChatSchema } } } },
	responses: createApiResponse(z.object({ reply: z.string(), conversationId: z.string().optional() }), "Chat response"),
});
aiRouter.post("/chat", validateRequest(AIChatSchema), aiController.chat);

// ------------------------
// POST /ai/correct
// ------------------------
aiRegistry.registerPath({
	method: "post",
	path: "/ai/correct",
	tags: ["AI"],
	request: { body: { content: { "application/json": { schema: AICorrectSchema } } } },
	responses: createApiResponse(
		z.object({
			original: z.string(),
			corrected: z.string(),
			explanation: z.string().optional(),
		}),
		"Correction response",
	),
});
aiRouter.post("/correct", validateRequest(AICorrectSchema), aiController.correct);

// ------------------------
// POST /ai/word-explain
// ------------------------
aiRegistry.registerPath({
	method: "post",
	path: "/ai/word-explain",
	tags: ["AI"],
	request: { body: { content: { "application/json": { schema: AIWordExplainSchema } } } },
	responses: createApiResponse(
		z.object({
			meaning: z.string(),
			example: z.string(),
			synonyms: z.array(z.string()),
			difficulty: z.string(),
		}),
		"Word explanation",
	),
});
aiRouter.post("/word-explain", validateRequest(AIWordExplainSchema), aiController.wordExplain);

// ------------------------
// POST /ai/practice
// ------------------------
aiRegistry.registerPath({
	method: "post",
	path: "/ai/practice",
	tags: ["AI"],
	request: { body: { content: { "application/json": { schema: AIPracticeSchema } } } },
	responses: createApiResponse(
		z.object({
			questions: z.array(z.object({ question: z.string(), answer: z.string() })),
		}),
		"Practice questions",
	),
});
aiRouter.post("/practice", validateRequest(AIPracticeSchema), aiController.practice);

// ------------------------
// POST /ai/lesson-help
// ------------------------
aiRegistry.registerPath({
	method: "post",
	path: "/ai/lesson-help",
	tags: ["AI"],
	request: { body: { content: { "application/json": { schema: AILessonSchema } } } },
	responses: createApiResponse(
		z.object({
			explanation: z.string(),
			examples: z.array(z.string()),
		}),
		"Lesson explanation",
	),
});
aiRouter.post("/lesson-help", validateRequest(AILessonSchema), aiController.lessonHelp);
