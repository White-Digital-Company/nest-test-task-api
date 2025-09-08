import { createZodDto } from 'nestjs-zod'
import { z } from 'zod'

export const UsersListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    username: z.string().trim().min(1).optional(),
    blocked: z.coerce.boolean().optional(),
  })
  .strict()

export class UsersListQueryDto extends createZodDto(UsersListQuerySchema) {}
