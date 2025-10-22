import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SignInSchema = z.object({
  email: z.email(),
  password: z.string(),
});

export class SignInDto extends createZodDto(SignInSchema) {}