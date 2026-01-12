import mongoose from 'mongoose';
import { env } from "@/common/utils/envConfig";

const MONGODB_URI = env.DATABASE_URL;
mongoose.connect(MONGODB_URI);

const db = mongoose.connection;

db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
    console.log('Connected to MongoDB');
});

export default db;