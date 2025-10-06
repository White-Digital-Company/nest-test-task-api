import { ApiProperty } from '@nestjs/swagger';

import { z } from 'zod';

export const UpdateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
});

export type UpdateProfileDto = z.infer<typeof UpdateProfileSchema>;

export class UpdateProfileDtoClass {
  @ApiProperty({ example: 'John Doe', description: 'User full name', required: false })
  name?: string;

  @ApiProperty({ example: 'john@example.com', description: 'User email', required: false })
  email?: string;
}
