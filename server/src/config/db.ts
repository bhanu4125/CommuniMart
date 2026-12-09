import mongoose from 'mongoose';
import { env } from './env';

export const connectDB = async (): Promise<void> => {
  try {
    const mongoUri = env.MONGO_URI;
    await mongoose.connect(mongoUri);
    console.log(`✅ MongoDB Connected successfully to: ${mongoUri}`);
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);
    process.exit(1);
  }
};

