import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { parse } from '../../common/validation/validation';
import { authValidation } from './auth.validation';
import { authService } from './auth.service';
import { authentication } from '../../middleware/authentication.middleware';

export const authController = Router();
authController.use(rateLimit({ windowMs: 15 * 60e3, limit: 50 }));
authController.post('/register', async (req, res) => {
  res.json(await authService.register(parse(authValidation.register, req.body)));
});
authController.post('/verify-email', async (req, res) => {
  res.json(await authService.verifyEmail(parse(authValidation.verify, req.body)));
});
authController.post('/resend-otp', async (req, res) => {
  res.json(await authService.resend(parse(authValidation.email, req.body)));
});
authController.post('/login', async (req, res) => {
  res.json(await authService.login(parse(authValidation.login, req.body)));
});
authController.post('/refresh', async (req, res) => {
  res.json(await authService.refresh(parse(authValidation.refresh, req.body)));
});
authController.post('/forgot-password', async (req, res) => {
  res.json(await authService.forgot(parse(authValidation.email, req.body)));
});
authController.post('/reset-password', async (req, res) => {
  res.json(await authService.reset(parse(authValidation.reset, req.body)));
});
authController.post('/google', async (req, res) => {
  res.json(await authService.google(parse(authValidation.google, req.body)));
});
authController.post('/logout', authentication, async (_req, res) => {
  res.json(await authService.logout(res.locals.sid));
});
