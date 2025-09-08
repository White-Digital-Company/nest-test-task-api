import { z } from 'zod'
import { createZodDto } from 'nestjs-zod'
import { RolesSchema } from 'src/common/validation/roles.schema'

export const UserCreateSchema = z
  .object({
    username: z.string().trim().min(3).max(32),
    email: z.email().trim().max(256),
    password: z.string().min(8).max(128),
    role: RolesSchema.optional(),
    blocked: z.boolean().optional(),
  })
  .strict()

export class CreateUserDto extends createZodDto(UserCreateSchema) {}
