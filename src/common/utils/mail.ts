import nodemailer from 'nodemailer';
import { env } from '../../config/env';

const mailer = env.SMTP_USER
  ? nodemailer.createTransport({
      service: 'gmail',
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
  : null;
export async function sendMail(to: string, subject: string, text: string) {
  if (!mailer) return console.log(`[mail] ${to} | ${subject} | ${text}`);
  await mailer.sendMail({ from: env.SMTP_USER, to, subject, text });
}
