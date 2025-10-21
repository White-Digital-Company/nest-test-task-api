import { ApiSchema } from '@nestjs/swagger';
import { createZodDto } from 'nestjs-zod';
import { updateUserSchema } from '@/common/assets/validation/user/update-user-schema';

@ApiSchema({ name: 'UpdateUser' })
export class UpdateUserDto extends createZodDto(updateUserSchema) {}
