import CategoryModel from "@/models/CategoryModel";
import WordModel from "@/models/WordModel";
import UserWordModel from "@/models/UserWordModel";
import mongoose from "mongoose";

export class ContentRepository {
	async searchWords(query: string) {
		return WordModel.find({ word: new RegExp(query, "i") })
	}

	async findWordById(id: string) {
		return WordModel.findById(id);
	}

	async findCategories(userId: string) {
		const userObjectId = new mongoose.Types.ObjectId(userId);

		return CategoryModel.aggregate([
			// 1️⃣ Total words per category
			{
				$lookup: {
					from: "words",
					localField: "_id",
					foreignField: "categoryId",
					as: "words",
				},
			},

			// 2️⃣ Completed (mastered) words by user
			{
				$lookup: {
					from: "userwords", // ✅ correct collection name
					let: { categoryId: "$_id" },
					pipeline: [
						{
							$match: {
								$expr: { $eq: ["$userId", userObjectId] }, // ✅ ObjectId match
								status: "mastered",
							},
						},
						{
							$lookup: {
								from: "words",
								localField: "wordId",
								foreignField: "_id",
								as: "word",
							},
						},
						{ $unwind: "$word" },
						{
							$match: {
								$expr: { $eq: ["$word.categoryId", "$$categoryId"] },
							},
						},
					],
					as: "completedWords",
				},
			},

			// 3️⃣ Accurate counts + percentage
			{
				$addFields: {
					totalWords: { $size: "$words" },
					masteredWords: { $size: "$completedWords" },
					completionPercentage: {
						$cond: [
							{ $eq: [{ $size: "$words" }, 0] },
							0,
							{
								$round: [
									{
										$multiply: [
											{
												$divide: [
													{ $size: "$completedWords" },
													{ $size: "$words" },
												],
											},
											100,
										],
									},
									2,
								],
							},
						],
					},
				},
			},

			// 4️⃣ Cleanup
			{
				$project: {
					words: 0,
					completedWords: 0,
				},
			},
		]);
	}

	async findWordsByCategory(categoryId: string) {
		return WordModel.find({ categoryId });
	}

	async findWordOfDay() {
		return WordModel.findOne().sort({ createdAt: -1 });
	}

	async findLessons() {
		return []; // Placeholder for lessons
	}

	async saveMyWord(data: { userId: string, wordId: string }) {
		const newSaveWord = new UserWordModel(data);
		return newSaveWord.save();
	}

	async getMyWords(userId: string) {
		return UserWordModel.find({ userId });
	}

	async removeMyWord(data: { userId: string, wordId: string }) {
		return UserWordModel.findOneAndDelete({ userId: data.userId, wordId: data.wordId });
	}
}
