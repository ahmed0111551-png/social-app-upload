import { Router } from 'express';
import { postService } from './post.service';
import { commentService } from '../comment/comment.service';
import { authentication } from '../../middleware/authentication.middleware';
import { paramId } from '../../common/utils/request';
import { pageOf } from '../../common/utils/request';
import { contentOf } from '../../common/utils/request';

export const postController = Router();
postController.use(authentication);
postController.post('/', async (req, res) => {
  const me = res.locals.userId;
  res.json(await postService.create(me, contentOf(req)));
});
postController.get('/', async (req, res) => {
  const me = res.locals.userId;
  res.json(await postService.mine(me, pageOf(req)));
});
postController.get('/:id', async (req, res) => {
  const me = res.locals.userId;
  res.json(await postService.get(me, paramId(req)));
});
postController.patch('/:id', async (req, res) => {
  const me = res.locals.userId;
  res.json(await postService.update(me, paramId(req), contentOf(req)));
});
postController.delete('/:id', async (req, res) => {
  const me = res.locals.userId;
  res.json(await postService.remove(me, paramId(req)));
});
postController.post('/:id/comments', async (req, res) => {
  const me = res.locals.userId;
  res.json(await commentService.create(me, paramId(req), contentOf(req)));
});
postController.get('/:id/comments', async (req, res) => {
  const me = res.locals.userId;
  res.json(await commentService.list(me, paramId(req), pageOf(req)));
});
