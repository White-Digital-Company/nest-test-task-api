import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';
import { NoteDto } from '@/modules/notes/dto/note.dto';

export function ApiDeleteNote() {
  return applyDecorators(
    ApiOperation({
      summary: 'Delete a note',
      description:
        'Regular users can only delete their own notes. Admins can delete all notes.',
    }),
    ApiTags('Notes'),
    ApiBearerAuth(),
    ApiParam({
      name: 'id',
      type: 'number',
      description: 'ID of the note to delete',
    }),
    ApiResponse({
      status: 200,
      description: 'Note deleted successfully',
      type: NoteDto,
    }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Invalid or missing token',
    }),
    ApiResponse({
      status: 403,
      description: 'Forbidden - You do not have permission to delete this note',
    }),
    ApiResponse({
      status: 404,
      description: 'Note not found',
    }),
  );
}
