import axios from "axios";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { logger } from "@/server";

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const GEMINI_MODEL = "gemini-2.5-flash";

export class AIService {
	private apiKey: string = process.env.GEMINI_API_KEY || "AIzaSyDBgIM30duqeqT5of3wkE7j6DwYAD8ix0g";

	private async callGemini(messages: any[]) {
		try {
			const response = await axios.post(
				GEMINI_API_URL,
				{
					model: GEMINI_MODEL,
					messages,
				},
				{
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${this.apiKey}`,
					},
					timeout: 15000, // 15 seconds timeout
				}
			);

			return response.data;
		} catch (error: any) {
			logger.error("Gemini API request failed", error.response?.data || error.message);
			return null;
		}
	}

	// ------------------------
	// Chat endpoint
	// ------------------------
	async chat(message: string, context?: string, conversationId?: string) {
		const messages: any[] = [
			{ role: "system", content: "You are a helpful English learning assistant." },
		];

		if (context) messages.push({ role: "system", content: context });
		messages.push({ role: "user", content: message });

		const geminiResult: any = await this.callGemini(messages);
		const reply = geminiResult?.choices?.[0]?.message?.content || "";

		return ServiceResponse.success("AI chat response", { reply, conversationId });
	}

	// ------------------------
	// Grammar / Sentence Correction
	// ------------------------
	async correct(text: string, mode?: string) {
		const prompt = `Correct this sentence${mode ? ` in ${mode} style` : ""}: "${text}"`;

		const messages = [
			{ role: "system", content: "You are an expert English grammar corrector." },
			{ role: "user", content: prompt },
		];

		const geminiResult: any = await this.callGemini(messages);
		const corrected = geminiResult?.choices?.[0]?.message?.content || "";

		return ServiceResponse.success("Text corrected", {
			original: text,
			corrected,
			explanation: `Corrected using ${mode || "standard"} style.`,
		});
	}

	// ------------------------
	// Word Explanation
	// ------------------------
	async wordExplain(word: string, level?: string) {
		const prompt = `Explain the word "${word}"${level ? ` for a ${level} learner` : ""}, include meaning, example, synonyms.`;

		const messages = [
			{ role: "system", content: "You are an English vocabulary coach." },
			{ role: "user", content: prompt },
		];

		const geminiResult: any = await this.callGemini(messages);
		const explanation = geminiResult?.choices?.[0]?.message?.content || "";

		return ServiceResponse.success("Word explanation", {
			meaning: explanation,
			example: "",
			synonyms: [],
			difficulty: level || "beginner",
		});
	}

	// ------------------------
	// Practice Questions
	// ------------------------
	async practice(type: string, words: string[], level?: string) {
		const wordsList = words.join(", ");
		const prompt = `Generate ${type} practice questions for these words: ${wordsList}${level ? ` at ${level} level` : ""}.`;

		const messages = [
			{ role: "system", content: "You are an English practice questions generator." },
			{ role: "user", content: prompt },
		];

		const geminiResult: any = await this.callGemini(messages);
		const raw = geminiResult?.choices?.[0]?.message?.content || "";

		return ServiceResponse.success("Practice questions", {
			questions: [{ question: raw, answer: "" }],
		});
	}

	// ------------------------
	// Lesson Help
	// ------------------------
	async lessonHelp(topic: string, level?: string) {
		const prompt = `Explain the lesson topic "${topic}"${level ? ` for a ${level} learner` : ""} with examples.`;

		const messages = [
			{ role: "system", content: "You are an English lesson explainer." },
			{ role: "user", content: prompt },
		];

		const geminiResult: any = await this.callGemini(messages);
		const explanation = geminiResult?.choices?.[0]?.message?.content || "";

		return ServiceResponse.success("Lesson explanation", {
			explanation,
			examples: [explanation],
		});
	}
}

export const aiService = new AIService();
