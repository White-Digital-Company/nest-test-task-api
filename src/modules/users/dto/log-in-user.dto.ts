import { ApiSchema } from '@nestjs/swagger';
import { createZodDto } from 'nestjs-zod';
import { loginSchema } from '@/common/assets/validation/user/login-schema';

@ApiSchema({ name: 'LogInUser' })
export class LogInUserDto extends createZodDto(loginSchema) {}
