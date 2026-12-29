import { id } from '../../common/validation/validation';
import { content } from '../../common/validation/validation';
import { postRepo } from '../../DB/repository/post.repository';
import { commentRepo } from '../../DB/repository/comment.repository';
import { ensureExists } from '../../common/utils/guards';
import { owned } from '../../common/utils/guards';
import { getUser } from '../user/user.helpers';
import { assertAccess } from '../user/user.helpers';

export const postService = {
  create: (me: string, content: string) => postRepo.create({ author: me, content }),
  mine: (me: string, page: number) => postRepo.find({ author: me }, page),
  async feed(me: string, page: number) {
    const u = await getUser(me);
    return postRepo.find({ author: { $in: [u._id, ...u.following] } }, page);
  },
  async get(me: string, id: string) {
    const p = ensureExists(await postRepo.findById(id), 'Post');
    await assertAccess(me, p.author);
    return p;
  },
  async update(me: string, id: string, content: string) {
    await owned(postRepo, me, id, 'Post');
    return postRepo.update(id, { content });
  },
  async remove(me: string, id: string) {
    await owned(postRepo, me, id, 'Post');
    await commentRepo.deleteMany({ post: id });
    await postRepo.delete(id);
    return true;
  },
};
