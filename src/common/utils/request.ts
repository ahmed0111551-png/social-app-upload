import { Request } from 'express';
import { parse } from '../validation/validation';
import { id } from '../validation/validation';
import { pageSchema } from '../validation/validation';
import { contentSchema } from '../validation/validation';

export const paramId = (req: Request) => parse(id, req.params.id);
export const pageOf = (req: Request) => parse(pageSchema, req.query.page);
export const contentOf = (req: Request) => parse(contentSchema, req.body).content;
