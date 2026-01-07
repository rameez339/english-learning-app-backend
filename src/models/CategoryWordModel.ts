import { Document, Schema, Types, model } from "mongoose";

export interface ICategoryWord extends Document {
    categoryId: Types.ObjectId;
    wordId: Types.ObjectId;
}

const categoryWordSchema = new Schema<ICategoryWord>(
    {
        categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true },
        wordId: { type: Schema.Types.ObjectId, ref: "Word", required: true }
    },
    { timestamps: true }
);

categoryWordSchema.index({ categoryId: 1, wordId: 1 }, { unique: true });

export default model<ICategoryWord>("CategoryWord", categoryWordSchema);
