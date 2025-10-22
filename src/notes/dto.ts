import { createZodDto } from 'nestjs-zod'
import * as zod from 'zod'

export const CreateNoteSchema = zod.object({
  title: zod.string().min(1),
  content: zod.string().min(1),
})

export class CreateNoteDto extends createZodDto(CreateNoteSchema) {}

export const UpdateNoteSchema = zod.object({
  title: zod.string().min(1),
  content: zod.string().min(1).optional(),
})

export class UpdateNoteDto extends createZodDto(UpdateNoteSchema) {}
