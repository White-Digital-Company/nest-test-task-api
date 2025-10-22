import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SignUpSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
  name: z.string().min(2),
});

export class SignUpDto extends createZodDto(SignUpSchema) {}