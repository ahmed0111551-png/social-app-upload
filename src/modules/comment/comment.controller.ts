import { Router } from 'express';
import { commentService } from './comment.service';
import { authentication } from '../../middleware/authentication.middleware';
import { paramId } from '../../common/utils/request';
import { contentOf } from '../../common/utils/request';

export const commentController = Router();
commentController.use(authentication);
commentController.get('/:id', async (req, res) => {
  const me = res.locals.userId;
  res.json(await commentService.get(me, paramId(req)));
});
commentController.patch('/:id', async (req, res) => {
  const me = res.locals.userId;
  res.json(await commentService.update(me, paramId(req), contentOf(req)));
});
commentController.delete('/:id', async (req, res) => {
  const me = res.locals.userId;
  res.json(await commentService.remove(me, paramId(req)));
});
