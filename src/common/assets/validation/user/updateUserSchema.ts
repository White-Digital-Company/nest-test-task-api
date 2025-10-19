import { roles } from '@/common/db/schema';
import { z } from 'zod';

export const updateUserSchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  age: z.number().min(0, 'Age must be a positive number').optional(),
  email: z.string().email('Invalid email format').optional(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .optional(),
  blocked: z.boolean().optional(),
  role: z.enum(roles).optional(),
});

export type UpdateUserSchema = z.infer<typeof updateUserSchema>;
