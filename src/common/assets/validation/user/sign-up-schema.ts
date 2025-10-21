import { roles } from '@/common/db/schema';
import { z } from 'zod';

export const signUpSchema = z.object({
  name: z.string().min(1, 'Name is required').describe('User full name'),
  age: z.number().min(0, 'Age must be a positive number').describe('User age'),
  email: z.string().email('Invalid email format').describe('User email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long').describe('User password'),
  blocked: z.boolean().describe('Is user blocked'),
  id: z.number().describe('User ID'),
  createdAt: z.date().describe('Account creation date'),
  role: z.enum(roles).describe('User role'),
});
