import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';
import { RegisterZodSchema } from 'src/common/pipes/zod-validation.pipe';
import { EUserRole } from 'src/common/types/user.types';

export const AdminUpdateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.email().optional(),
  role: z.enum(['USER', 'ADMIN']).optional(),
  isBlocked: z.boolean().optional(),
});

type TAdminUpdateUserDto = z.infer<typeof AdminUpdateUserSchema>;

@RegisterZodSchema(AdminUpdateUserSchema)

export class AdminUpdateUserDto implements TAdminUpdateUserDto {
  @ApiProperty({ example: 'John Doe', description: 'User full name', required: false })
  name?: string;

  @ApiProperty({ example: 'john@example.com', description: 'User email', required: false })
  email?: string;

  @ApiProperty({ example: 'ADMIN', description: 'User role', enum: ['USER', 'ADMIN'], required: false })
  role?: EUserRole;

  @ApiProperty({ example: false, description: 'Block user status', required: false })
  isBlocked?: boolean;
}
