import { PickType, ApiSchema } from '@nestjs/swagger';
import { NoteDto } from './Note.dto';

@ApiSchema({ name: 'CreateNote' })
export class CreateNoteDto extends PickType(NoteDto, ['title', 'text']) {}
