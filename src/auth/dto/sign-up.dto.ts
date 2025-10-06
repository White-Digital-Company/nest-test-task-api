import { ApiProperty } from '@nestjs/swagger';

import { z } from 'zod';

export const SignUpSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
  name: z.string().min(2),
});

export type SignUpDto = z.infer<typeof SignUpSchema>;

export class SignUpDtoClass {
  @ApiProperty({ example: 'john@example.com', description: 'User email' })
  email: string;

  @ApiProperty({ example: 'password123', description: 'User password (min 6 characters)' })
  password: string;

  @ApiProperty({ example: 'John Doe', description: 'User full name' })
  name: string;
}