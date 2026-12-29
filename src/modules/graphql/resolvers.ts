import { AppError } from '../../common/exceptions/app.error';
import { parse } from '../../common/validation/validation';
import { id } from '../../common/validation/validation';
import { pageSchema } from '../../common/validation/validation';
import { content } from '../../common/validation/validation';
import { contentSchema } from '../../common/validation/validation';
import { profileSchema } from '../user/user.validation';
import { userRepo } from '../../DB/repository/user.repository';
import { commentRepo } from '../../DB/repository/comment.repository';
import { userService } from '../user/user.service';
import { postService } from '../post/post.service';
import { commentService } from '../comment/comment.service';
import { messageService } from '../chat/message.service';

const auth =
  (fn: (me: string, args: any) => any) =>
  (_: any, args: any, ctx: { userId?: string }) => {
    if (!ctx.userId) throw new AppError('Authentication required', 401);
    return fn(ctx.userId, args);
  };
const pg = (p: any) => parse(pageSchema, p ?? undefined);
const text = (content: string) => parse(contentSchema, { content }).content;
const date = (d: any) => d.createdAt.toISOString();
const author = (d: any) => userRepo.findById(d.author);

export const resolvers = {
  Query: {
    me: auth((me) => userService.profile(me)),
    profile: auth((me, a) => userService.profile(me, parse(id, a.id))),
    feed: auth((me, a) => postService.feed(me, pg(a.page))),
    post: auth((me, a) => postService.get(me, parse(id, a.id))),
    messages: auth((me, a) =>
      messageService.history(me, parse(id, a.userId), pg(a.page)),
    ),
  },
  Mutation: {
    updateProfile: auth((me, a) =>
      userService.update(me, parse(profileSchema, { ...a.input })),
    ),
    createPost: auth((me, a) => postService.create(me, text(a.content))),
    updatePost: auth((me, a) => postService.update(me, parse(id, a.id), text(a.content))),
    deletePost: auth((me, a) => postService.remove(me, parse(id, a.id))),
    createComment: auth((me, a) =>
      commentService.create(me, parse(id, a.postId), text(a.content)),
    ),
    follow: auth(
      async (me, a) => (await userService.follow(me, parse(id, a.userId))).status,
    ),
  },
  Post: {
    createdAt: date,
    author,
    comments: (p: any, a: any) => commentRepo.find({ post: p._id }, pg(a.page)),
  },
  Comment: { createdAt: date, author },
  Message: {
    createdAt: date,
    senderId: (m: any) => m.sender,
    receiverId: (m: any) => m.receiver,
  },
};
