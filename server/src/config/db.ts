import mongoose from 'mongoose';
import { CategoryService } from '../modules/categories/category.service';

export const connectDB = async (): Promise<void> => {
  try {
    const mongoUri =
      process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/communimart';
    await mongoose.connect(mongoUri);
    await CategoryService.ensureDefaults();
    console.log('MongoDB Connected successfully.');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

export const disconnectDB = async (): Promise<void> => {
  await mongoose.disconnect();
};
