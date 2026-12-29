import { decode } from './token.service';
import { randomInt } from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import bcrypt from 'bcryptjs';
import { env } from '../../config/env';
import { AppError } from '../../common/exceptions/app.error';
import { email } from '../../common/validation/validation';
import { password } from '../../common/validation/validation';
import { sendMail } from '../../common/utils/mail';
import { userRepo } from '../../DB/repository/user.repository';
import { sessionRepo } from '../../DB/repository/session.repository';
import { issue } from './token.service';

async function sendOtp(user: any, purpose: 'verify' | 'reset') {
  const code = String(randomInt(100000, 1000000));
  user.otp = {
    hash: await bcrypt.hash(code, 10),
    purpose,
    expiresAt: new Date(Date.now() + 6e5),
    attempts: 0,
  };
  await user.save();
  await sendMail(
    user.email,
    purpose === 'verify' ? 'Verify your email' : 'Reset your password',
    `Your code: ${code}`,
  );
}
async function useOtp(email: string, code: string, purpose: string) {
  // count the attempt atomically to stop parallel guessing
  const user = await userRepo
    .findOne({
      email,
      'otp.purpose': purpose,
      'otp.expiresAt': { $gt: new Date() },
      'otp.attempts': { $lt: 5 },
    })
    .updateOne({ $inc: { 'otp.attempts': 1 } })
    .then((r) => (r.modifiedCount ? userRepo.findOne({ email }) : null));
  if (!user || !(await bcrypt.compare(code, user.otp.hash)))
    throw new AppError('Invalid or expired code');
  user.otp = undefined;
  return user;
}

export const authService = {
  async register(d: any) {
    if (await userRepo.findOne({ email: d.email }))
      throw new AppError('Email already used', 409);
    const user = await userRepo.create({
      ...d,
      password: await bcrypt.hash(d.password, 12),
    });
    await sendOtp(user, 'verify');
    return { message: 'Check your email for the code' };
  },
  async verifyEmail({ email, otp }: any) {
    const user = await useOtp(email, otp, 'verify');
    user.verified = true;
    await user.save();
    return { message: 'Email verified' };
  },
  async resend({ email }: any) {
    const user = await userRepo.findOne({ email, verified: false });
    if (user) await sendOtp(user, 'verify');
    return { message: 'If the account needs it, a code was sent' };
  },
  async login({ email, password }: any) {
    const user = await userRepo.findOne({ email });
    if (!user?.password || !(await bcrypt.compare(password, user.password)))
      throw new AppError('Wrong email or password', 401);
    if (!user.verified) throw new AppError('Verify your email first', 403);
    return issue(user._id);
  },
  async refresh({ refreshToken }: any) {
    const p = decode(refreshToken, env.REFRESH_SECRET);
    if (!(await sessionRepo.delete(p.sid))) throw new AppError('Session revoked', 401); // rotation
    return issue(p.sub);
  },
  async logout(sid: string) {
    await sessionRepo.delete(sid);
    return { message: 'Logged out' };
  },
  async forgot({ email }: any) {
    const user = await userRepo.findOne({ email });
    if (user) await sendOtp(user, 'reset');
    return { message: 'If the email exists, a code was sent' };
  },
  async reset({ email, otp, password }: any) {
    const user = await useOtp(email, otp, 'reset');
    user.password = await bcrypt.hash(password, 12);
    user.verified = true;
    await user.save();
    await sessionRepo.deleteMany({ userId: user._id });
    return { message: 'Password changed' };
  },
  async google({ idToken }: any) {
    if (!env.GOOGLE_CLIENT_ID) throw new AppError('Google sign-in not configured', 500);
    const ticket = await new OAuth2Client()
      .verifyIdToken({ idToken, audience: env.GOOGLE_CLIENT_ID })
      .catch(() => {
        throw new AppError('Invalid Google token', 401);
      });
    const g = ticket.getPayload()!;
    if (!g.email_verified) throw new AppError('Google email not verified', 401);
    const email = g.email!.toLowerCase();
    let user = await userRepo.findOne({ email });
    user ??= await userRepo.create({
      email,
      firstName: g.given_name,
      lastName: g.family_name ?? '',
      verified: true,
    });
    if (!user.verified) {
      user.password = undefined;
      user.verified = true;
    } // drop unproven password
    user.googleId = g.sub;
    await user.save();
    return issue(user._id);
  },
};
