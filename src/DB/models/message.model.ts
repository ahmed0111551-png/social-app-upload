import { opts } from './common';
import { Schema, model } from 'mongoose';
import { ref } from './common';

export const Message = model(
  'Message',
  new Schema({ sender: ref('User'), receiver: ref('User'), content: String }, opts),
);
