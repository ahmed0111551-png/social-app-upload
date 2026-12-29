import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../common/exceptions/app.error';
import { sessionRepo } from '../../DB/repository/session.repository';

const WEEK = 7 * 864e5;
export async function issue(userId: any) {
  const s = await sessionRepo.create({ userId, expiresAt: new Date(Date.now() + WEEK) });
  const payload = { sub: String(userId), sid: String(s._id) };
  return {
    accessToken: jwt.sign(payload, env.ACCESS_SECRET, { expiresIn: '15m' }),
    refreshToken: jwt.sign(payload, env.REFRESH_SECRET, { expiresIn: '7d' }),
  };
}
export function decode(token: string, secret: string) {
  try {
    return jwt.verify(token, secret) as { sub: string; sid: string };
  } catch {
    throw new AppError('Invalid or expired token', 401);
  }
}
export async function authenticate(token?: string) {
  const p = decode(token?.replace(/^Bearer /, '') ?? '', env.ACCESS_SECRET);
  if (!(await sessionRepo.findById(p.sid))) throw new AppError('Session revoked', 401);
  return { userId: p.sub, sid: p.sid };
}
