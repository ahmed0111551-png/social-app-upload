import { Router } from 'express';
import { parse } from '../../common/validation/validation';
import { profileSchema } from './user.validation';
import { userService } from './user.service';
import { authentication } from '../../middleware/authentication.middleware';
import { paramId } from '../../common/utils/request';
import { pageOf } from '../../common/utils/request';

export const userController = Router();
userController.use(authentication);
userController.get('/me', async (req, res) => {
  const me = res.locals.userId;
  res.json(await userService.profile(me));
});
userController.patch('/me', async (req, res) => {
  const me = res.locals.userId;
  res.json(await userService.update(me, parse(profileSchema, req.body)));
});
userController.get('/search', async (req, res) => {
  const me = res.locals.userId;
  res.json(await userService.search(String(req.query.q ?? ''), pageOf(req)));
});
userController.get('/suggestions', async (req, res) => {
  const me = res.locals.userId;
  res.json(await userService.suggestions(me));
});
userController.get('/:id', async (req, res) => {
  const me = res.locals.userId;
  res.json(await userService.profile(me, paramId(req)));
});
userController.post('/:id/follow', async (req, res) => {
  const me = res.locals.userId;
  res.json(await userService.follow(me, paramId(req)));
});
userController.delete('/:id/follow', async (req, res) => {
  const me = res.locals.userId;
  res.json(await userService.unfollow(me, paramId(req)));
});
userController.post('/requests/:id', async (req, res) => {
  const me = res.locals.userId;
  res.json(await userService.answerRequest(me, paramId(req), true));
});
userController.delete('/requests/:id', async (req, res) => {
  const me = res.locals.userId;
  res.json(await userService.answerRequest(me, paramId(req), false));
});
