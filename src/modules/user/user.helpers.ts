import { AppError } from '../../common/exceptions/app.error';
import { id } from '../../common/validation/validation';
import { userRepo } from '../../DB/repository/user.repository';
import { ensureExists } from '../../common/utils/guards';

export const includesId = (list: any[], id: string) => list.some((x) => String(x) === id);
export const getUser = async (id: any) =>
  ensureExists(await userRepo.findOne({ _id: id, verified: true }), 'User');
export const view = (u: any) => ({
  id: String(u._id),
  firstName: u.firstName,
  lastName: u.lastName,
  bio: u.bio,
  isPrivate: u.isPrivate,
  followersCount: u.followers.length,
  followingCount: u.following.length,
});
export async function assertAccess(me: string, ownerId: any) {
  const u = await getUser(ownerId);
  if (u.isPrivate && String(u._id) !== me && !includesId(u.followers, me))
    throw new AppError('This account is private', 403);
}
