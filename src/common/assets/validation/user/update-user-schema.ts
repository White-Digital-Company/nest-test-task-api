import { roles } from '@/common/db/schema';
import { z } from 'zod';

export const updateUserSchema = z.object({
  name: z.string().min(1, 'Name is required').optional().describe('User full name'),
  age: z.number().min(0, 'Age must be a positive number').optional().describe('User age'),
  email: z.string().email('Invalid email format').optional().describe('User email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .optional()
    .describe('User password'),
  blocked: z.boolean().optional().describe('Is user blocked'),
  role: z.enum(roles).optional().describe('User role'),
});

export type UpdateUserSchema = z.infer<typeof updateUserSchema>;
