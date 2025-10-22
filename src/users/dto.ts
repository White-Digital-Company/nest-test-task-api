import { createZodDto } from 'nestjs-zod'
import * as zod from 'zod'

export const CreateUserSchema = zod.object({
  email: zod.email(),
  password: zod.string().min(6),
  name: zod.string().min(1),
  role: zod.enum(['USER', 'ADMIN']).optional(),
  isBlocked: zod.boolean().optional(),
})

export class CreateUserDto extends createZodDto(CreateUserSchema) {}

export const UpdateUserSchema = zod.object({
  email: zod.email().optional(),
  password: zod.string().min(6).optional(),
  name: zod.string().min(1).optional(),
  role: zod.enum(['USER', 'ADMIN']).optional(),
  isBlocked: zod.boolean().optional(),
})

export class UpdateUserDto extends createZodDto(UpdateUserSchema) {}
