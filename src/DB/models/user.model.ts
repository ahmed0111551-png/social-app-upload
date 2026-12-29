import { opts } from './common';
import { Schema, model } from 'mongoose';

const users = [{ type: Schema.Types.ObjectId, ref: 'User' }];

const otp = { hash: String, purpose: String, expiresAt: Date, attempts: Number };
export const User = model(
  'User',
  new Schema(
    {
      firstName: String,
      lastName: String,
      email: { type: String, unique: true, required: true },
      password: String,
      googleId: String,
      verified: { type: Boolean, default: false },
      bio: { type: String, default: '' },
      isPrivate: { type: Boolean, default: false },
      followers: users,
      following: users,
      requests: users,
      otp,
    },
    opts,
  ),
);
