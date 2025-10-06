import { ApiProperty } from '@nestjs/swagger';

import { z } from 'zod';

export const SignInSchema = z.object({
  email: z.email(),
  password: z.string(),
});

export type SignInDto = z.infer<typeof SignInSchema>;

export class SignInDtoClass {
  @ApiProperty({ example: 'john@example.com', description: 'User email' })
  email: string;

  @ApiProperty({ example: 'password123', description: 'User password' })
  password: string;
}