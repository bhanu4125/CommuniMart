import mongoose, { ConnectOptions } from 'mongoose';

export const DB_POOL_OPTIONS: ConnectOptions = {
  maxPoolSize: 20,
  minPoolSize: 2,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000
};

let listenersRegistered = false;

const registerConnectionListeners = (): void => {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB runtime connection error:', err);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB connection disconnected');
  });

  mongoose.connection.on('reconnected', () => {
    console.log('MongoDB connection reconnected');
  });
};

export const connectDB = async (): Promise<void> => {
  try {
    registerConnectionListeners();
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/communimart';
    await mongoose.connect(mongoUri, DB_POOL_OPTIONS);
    console.log(`MongoDB connected (pool: ${DB_POOL_OPTIONS.minPoolSize}-${DB_POOL_OPTIONS.maxPoolSize})`);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

export const disconnectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
};
