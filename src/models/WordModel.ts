import { Document, Schema, model, Types } from "mongoose";

export interface IWord extends Document {
    categoryId: Types.ObjectId;
    word: string;
    phonetic?: string;
    meaning: string;
    partOfSpeech?: string;
    exampleSentence?: string;
    synonyms?: string[];
    antonyms?: string[];
    audioUrl?: string;
    imageUrl?: string;
    difficulty?: number;
    tags?: string[];
}


const wordSchema = new Schema<IWord>(
    {
        categoryId: { type: Types.ObjectId, ref: "Category", required: true },
        word: { type: String, required: true, index: true },
        phonetic: String,
        meaning: { type: String, required: true },
        partOfSpeech: String,

        exampleSentence: String,
        synonyms: [String],
        antonyms: [String],

        audioUrl: String,
        imageUrl: String,

        difficulty: { type: Number, min: 1, max: 5 },
        tags: [String]
    },
    { timestamps: true }
);
// add indexes for faster search on 'word' field
wordSchema.index({ word: "text" });

export default model<IWord>("Word", wordSchema);
