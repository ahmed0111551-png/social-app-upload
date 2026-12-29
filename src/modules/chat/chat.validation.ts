import { z } from 'zod';
import { id } from '../../common/validation/validation';
import { content } from '../../common/validation/validation';

export const messageSchema = z.object({ receiverId: id, content });
