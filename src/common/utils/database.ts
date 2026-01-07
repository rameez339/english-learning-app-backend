import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://alirameez820_db_user:31BffQm9jdFQwb5l@cluster0.smfpnhp.mongodb.net/english-learning-app?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(MONGODB_URI);

const db = mongoose.connection;

db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
    console.log('Connected to MongoDB');
});

export default db;