import { Session } from '../models/session.model';
import { Repository } from './base.repository';

export const sessionRepo = new Repository(Session);
