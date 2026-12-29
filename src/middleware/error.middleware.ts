import { ErrorRequestHandler } from 'express';
import { AppError } from '../common/exceptions/app.error';

export const errorHandler: ErrorRequestHandler = (e, _req, res, _next) => {
  const status =
    e instanceof AppError ? e.status : e.code === 11000 ? 409 : (e.status ?? 500);
  if (status >= 500) console.error(e);
  res.status(status).json({ error: status >= 500 ? 'Internal server error' : e.message });
};
