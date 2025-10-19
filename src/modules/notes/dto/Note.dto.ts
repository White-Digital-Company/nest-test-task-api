import { ApiProperty, ApiSchema } from '@nestjs/swagger';

@ApiSchema({ name: 'Note' })
export class NoteDto {
  @ApiProperty({ example: 1, description: 'Note ID' })
  id: number;

  @ApiProperty({ example: 1, description: 'Author user ID' })
  userId: number;

  @ApiProperty({ example: 'My Note Title', description: 'Note title' })
  title: string;

  @ApiProperty({
    example: 'This is the content of my note',
    description: 'Note text content',
  })
  text: string;

  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'Creation date',
  })
  createdAt: Date;
}
