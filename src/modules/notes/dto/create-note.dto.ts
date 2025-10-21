import { ApiSchema } from '@nestjs/swagger';
import { createZodDto } from 'nestjs-zod';
import { createNoteSchema } from '@/common/assets/validation/notes/create-note-schema';

@ApiSchema({ name: 'CreateNote' })
export class CreateNoteDto extends createZodDto(createNoteSchema) {}
