import { Schema } from 'mongoose';

export const ref = (r: string) => ({
  type: Schema.Types.ObjectId,
  ref: r,
  required: true,
  index: true,
});
export const opts = { timestamps: true };
