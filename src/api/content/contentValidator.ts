import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { commonValidations } from "@/common/utils/commonValidation";

extendZodWithOpenApi(z);

// ---------- Word ----------
export const WordSchema = z.object({
	id: z.string(),
	word: z.string(),
	meaning: z.string(),
	example: z.string().optional(),
	pronunciation: z.string().optional(),
	categoryId: z.string(),
	createdAt: z.date(),
});

// ---------- Save MY Word ----------
export const SaveMyWordSchema = z.object({
	wordId: z.string()
});

// ---------- Save MY Word ----------
export const RemoveMyWordSchema = z.object({
	wordId: z.string()
});

// ---------- Category ----------
export const CategorySchema = z.object({
	id: z.string(),
	name: z.string(),
	description: z.string().optional(),
});

// ---------- Lesson ----------
export const LessonSchema = z.object({
	id: z.string(),
	title: z.string(),
	level: z.enum(["beginner", "intermediate", "advanced"]),
	content: z.string(),
});

// ---------- Search ----------
export const SearchWordSchema = z.object({
	query: z.object({
		q: z.string().min(1),
	}),
});

// ---------- Params ---------
export const IdParamSchema = z.object({
	params: z.object({ ...commonValidations }),
});
