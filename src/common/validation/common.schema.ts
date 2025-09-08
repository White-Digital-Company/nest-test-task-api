import { z } from 'zod'

export const IdParamNumberSchema = z
  .object({ id: z.coerce.number().int().positive() })
  .strict()

export const PaginationSchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  })
  .strict()
