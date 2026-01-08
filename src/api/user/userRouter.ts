import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";
import {
	RegisterUserSchema,
	UpdatePreferenceSchema,
	UpdateProfileSchema,
	UpdateUserSchema,
	UserSchema,
} from "@/api/user/userValidator"

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { authentication } from "@/common/middleware/authentication";
import { validateRequest } from "@/common/utils/httpHandlers";
import { userController } from "./userController";

export const userRegistry = new OpenAPIRegistry();
export const userRouter: Router = express.Router();

// Register User Schema
userRegistry.register("User", UserSchema);

// ---------------------------------------------
// POST /users/register
// ---------------------------------------------
userRegistry.registerPath({
	method: "post",
	path: "/users/register",
	tags: ["Identity"],
	request: { body: { content: { "application/json": { schema: RegisterUserSchema } } } },
	responses: createApiResponse(UserSchema, "User registered successfully"),
});
userRouter.post("/register", userController.registerUser);

// ---------------------------------------------
// POST /users/guest
// ---------------------------------------------
userRegistry.registerPath({
	method: "post",
	path: "/users/guest",
	tags: ["Identity"],
	request: {},
	responses: createApiResponse(UserSchema, "User registered successfully"),
});
userRouter.post("/guest", userController.registerGuestUser);

// ---------------------------------------------
// POST /users/logout
// ---------------------------------------------
userRegistry.registerPath({
	method: "post",
	path: "/users/logout",
	tags: ["Identity"],
	responses: createApiResponse(z.object({ message: z.string() }), "Logout successful"),
});
userRouter.post("/logout", authentication, userController.logoutUser);

// ---------------------------------------------
// GET /users/profile
// ---------------------------------------------
userRegistry.registerPath({
	method: "get",
	path: "/users/profile",
	tags: ["Identity"],
	security: [{ bearerAuth: [] }],
	responses: createApiResponse(UserSchema, "User profile retrieved"),
});
userRouter.get("/profile", authentication, userController.getProfile);

// ---------------------------------------------
// PATCH /users/profile
// ---------------------------------------------
userRegistry.registerPath({
	method: "patch",
	path: "/users/profile",
	tags: ["Identity"],
	security: [{ bearerAuth: [] }],
	request: { body: { content: { "application/json": { schema: UpdateProfileSchema } } } },
	responses: createApiResponse(UserSchema, "Profile updated"),
});
userRouter.patch("/profile", authentication, validateRequest(UpdateProfileSchema), userController.updateProfile);

// // ---------------------------------------------
// // PATCH /users/preference
// // ---------------------------------------------
// userRegistry.registerPath({
// 	method: "patch",
// 	path: "/users/preference",
// 	tags: ["Identity"],
// 	security: [{ bearerAuth: [] }],
// 	request: { body: { content: { "application/json": { schema: UpdatePreferenceSchema } } } },
// 	responses: createApiResponse(UserSchema, "Profile updated"),
// });
// userRouter.patch("/preference", authentication, validateRequest(UpdatePreferenceSchema), userController.updatePreference);