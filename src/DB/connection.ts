import mongoose from 'mongoose';
import { env } from '../config/env';

export const connectDB = () => mongoose.connect(env.MONGO_URI);
