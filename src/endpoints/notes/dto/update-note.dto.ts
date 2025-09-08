import { z } from 'zod'
import { createZodDto } from 'nestjs-zod'

export const NoteUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(128).optional(),
    description: z.string().trim().max(2048).optional(),
  })
  .refine(v => Object.keys(v).length > 0, {
    message: 'At least one field must be provided',
  })
  .strict()

export class UpdateNoteDto extends createZodDto(NoteUpdateSchema) {}
