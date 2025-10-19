import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';
import { NoteDto } from '@/modules/notes/dto/Note.dto';

export function ApiGetAllNotes() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get all notes with pagination',
      description:
        'Regular users can only see their own notes. Admins can see all notes.',
    }),
    ApiTags('Notes'),
    ApiBearerAuth(),
    ApiQuery({
      name: 'page',
      required: false,
      type: Number,
      description: 'Page number (default: 1)',
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      type: Number,
      description: 'Number of notes per page (default: 10)',
    }),
    ApiResponse({
      status: 200,
      description: 'Returns paginated notes',
      type: [NoteDto],
    }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Invalid or missing token',
    }),
  );
}
