import { createZodDto } from 'nestjs-zod'
import { z } from 'zod'

export const UserIdParamSchema = z
  .object({
    id: z.coerce.number().int().positive(),
  })
  .strict()

export class UserIdParamDto extends createZodDto(UserIdParamSchema) {}
