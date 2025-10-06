import { ApiProperty } from '@nestjs/swagger';

import { z } from 'zod';

export const AdminCreateUserSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  password: z.string().min(6),
  role: z.enum(['USER', 'ADMIN']).default('USER'),
});

export type AdminCreateUserDto = z.infer<typeof AdminCreateUserSchema>;

export class AdminCreateUserDtoClass {
  @ApiProperty({ example: 'John Doe', description: 'User full name' })
  name: string;

  @ApiProperty({ example: 'john@example.com', description: 'User email' })
  email: string;

  @ApiProperty({ example: 'password123', description: 'User password (min 6 characters)' })
  password: string;

  @ApiProperty({ example: 'USER', description: 'User role', enum: ['USER', 'ADMIN'], default: 'USER' })
  role: 'USER' | 'ADMIN';
}
