import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

// ------------------------
// Chat Input
// ------------------------
export const AIChatSchema = z.object({
	message: z.string(),                 // top-level in req.body
	context: z.string().optional(),
	conversationId: z.string().optional(),
});

// ------------------------
// Correction Input
// ------------------------
export const AICorrectSchema = z.object({
	text: z.string(),                    // top-level in req.body
	mode: z.enum(["grammar", "formal", "polite", "simplified"]).optional(),
});

// ------------------------
// Word Explanation
// ------------------------
export const AIWordExplainSchema = z.object({
	word: z.string(),
	level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
});

// ------------------------
// Practice Questions
// ------------------------
export const AIPracticeSchema = z.object({
	type: z.enum(["fill_in_the_blank", "multiple_choice", "matching"]),
	words: z.array(z.string()),
	level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
});

// ------------------------
// Lesson Help
// ------------------------
export const AILessonSchema = z.object({
	topic: z.string(),
	level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
});
