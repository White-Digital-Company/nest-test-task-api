import { ApiSchema } from '@nestjs/swagger';
import { createZodDto } from 'nestjs-zod';
import { updateNoteSchema } from '@/common/assets/validation/notes/update-note-schema';

@ApiSchema({ name: 'UpdateNote' })
export class UpdateNoteDto extends createZodDto(updateNoteSchema) {}
