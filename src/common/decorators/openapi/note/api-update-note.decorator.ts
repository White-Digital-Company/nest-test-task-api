import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiResponse,
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';
import { UpdateNoteDto as UpdateNote } from '@/modules/notes/dto/update-note.dto';
import { NoteDto } from '@/modules/notes/dto/note.dto';

export function ApiUpdateNote() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update a note',
      description:
        'Regular users can only update their own notes. Admins can update all notes.',
    }),
    ApiTags('Notes'),
    ApiBearerAuth(),
    ApiParam({
      name: 'id',
      type: 'number',
      description: 'ID of the note to update',
    }),
    ApiBody({ type: UpdateNote }),
    ApiResponse({
      status: 200,
      description: 'Note updated successfully',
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
    ApiResponse({
      status: 403,
      description: 'Forbidden - You do not have permission to update this note',
    }),
    ApiResponse({
      status: 404,
      description: 'Note not found',
    }),
  );
}
