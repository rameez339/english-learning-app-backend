import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

import { commonValidations } from "@/common/utils/commonValidation";

extendZodWithOpenApi(z);

// -----------------------------
// User Output Schema
// -----------------------------
export type User = z.infer<typeof UserSchema>;
export const UserSchema = z.object({
	id: z.string(),
	email: z.string().email(),
	provider: z.string(),
	providerId: z.string(),
	age: z.number().optional(),
	password: z.string().min(6).optional(),
	dailyGoal: z.number(),
	preferences: z.object({
		theme: z.enum(["light", "dark"]),
		language: z.string(),
		notifications: z.boolean(),
	}),
	streak: z.object({
		current: z.number(),
		longest: z.number(),
		lastActiveDate: z.date().optional(),
	}),
	createdAt: z.date(),
	updatedAt: z.date(),
});

// -----------------------------
// POST /users/register
// -----------------------------
export const RegisterUserSchema = z.object({
	body: z
		.object({
			firstName: z.string().min(2),
			lastName: z.string().min(2),
			idToken: z.string().min(2),
			provider: z.enum(["google", "apple"]),
			deviceId: z.string().min(2),
			fcmToken: z.string().min(2),
			guestId: z.string().min(2).optional(),
		})
});

// -----------------------------
// PATCH /users/profile
// -----------------------------
export const UpdateUserSchema = z.object({
	body: z.object({
		name: z.string().min(2).optional(),
		age: z.number().optional(),
	}),
});
