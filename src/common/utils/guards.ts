import { AppError } from '../exceptions/app.error';
import { id } from '../validation/validation';
import { Repository } from '../../DB/repository/base.repository';

export const ensureExists = <T>(x: T, what: string): T => {
  if (!x) throw new AppError(`${what} not found`, 404);
  return x;
};
export async function owned(repo: Repository, me: string, id: string, what: string) {
  const doc = ensureExists(await repo.findById(id), what);
  if (String(doc.author) !== me) throw new AppError('Not allowed', 403);
  return doc;
}
