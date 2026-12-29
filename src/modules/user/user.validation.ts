import { z } from 'zod';

const name = z.string().trim().min(2).max(30);
export const profileSchema = z
  .object({
    firstName: name,
    lastName: name,
    bio: z.string().max(200),
    isPrivate: z.boolean(),
  })
  .partial()
  .strict();
