import { ApiProperty } from '@nestjs/swagger';

import { z } from 'zod';

export const AdminUpdateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.email().optional(),
  role: z.enum(['USER', 'ADMIN']).optional(),
  isBlocked: z.boolean().optional(),
});

export type AdminUpdateUserDto = z.infer<typeof AdminUpdateUserSchema>;

export class AdminUpdateUserDtoClass {
  @ApiProperty({ example: 'John Doe', description: 'User full name', required: false })
  name?: string;

  @ApiProperty({ example: 'john@example.com', description: 'User email', required: false })
  email?: string;

  @ApiProperty({ example: 'ADMIN', description: 'User role', enum: ['USER', 'ADMIN'], required: false })
  role?: 'USER' | 'ADMIN';

  @ApiProperty({ example: false, description: 'Block user status', required: false })
  isBlocked?: boolean;
}
