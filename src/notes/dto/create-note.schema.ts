import { z } from 'zod';

export const CreateNoteSchema = z.object({
  userId: z.string().uuid(),
  title: z.string().min(1),
  content: z.string().optional(),
});