import { type Document, model, Schema } from "mongoose";

export interface IUser extends Document {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    password?: string | undefined;
    provider: string;
    providerId: string;
    deviceId: string;
    fcmToken: string;
    picture: string;
    level: "beginner" | "intermediate" | "advanced";
    dailyGoal: number;
    streak: {
        current: number;
        longest: number;
        lastActiveDate?: Date;
    };
    preferences: {
        language: string;
        theme: "light" | "dark";
        notifications: boolean;
    };
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema(
    {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        email: { type: String, unique: true, required: true },
        password: String,
        provider: { type: String, enum: ["google", "apple", "guest"], required: true },
        providerId: { type: String, required: true },
        deviceId: { type: String, required: true },
        fcmToken: { type: String, required: true },
        picture: String,
        level: {
            type: String,
            enum: ["beginner", "intermediate", "advanced"],
            default: "beginner",
        },

        dailyGoal: { type: Number, default: 5 },

        streak: {
            current: { type: Number, default: 0 },
            longest: { type: Number, default: 0 },
            lastActiveDate: Date,
        },

        preferences: {
            language: { type: String, default: "en" },
            theme: { type: String, enum: ["light", "dark"], default: "light" },
            notifications: { type: Boolean, default: true },
        },
    },
    { timestamps: true },
);

export default model<IUser>("User", userSchema);
// export default model("User", userSchema);
