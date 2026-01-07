import { Document, Schema, Types, model } from "mongoose";

export interface ILesson extends Document {
    title: string;
    description?: string;
    level?: "beginner" | "intermediate" | "advanced";
    content: string;
    relatedWordIds?: Types.ObjectId[];
    order?: number;
    isPremium: boolean;
}

const lessonSchema = new Schema<ILesson>(
    {
        title: { type: String, required: true },
        description: String,
        level: { type: String, enum: ["beginner", "intermediate", "advanced"] },
        content: { type: String, required: true },
        relatedWordIds: [{ type: Schema.Types.ObjectId, ref: "Word" }],
        order: Number,
        isPremium: { type: Boolean, default: false }
    },
    { timestamps: true }
);

export default model<ILesson>("Lesson", lessonSchema);
