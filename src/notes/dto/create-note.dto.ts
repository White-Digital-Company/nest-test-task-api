import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';
import { RegisterZodSchema } from 'src/common/pipes/zod-validation.pipe';

export const CreateNoteSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(255, 'Title must be less than 255 characters'),
  content: z.string()
    .min(1, 'Content is required'),
});

type TCreateNoteDto = z.infer<typeof CreateNoteSchema>;

@RegisterZodSchema(CreateNoteSchema)

export class CreateNoteDto implements TCreateNoteDto {
  @ApiProperty({ 
    example: 'My First Note', 
    description: 'Note title',
    maxLength: 255
  })
  title: string;

  @ApiProperty({ 
    example: 'This is the content of my note...', 
    description: 'Note content' 
  })
  content: string;
}
