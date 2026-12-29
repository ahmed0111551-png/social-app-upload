import { opts } from './common';
import { Schema, model } from 'mongoose';
import { ref } from './common';

export const Post = model(
  'Post',
  new Schema({ author: ref('User'), content: String }, opts),
);
