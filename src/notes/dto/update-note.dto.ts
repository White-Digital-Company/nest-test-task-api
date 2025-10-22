import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';
import { RegisterZodSchema } from 'src/common/pipes/zod-validation.pipe';

export const UpdateNoteSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(255, 'Title must be less than 255 characters')
    .optional(),
  content: z.string()
    .min(1, 'Content is required')
    .optional(),
});

type TUpdateNoteDto = z.infer<typeof UpdateNoteSchema>;

@RegisterZodSchema(UpdateNoteSchema)

export class UpdateNoteDto implements TUpdateNoteDto {
  @ApiProperty({ 
    example: 'Updated Note Title', 
    description: 'Note title',
    maxLength: 255,
    required: false
  })
  title?: string;

  @ApiProperty({ 
    example: 'Updated note content...', 
    description: 'Note content',
    required: false
  })
  content?: string;
}
