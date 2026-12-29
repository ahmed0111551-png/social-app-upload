import { AppError } from '../../common/exceptions/app.error';
import { id } from '../../common/validation/validation';
import { content } from '../../common/validation/validation';
import { postRepo } from '../../DB/repository/post.repository';
import { commentRepo } from '../../DB/repository/comment.repository';
import { ensureExists } from '../../common/utils/guards';
import { owned } from '../../common/utils/guards';
import { postService } from '../post/post.service';

export const commentService = {
  async create(me: string, postId: string, content: string) {
    await postService.get(me, postId);
    return commentRepo.create({ post: postId, author: me, content });
  },
  async list(me: string, postId: string, page: number) {
    await postService.get(me, postId);
    return commentRepo.find({ post: postId }, page);
  },
  async get(me: string, id: string) {
    const c = ensureExists(await commentRepo.findById(id), 'Comment');
    await postService.get(me, String(c.post));
    return c;
  },
  async update(me: string, id: string, content: string) {
    await owned(commentRepo, me, id, 'Comment');
    return commentRepo.update(id, { content });
  },
  async remove(me: string, id: string) {
    const c = ensureExists(await commentRepo.findById(id), 'Comment');
    const post = await postRepo.findById(c.post);
    if (String(c.author) !== me && String(post?.author) !== me)
      throw new AppError('Not allowed', 403);
    await commentRepo.delete(id);
    return true;
  },
};
