import { roles } from '@/common/db/schema';
import { z } from 'zod';

export const signUpSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  age: z.number().min(0, 'Age must be a positive number'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  blocked: z.boolean().optional(),
  id: z.number().optional(),
  createdAt: z.date().optional(),
  role: z.enum(roles).optional(),
});
