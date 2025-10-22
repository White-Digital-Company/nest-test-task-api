import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';
import { RegisterZodSchema } from 'src/common/pipes/zod-validation.pipe';
import { EUserRole } from 'src/common/types/user.types';

export const UsersQuerySchema = z.object({
  search: z.string().optional(),
  role: z.enum(['USER', 'ADMIN']).optional(),
  isBlocked: z.string().transform(val => val === 'true').optional(),
  page: z.string()
    .optional()
    .transform(val => val ? parseInt(val, 10) : undefined),
  limit: z.string()
    .optional()
    .transform(val => val ? parseInt(val, 10) : undefined),
});

type TUsersQueryDto = z.infer<typeof UsersQuerySchema>;

@RegisterZodSchema(UsersQuerySchema)
export class UsersQueryDto implements TUsersQueryDto {
  @ApiProperty({ required: false, description: 'Search by name or email' })
  search?: string;

  @ApiProperty({ required: false, enum: ['USER', 'ADMIN'], description: 'Filter by role' })
  role?: EUserRole;

  @ApiProperty({ required: false, type: Boolean, description: 'Filter by blocked status' })
  isBlocked?: boolean;

  @ApiProperty({ required: false, type: Number, description: 'Page number', example: 1 })
  page?: number;

  @ApiProperty({ required: false, type: Number, description: 'Items per page', example: 10 })
  limit?: number;
}