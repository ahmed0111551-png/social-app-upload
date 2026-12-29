import { Comment } from '../models/comment.model';
import { Repository } from './base.repository';

export const commentRepo = new Repository(Comment);
