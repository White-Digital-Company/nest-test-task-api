import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';
import { RegisterZodSchema } from 'src/common/pipes/zod-validation.pipe';

export const NoteQuerySchema = z.object({
  search: z.string().optional(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'title']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  page: z.string()
    .optional()
    .transform(val => val ? parseInt(val, 10) : undefined),
  limit: z.string()
    .optional()
    .transform(val => val ? parseInt(val, 10) : undefined),
});

type TNoteQueryDto = z.infer<typeof NoteQuerySchema>;

@RegisterZodSchema(NoteQuerySchema)

export class NoteQueryDto implements TNoteQueryDto {
  @ApiProperty({ required: false, description: 'Search in title or content' })
  search?: string;

  @ApiProperty({ 
    required: false, 
    enum: ['createdAt', 'updatedAt', 'title'],
    description: 'Field to sort by' 
  })
  sortBy?: 'createdAt' | 'updatedAt' | 'title';

  @ApiProperty({ 
    required: false, 
    enum: ['asc', 'desc'],
    description: 'Sort order' 
  })
  sortOrder?: 'asc' | 'desc';

  @ApiProperty({ 
    required: false, 
    type: Number, 
    description: 'Page number', 
    example: 1 
  })
  page?: number;

  @ApiProperty({ 
    required: false, 
    type: Number, 
    description: 'Items per page', 
    example: 10 
  })
  limit?: number;
}