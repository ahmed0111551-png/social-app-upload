import { Schema, model } from 'mongoose';
import { ref } from './common';

export const Session = model(
  'Session',
  new Schema({ userId: ref('User'), expiresAt: { type: Date, expires: 0 } }),
);
