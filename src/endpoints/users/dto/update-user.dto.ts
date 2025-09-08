import { z } from 'zod'
import { createZodDto } from 'nestjs-zod'
import { RolesSchema } from 'src/common/validation/roles.schema'

export const UserUpdateSchema = z
  .object({
    username: z.string().trim().min(3).max(32).optional(),
    email: z.email().trim().max(256).optional(),
    password: z.string().min(8).max(128).optional(),
    role: RolesSchema.optional(),
    blocked: z.boolean().optional(),
  })
  .refine(v => Object.keys(v).length > 0, {
    message: 'At least one field must be provided',
  })
  .strict()

export class UpdateUserDto extends createZodDto(UserUpdateSchema) {}
