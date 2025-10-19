import { z } from 'zod';

export const updateNoteSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  text: z.string().min(1, 'Text is required').optional(),
});
