import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { StatusCodes } from "http-status-codes";
import { createRemoteJWKSet, jwtVerify } from "jose";
import jwt from "jsonwebtoken";
import { UserRepository } from "@/api/user/userRepository";
import type { User } from "@/api/user/userValidator";
import appConfig from "@/common/configs/appConfig.json";
import { createJwtToken } from "@/common/middleware/authentication";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { logger } from "@/server";
import { log } from "node:console";

const { GOOGLE_CLIENT_ID, APPLE_JWKS_URL = "", APPLE_ISSUER } = process.env;
const client = new OAuth2Client(GOOGLE_CLIENT_ID);
const JWKS = createRemoteJWKSet(new URL(APPLE_JWKS_URL), {
	timeoutDuration: 10000,
});
export interface RegisterUserDTO {
	firstName: string;
	lastName: string;
	idToken: string;
	provider: string;
	deviceId: string;
	fcmToken: string;
	guestId: string;
}

export interface upgradeGuestUserDTO {
	guestId: string;
	provider: string;
	providerId: string;
	email: string;
	firstName?: string;
	lastName?: string;
	deviceId?: string;
	fcmToken?: string;
}

export interface updateOrCreateUserDTO {
	email: string;
	provider: string;
	providerId: string;
	firstName?: string;
	lastName?: string;
	picture?: string;
	deviceId?: string;
	fcmToken?: string;
}
export interface UpdateProfileDTO {
	firstName?: string; lastName?: string; picture?: string;
	dailyGoal?: number;
	preferences?: {
		theme?: "light" | "dark";
		language?: string;
		notifications?: boolean;
	};
	streak: {
		current: number;
		longest: number;
	};
}

export interface UpdatePreferencesDTO {
	theme?: "light" | "dark";
	language?: string;
	notifications?: boolean;
	dailyGoal?: number;
}

export class UserService {
	private userRepository: UserRepository;
	constructor(repository: UserRepository = new UserRepository()) {
		this.userRepository = repository;
	}

	// -----------------------------
	// Register user
	// -----------------------------
	async register(dto: RegisterUserDTO): Promise<ServiceResponse<User | null>> {
		try {
			const { idToken, provider, guestId } = dto;
			logger.info(`Registering user with provider: ${provider}`);
			const authData = await this.verifyAuthToken(idToken, provider);
			if (!authData) {
				return ServiceResponse.failure("Invalid authentication data", null, StatusCodes.BAD_REQUEST);
			}

			const { email: userEmail, providerId, picture } = authData;

			if (guestId) {
				return this.upgradeGuestUser({ ...dto, providerId, email: userEmail });
			}

			const userData = await this.updateOrCreateUser({ ...dto, providerId, email: userEmail, picture });
			const jwtToken = createJwtToken(userData._id, userData.email);
			const responseUser = { ...userData, token: jwtToken };

			return ServiceResponse.success<User>("User registered successfully", responseUser, StatusCodes.CREATED);
		} catch (ex) {
			logger.error(`Error registering user: ${(ex as Error).message}`);
			return ServiceResponse.failure(
				`An error occurred during registration. ${(ex as Error).message}`,
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async registerGuest(): Promise<ServiceResponse<User | null>> {
		try {
			const guestUser = await this.userRepository.saveAsync({
				email: `guest_${Date.now()}@example.com`,
				provider: "guest",
				providerId: `guest_${Date.now()}`,
				deviceId: "guest_device",
				firstName: "Guest",
				lastName: "User",
				fcmToken: "guest_fcm_token",
			});
			const jwtToken = createJwtToken(guestUser._id, guestUser.email);
			const responseUser = { ...guestUser.toObject(), token: jwtToken };
			return ServiceResponse.success<User>("Guest user registered successfully", responseUser, StatusCodes.CREATED);
		} catch (ex) {
			logger.error(`An error occurred while creating guest users: ${(ex as Error).message}`);
			return ServiceResponse.failure(
				"An error occurred while creating guest users.",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// Retrieves a single user by their ID
	async findById(id: string): Promise<ServiceResponse<User | null>> {
		try {
			const user = await this.userRepository.findByIdAsync(id);
			if (!user) {
				return ServiceResponse.failure("User not found", null, StatusCodes.NOT_FOUND);
			}
			return ServiceResponse.success<User>("User found", user);
		} catch (ex) {
			const errorMessage = `Error finding user with id ${id}:, ${(ex as Error).message}`;
			logger.error(errorMessage);
			return ServiceResponse.failure("An error occurred while finding user.", null, StatusCodes.INTERNAL_SERVER_ERROR);
		}
	}

	// -----------------------------
	// Logout (dummy for stateless JWT)
	// -----------------------------
	async logout(_token: string): Promise<ServiceResponse<{ message: string }>> {
		// In stateless JWT, logout can be handled client-side or with token blacklisting
		return ServiceResponse.success("Logout successful", { message: "Logged out" });
	}

	// -----------------------------
	// Get profile
	// -----------------------------
	async getProfile(userId?: string): Promise<ServiceResponse<User | null>> {
		if (!userId) return ServiceResponse.failure("Unauthorized", null, StatusCodes.UNAUTHORIZED);
		return this.findById(userId);
	}

	// -----------------------------
	// Update profile
	// -----------------------------
	async updateProfile(userId: string | undefined, dto: UpdateProfileDTO): Promise<ServiceResponse<User | null>> {
		if (!userId) return ServiceResponse.failure("Unauthorized", null, StatusCodes.UNAUTHORIZED);
		const user = await this.userRepository.findByIdAsync(userId);
		logger.info({ user, message: "Fetched user for profile update" });
		if (!user) return ServiceResponse.failure("User not found", null, StatusCodes.NOT_FOUND);

		if (dto.preferences && Object.keys(dto.preferences).length > 0) {
			dto.preferences = {
				...user.preferences,
				...dto.preferences
			}
		}

		if (dto.streak && Object.keys(dto.streak).length > 0) {
			dto.streak = {
				...user.streak,
				...dto.streak
			}
		}
		logger.info({ dto, message: "Prepared dto user data" })
		const updatedData = { ...user, ...dto, updatedAt: new Date() };
		logger.info({ updatedData, message: "Prepared updated user data" });
		const updatedUser = await this.userRepository.updateAsync(userId, {
			$set: dto
		});
		logger.info({ updatedUser, message: "User profile updated" });
		return ServiceResponse.success("Profile updated", updatedUser);
	}

	private async verifyAuthToken(idToken: string, provider: string,): Promise<{ email: string; providerId: string; picture?: string } | null> {
		try {
			const authProviders = appConfig.authProviders;
			logger.info(`Verifying token for provider: ${provider}`);
			if (provider === authProviders.apple) {
				logger.info("Starting Apple login verification...");
				logger.info("Fetching JWKS for Apple...");
				const { payload } = await jwtVerify(idToken, JWKS, {
					issuer: APPLE_ISSUER,
					audience: process.env.APPLE_CLIENT_ID,
				});

				if (!payload?.email || !payload?.sub) return null;

				return {
					email: payload.email as string,
					providerId: payload.sub,
				};
			}

			if (provider === authProviders.google) {
				const ticket = await client.verifyIdToken({
					idToken,
					audience: GOOGLE_CLIENT_ID,
				});

				const payload = ticket.getPayload();
				if (!payload?.email || !payload?.sub) return null;

				return {
					email: payload.email,
					providerId: payload.sub,
					picture: payload.picture,
				};
			}

			return null;
		} catch (error) {
			logger.error(`Error verifying auth token for provider ${provider}: ${(error as Error).message}`);
			return null;
		}
	}

	private async upgradeGuestUser(payload: upgradeGuestUserDTO): Promise<ServiceResponse<User | null>> {

		const guestUser = await this.userRepository.findByIdAsync(payload.guestId);
		if (!guestUser) {
			return ServiceResponse.failure("Guest user not found", null, StatusCodes.NOT_FOUND);
		}

		Object.assign(guestUser, {
			provider: payload.provider,
			providerId: payload.providerId,
			email: payload.email,
			firstName: payload.firstName,
			lastName: payload.lastName,
			deviceId: payload.deviceId,
			fcmToken: payload.fcmToken,
		});

		await this.userRepository.updateAsync(guestUser._id, guestUser);

		logger.info({ guestUser, message: "Upgraded guest user to registered user" });

		return ServiceResponse.success<User>(
			"User registered successfully",
			guestUser,
			StatusCodes.CREATED
		);
	}

	private async updateOrCreateUser(params: updateOrCreateUserDTO): Promise<User> {

		let user = await this.userRepository.findByEmailAsync(params.email);

		if (!user) {
			user = await this.userRepository.saveAsync({
				email: params.email,
				provider: params.provider,
				providerId: params.providerId,
				firstName: params.firstName,
				lastName: params.lastName,
				picture: params.picture,
				deviceId: params.deviceId,
				fcmToken: params.fcmToken,
			});

			logger.info({ user, message: "Created new user" });
			return user;
		}

		Object.assign(user, {
			deviceId: params.deviceId,
			fcmToken: params.fcmToken,
		});

		await this.userRepository.updateAsync(user._id, user);
		logger.info({ user, message: "Updated existing user" });

		return user.toObject();
	}

}

export const userService = new UserService();
