import { AppError } from '../../common/exceptions/app.error';
import { id } from '../../common/validation/validation';
import { userRepo } from '../../DB/repository/user.repository';
import { includesId } from './user.helpers';
import { getUser } from './user.helpers';
import { view } from './user.helpers';

export const userService = {
  async profile(me: string, id = me) {
    const u = await getUser(id);
    return me === id
      ? { ...view(u), email: u.email, requests: u.requests.map(String) }
      : view(u);
  },
  async update(me: string, data: object) {
    await userRepo.update(me, data);
    return userService.profile(me);
  },
  async search(q: string, page: number) {
    const rx = new RegExp(q.slice(0, 50).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    return (
      await userRepo.find(
        { verified: true, $or: [{ firstName: rx }, { lastName: rx }] },
        page,
      )
    ).map(view);
  },
  async suggestions(me: string) {
    const u = await getUser(me);
    const not = [u._id, ...u.following];
    let list = await userRepo.find(
      { _id: { $nin: not }, followers: { $in: u.following }, verified: true },
      1,
      10,
    );
    if (!list.length)
      list = await userRepo.find({ _id: { $nin: not }, verified: true }, 1, 10);
    return list.map(view);
  },
  async follow(me: string, id: string) {
    if (me === id) throw new AppError('You cannot follow yourself');
    const u = await getUser(id);
    if (includesId(u.followers, me)) return { status: 'following' };
    if (u.isPrivate) {
      await userRepo.update(id, { $addToSet: { requests: me } });
      return { status: 'requested' };
    }
    await userRepo.update(id, { $addToSet: { followers: me } });
    await userRepo.update(me, { $addToSet: { following: id } });
    return { status: 'following' };
  },
  async unfollow(me: string, id: string) {
    await userRepo.update(id, { $pull: { followers: me, requests: me } });
    await userRepo.update(me, { $pull: { following: id } });
    return { status: 'not_following' };
  },
  async answerRequest(me: string, from: string, accept: boolean) {
    const u = await getUser(me);
    if (!includesId(u.requests, from)) throw new AppError('Request not found', 404);
    await userRepo.update(me, {
      $pull: { requests: from },
      ...(accept && { $addToSet: { followers: from } }),
    });
    if (accept) await userRepo.update(from, { $addToSet: { following: me } });
    return { accepted: accept };
  },
};
