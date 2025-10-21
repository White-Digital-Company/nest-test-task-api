import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email format').describe('User email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long').describe('User password'),
});
