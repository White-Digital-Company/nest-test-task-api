import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

export const RegisterSchema = z
  .object({
    username: z.string().trim().min(3).max(32),
    email: z.email().trim().max(256),
    password: z.string().min(8).max(128),
  })
  .strict();

export class RegisterDto extends createZodDto(RegisterSchema) {}
export type Register = z.infer<typeof RegisterSchema>;