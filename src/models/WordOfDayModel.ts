import { Document, Schema, Types, model } from "mongoose";

export interface IWordOfDay extends Document {
    date: Date;
    wordId: Types.ObjectId;
}

const wordOfDaySchema = new Schema<IWordOfDay>(
    {
        date: { type: Date, required: true, unique: true },
        wordId: { type: Schema.Types.ObjectId, ref: "Word", required: true }
    },
    { timestamps: true }
);

export default model<IWordOfDay>("WordOfDay", wordOfDaySchema);
