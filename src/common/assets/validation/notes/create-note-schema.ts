import { z } from 'zod';

export const createNoteSchema = z.object({
  title: z.string().min(1, 'Title is required').describe('Title of the note'),
  text: z.string().min(1, 'Text is required').describe('Content of the note'),
});
