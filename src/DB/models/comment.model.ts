import { opts } from './common';
import { Schema, model } from 'mongoose';
import { ref } from './common';

export const Comment = model(
  'Comment',
  new Schema({ post: ref('Post'), author: ref('User'), content: String }, opts),
);
