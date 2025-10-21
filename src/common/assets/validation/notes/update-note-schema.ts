import { z } from 'zod';

export const updateNoteSchema = z.object({
  title: z.string().min(1, 'Title is required').optional().describe('Title of the note'),
  text: z.string().min(1, 'Text is required').optional().describe('Content of the note'),
});
