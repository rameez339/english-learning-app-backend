import CategoryModel from "@/models/CategoryModel";
import WordModel from "@/models/WordModel";

export class ContentRepository {
	async searchWords(query: string) {
		return WordModel.find({ word: new RegExp(query, "i") })
	}

	async findWordById(id: string) {
		return WordModel.findById(id);
	}

	async findCategories() {
		return CategoryModel.find();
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
}
