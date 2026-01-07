import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { authentication } from "@/common/middleware/authentication";
import { validateRequest } from "@/common/utils/httpHandlers";
export const userRegistry = new OpenAPIRegistry();

import { contentController } from "./contentController";
import { CategorySchema, IdParamSchema, LessonSchema, SearchWordSchema, WordSchema } from "./contentValidator";

export const contentRegistry = new OpenAPIRegistry();
export const contentRouter: Router = express.Router();

// Register User Schema
contentRegistry.register("Content", WordSchema);
// ---------------- Words Search ----------------
contentRegistry.registerPath({
	method: "get",
	path: "/content/words/search",
	tags: ["Content"],
	request: { query: SearchWordSchema.shape.query },
	responses: createApiResponse(z.array(WordSchema), "Words fetched"),
});
contentRouter.get("/words/search", validateRequest(SearchWordSchema), contentController.searchWords);

// ---------------- Word by ID ----------------
contentRegistry.registerPath({
	method: "get",
	path: "/content/words/{id}",
	tags: ["Content"],
	request: { params: IdParamSchema.shape.params },
	responses: createApiResponse(WordSchema, "Word fetched"),
});
contentRouter.get("/words/:id", validateRequest(IdParamSchema), contentController.getWordById);

// ---------------- Categories ----------------
contentRegistry.registerPath({
	method: "get",
	path: "/content/categories",
	tags: ["Content"],
	responses: createApiResponse(z.array(CategorySchema), "Categories fetched"),
});
contentRouter.get("/categories", contentController.getCategories);

// ---------------- Category Words ----------------
contentRegistry.registerPath({
	method: "get",
	path: "/content/categories/{id}/words",
	tags: ["Content"],
	request: { params: IdParamSchema.shape.params },
	responses: createApiResponse(z.array(WordSchema), "Category words fetched"),
});
contentRouter.get("/categories/:id/words", validateRequest(IdParamSchema), contentController.getWordsByCategory);

// ---------------- Word of the Day ----------------
contentRegistry.registerPath({
	method: "get",
	path: "/content/word-of-day",
	tags: ["Content"],
	responses: createApiResponse(WordSchema, "Word of the day"),
});
contentRouter.get("/word-of-day", contentController.getWordOfDay);

// ---------------- Lessons ----------------
contentRegistry.registerPath({
	method: "get",
	path: "/content/lessons",
	tags: ["Content"],
	responses: createApiResponse(z.array(LessonSchema), "Lessons fetched"),
});
contentRouter.get("/lessons", contentController.getLessons);
