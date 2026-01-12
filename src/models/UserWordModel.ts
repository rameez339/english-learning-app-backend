import { Document, Schema, Types, model } from "mongoose";

export interface IUserWord extends Document {
    userId: Types.ObjectId;
    wordId: Types.ObjectId;
    status: "new" | "learning" | "mastered";
    correctCount: number;
    wrongCount: number;
    nextReviewAt?: Date;
    lastReviewedAt?: Date;
    addedFrom?: "category" | "search" | "lesson" | "ai";
}

const userWordSchema = new Schema<IUserWord>(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        wordId: { type: Schema.Types.ObjectId, ref: "Word", required: true },

        status: {
            type: String,
            enum: ["new", "learning", "mastered"],
            default: "new"
        },

        correctCount: { type: Number, default: 0 },
        wrongCount: { type: Number, default: 0 },

        nextReviewAt: Date,
        lastReviewedAt: Date,

        addedFrom: {
            type: String,
            enum: ["category", "search", "lesson", "ai"],
            default: "category"
        }
    },
    { timestamps: true }
);

userWordSchema.index({ userId: 1, nextReviewAt: 1 });

export default model<IUserWord>("UserWord", userWordSchema);
