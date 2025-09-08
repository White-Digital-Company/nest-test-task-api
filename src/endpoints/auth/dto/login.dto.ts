import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

export const LoginSchema = z
  .object({
    email: z.email().trim().max(256),
    password: z.string().min(8).max(128),
  })
  .strict();

export class LoginDto extends createZodDto(LoginSchema) {}
export type Login = z.infer<typeof LoginSchema>;