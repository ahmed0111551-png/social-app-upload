import { RequestHandler } from 'express';
import { authenticate } from '../modules/auth/token.service';

export const authentication: RequestHandler = async (req, res, next) => {
  res.locals = await authenticate(req.headers.authorization);
  next();
};
