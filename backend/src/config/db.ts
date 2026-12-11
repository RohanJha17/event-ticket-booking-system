import mongoose from 'mongoose';
import { env } from './env';

/**
 * Connects to the MongoDB database using the configured URI.
 */
export async function connectDatabase(): Promise<void> {
  await mongoose.connect(env.mongodbUri);
  console.log('Connected to MongoDB');
}
