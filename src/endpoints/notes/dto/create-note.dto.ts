import { z } from 'zod'
import { createZodDto } from 'nestjs-zod'

export const NoteCreateSchema = z
  .object({
    name: z.string().trim().min(1).max(128),
    description: z.string().trim().max(2048).optional(),
    authorId: z.coerce.number().int().positive().optional(),
  })
  .strict()

export class CreateNoteDto extends createZodDto(NoteCreateSchema) {}
