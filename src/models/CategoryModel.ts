import { Document, Schema, model } from "mongoose";

export interface ICategory extends Document {
    name: string;
    description?: string;
    icon?: string;
    isPremium: boolean;
}

const categorySchema = new Schema<ICategory>(
    {
        name: { type: String, required: true },
        description: String,
        icon: String,
        isPremium: { type: Boolean, default: false }
    },
    { timestamps: true }
);

export default model<ICategory>("Category", categorySchema);
