import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';
import { NoteDto } from '@/modules/notes/dto/Note.dto';

export function ApiGetNote() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get a specific note by ID',
      description:
        'Regular users can only view their own notes. Admins can view all notes.',
    }),
    ApiTags('Notes'),
    ApiBearerAuth(),
    ApiParam({
      name: 'id',
      type: 'number',
      description: 'ID of the note to retrieve',
    }),
    ApiResponse({
      status: 200,
      description: 'Returns the note',
      type: NoteDto,
    }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Invalid or missing token',
    }),
    ApiResponse({
      status: 403,
      description: 'Forbidden - You do not have permission to access this note',
    }),
    ApiResponse({
      status: 404,
      description: 'Note not found',
    }),
  );
}
