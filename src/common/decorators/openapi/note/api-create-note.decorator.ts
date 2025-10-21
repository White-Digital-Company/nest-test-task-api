import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiBody,
  ApiResponse,
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';
import { CreateNoteDto as CreateNote } from '@/modules/notes/dto/create-note.dto';
import { NoteDto } from '@/modules/notes/dto/note.dto';

export function ApiCreateNote() {
  return applyDecorators(
    ApiOperation({ summary: 'Create a new note' }),
    ApiTags('Notes'),
    ApiBearerAuth(),
    ApiBody({ type: CreateNote }),
    ApiResponse({
      status: 201,
      description: 'Note created successfully',
      type: NoteDto,
    }),
    ApiResponse({
      status: 400,
      description: 'Bad request - Invalid note data',
    }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Invalid or missing token',
    }),
  );
}
