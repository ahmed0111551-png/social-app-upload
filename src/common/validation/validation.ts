import { z } from 'zod';
import { AppError } from '../exceptions/app.error';

export function parse<S extends z.ZodTypeAny>(schema: S, data: unknown): z.infer<S> {
  const r = schema.safeParse(data);
  if (!r.success)
    throw new AppError(
      r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', '),
      422,
    );
  return r.data;
}
export const id = z.string().regex(/^[a-f\d]{24}$/i, 'invalid id');
export const pageSchema = z.coerce.number().int().min(1).default(1);
export const email = z.string().trim().toLowerCase().email();
export const password = z.string().min(8).max(72);
export const content = z.string().trim().min(1).max(2000);
export const contentSchema = z.object({ content });
