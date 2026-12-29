import { User } from '../models/user.model';
import { Repository } from './base.repository';

export const userRepo = new Repository(User);
