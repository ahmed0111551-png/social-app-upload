import { Post } from '../models/post.model';
import { Repository } from './base.repository';

export const postRepo = new Repository(Post);
