import type { IUser } from "../../models/UserModel";

import UserModel from "../../models/UserModel";

export class UserRepository {
	// Fetch all users
	async findAllAsync(): Promise<IUser[]> {
		return UserModel.find().exec();
	}

	// Fetch by ID
	async findByIdAsync(id: string): Promise<IUser | null> {
		return UserModel.findById(id).exec();
	}

	// Fetch by Email
	async findByEmailAsync(email: string): Promise<IUser | null> {
		return UserModel.findOne({ email }).exec();
	}

	// Save new user
	async saveAsync(user: Partial<IUser>): Promise<IUser> {
		const newUser = new UserModel(user);
		return newUser.save();
	}

	// Update existing user
	async updateAsync(id: string, update: Partial<IUser>): Promise<IUser | null> {
		return UserModel.findByIdAndUpdate(id, update, { new: true }).exec();
	}
}
