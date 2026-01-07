import { Document, Schema, Types, model } from "mongoose";

export interface IUserLesson extends Document {
    userId: Types.ObjectId;
    lessonId: Types.ObjectId;
    status: "not_started" | "in_progress" | "completed";
    completedAt?: Date;
    score?: number;
}

const userLessonSchema = new Schema<IUserLesson>(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        lessonId: { type: Schema.Types.ObjectId, ref: "Lesson", required: true },

        status: {
            type: String,
            enum: ["not_started", "in_progress", "completed"],
            default: "not_started"
        },

        completedAt: Date,
        score: Number
    },
    { timestamps: true }
);

export default model<IUserLesson>("UserLesson", userLessonSchema);
