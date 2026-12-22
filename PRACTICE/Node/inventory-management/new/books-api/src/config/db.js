import mongoose from 'mongoose';

export async function connectDB(uri) {
    if (!uri) {
        throw new Error("The Mongo URI is missing")
    }
    await mongoose.connect(uri);
    console.log("DB connected");
}