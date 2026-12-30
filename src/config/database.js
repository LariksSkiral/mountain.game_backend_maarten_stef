// Connects to MongoDB with Mongoose.
import mongoose from 'mongoose';

export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is missing. Copy .env.example to .env.');
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
}
