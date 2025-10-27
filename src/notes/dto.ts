import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

const titleSchema = z.string().min(1).max(255);
const bodySchema = z.string().min(1);

const baseNoteFields = {
  title: titleSchema,
  body: bodySchema,
};

export const CreateNoteSchema = z.object(baseNoteFields);

export const UpdateNoteSchema = z.object({
  title: titleSchema.optional(),
  body: bodySchema.optional(),
});

export const NoteSchema = z.object({
  id: z.number(),
  ...baseNoteFields,
  userId: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export class CreateNoteDto extends createZodDto(CreateNoteSchema) {}
export class UpdateNoteDto extends createZodDto(UpdateNoteSchema) {}
export class NoteDto extends createZodDto(NoteSchema) {}