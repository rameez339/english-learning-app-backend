import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { authentication } from "@/common/middleware/authentication";
import { validateRequest } from "@/common/utils/httpHandlers";
export const userRegistry = new OpenAPIRegistry();

import { contentController } from "./contentController";
import { CategorySchema, IdParamSchema, LessonSchema, SaveMyWordSchema, RemoveMyWordSchema, SearchWordSchema, WordSchema } from "./contentValidator";

export const contentRegistry = new OpenAPIRegistry();
export const contentRouter: Router = express.Router();

// Register Content Schema
contentRegistry.register("Content", WordSchema);
// ---------------- Words Search ----------------
contentRegistry.registerPath({
	method: "get",
	path: "/content/words/search",
	tags: ["Content"],
	security: [{ bearerAuth: [] }],
	request: { query: SearchWordSchema.shape.query },
	responses: createApiResponse(z.array(WordSchema), "Words fetched"),
});
contentRouter.get("/words/search", authentication, validateRequest(SearchWordSchema), contentController.searchWords);

// ---------------- Word by ID ----------------
contentRegistry.registerPath({
	method: "get",
	path: "/content/words/{id}",
	tags: ["Content"],
	security: [{ bearerAuth: [] }],
	request: { params: IdParamSchema.shape.params },
	responses: createApiResponse(WordSchema, "Word fetched"),
});
contentRouter.get("/words/:id", authentication, validateRequest(IdParamSchema), contentController.getWordById);

// ---------------- Categories ----------------
contentRegistry.registerPath({
	method: "get",
	path: "/content/categories",
	tags: ["Content"],
	security: [{ bearerAuth: [] }],
	responses: createApiResponse(z.array(CategorySchema), "Categories fetched"),
});
contentRouter.get("/categories", authentication, contentController.getCategories);

// ---------------- Category Words ----------------
contentRegistry.registerPath({
	method: "get",
	path: "/content/categories/{id}/words",
	tags: ["Content"],
	security: [{ bearerAuth: [] }],
	request: { params: IdParamSchema.shape.params },
	responses: createApiResponse(z.array(WordSchema), "Category words fetched"),
});
contentRouter.get("/categories/:id/words", authentication, validateRequest(IdParamSchema), contentController.getWordsByCategory);

// ---------------- Word of the Day ----------------
contentRegistry.registerPath({
	method: "get",
	path: "/content/word-of-day",
	tags: ["Content"],
	security: [{ bearerAuth: [] }],
	responses: createApiResponse(WordSchema, "Word of the day"),
});
contentRouter.get("/word-of-day", authentication, contentController.getWordOfDay);

// ---------------- Save My Word ----------------
contentRegistry.registerPath({
	method: "post",
	path: "/content/save-word",
	tags: ["Content"],
	security: [{ bearerAuth: [] }],
	request: { body: { content: { "application/json": { schema: SaveMyWordSchema } } } },
	responses: createApiResponse(WordSchema, "Saved My Word"),
});
contentRouter.post("/save-word", authentication, contentController.saveMyWordSchema);

// ---------------- Get My Word ----------------
contentRegistry.registerPath({
	method: "get",
	path: "/content/my-words",
	tags: ["Content"],
	security: [{ bearerAuth: [] }],
	responses: createApiResponse(WordSchema, "Fetched My Word"),
});
contentRouter.get("/my-words", authentication, contentController.myWords);

// ---------------- Removed From My Word ----------------
contentRegistry.registerPath({
	method: "post",
	path: "/content/remove-word",
	tags: ["Content"],
	security: [{ bearerAuth: [] }],
	request: { body: { content: { "application/json": { schema: RemoveMyWordSchema } } } },
	responses: createApiResponse(WordSchema, "Removed From My Word"),
});
contentRouter.post("/remove-word", authentication, contentController.removeWord);

// ---------------- Lessons ----------------
contentRegistry.registerPath({
	method: "get",
	path: "/content/lessons",
	tags: ["Content"],
	security: [{ bearerAuth: [] }],
	responses: createApiResponse(z.array(LessonSchema), "Lessons fetched"),
});
contentRouter.get("/lessons", contentController.getLessons);
