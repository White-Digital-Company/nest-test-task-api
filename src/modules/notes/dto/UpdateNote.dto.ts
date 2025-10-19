import { PartialType, ApiSchema } from '@nestjs/swagger';
import { CreateNoteDto } from './CreateNote.dto';

@ApiSchema({ name: 'UpdateNote' })
export class UpdateNoteDto extends PartialType(CreateNoteDto) {}
