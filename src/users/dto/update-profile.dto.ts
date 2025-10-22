import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';
import { RegisterZodSchema } from 'src/common/pipes/zod-validation.pipe';

export const UpdateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
});

type TUpdateProfileDto = z.infer<typeof UpdateProfileSchema>;

@RegisterZodSchema(UpdateProfileSchema)

export class UpdateProfileDto implements TUpdateProfileDto {
  @ApiProperty({ example: 'John Doe', description: 'User full name', required: false })
  name?: string;

  @ApiProperty({ example: 'john@example.com', description: 'User email', required: false })
  email?: string;
}
