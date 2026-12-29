import { Message } from '../models/message.model';
import { Repository } from './base.repository';

export const messageRepo = new Repository(Message);
