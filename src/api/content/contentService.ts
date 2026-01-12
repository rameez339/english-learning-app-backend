import { StatusCodes } from "http-status-codes";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { ContentRepository } from "./contentRepository";

export class ContentService {
	private repo = new ContentRepository();

	async searchWords(query: string) {
		const words = await this.repo.searchWords(query);
		return ServiceResponse.success("Words fetched", words);
	}

	async getWordById(id: string) {
		const word = await this.repo.findWordById(id);
		if (!word) {
			return ServiceResponse.failure("Word not found", null, StatusCodes.NOT_FOUND);
		}
		return ServiceResponse.success("Word fetched", word);
	}

	async getCategories(userId: string | undefined) {
		if (!userId) return ServiceResponse.failure("Unauthorized", null, StatusCodes.UNAUTHORIZED);
		return ServiceResponse.success("Categories fetched", await this.repo.findCategories(userId));
	}

	async getWordsByCategory(categoryId: string) {
		return ServiceResponse.success(
			"Category words fetched",
			await this.repo.findWordsByCategory(categoryId)
		);
	}

	async getWordOfDay() {
		return ServiceResponse.success("Word of the day", await this.repo.findWordOfDay());
	}

	async getLessons() {
		return ServiceResponse.success("Lessons fetched", await this.repo.findLessons());
	}

	async saveMyWordSchema(data: { userId: string, wordId: string }) {
		return ServiceResponse.success("Saved in my words list successfully", await this.repo.saveMyWord(data));
	}

	async myWords(userId: string | undefined) {
		if (!userId) return ServiceResponse.failure("Unauthorized", null, StatusCodes.UNAUTHORIZED);
		return ServiceResponse.success("My words fetched", await this.repo.getMyWords(userId));
	}

	async removeWord(data: { userId: string, wordId: string }) {
		if (!data.userId) return ServiceResponse.failure("Unauthorized", null, StatusCodes.UNAUTHORIZED);
		return ServiceResponse.success("Removed from my words list successfully", await this.repo.removeMyWord(data));

	}
}

export const contentService = new ContentService();
