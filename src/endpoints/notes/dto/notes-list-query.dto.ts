import { z } from 'zod'
import { createZodDto } from 'nestjs-zod'
import { PaginationSchema } from '../../../common/validation/common.schema'

export const NotesListQuerySchema = PaginationSchema.extend({
    authorId: z.coerce.number().int().positive().optional(),
  },
).strict()

export class NotesListQueryDto extends createZodDto(NotesListQuerySchema) {}
export type NotesListQuery = z.infer<typeof NotesListQuerySchema>
