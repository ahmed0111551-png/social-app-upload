import { z } from 'zod';
import { email } from '../../common/validation/validation';
import { password } from '../../common/validation/validation';

const name = z.string().trim().min(2).max(30);
const otp = z.string().length(6);
export const authValidation = {
  register: z.object({ firstName: name, lastName: name, email, password }),
  login: z.object({ email, password }),
  email: z.object({ email }),
  verify: z.object({ email, otp }),
  reset: z.object({ email, otp, password }),
  refresh: z.object({ refreshToken: z.string() }),
  google: z.object({ idToken: z.string() }),
};
