import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { NotesService } from './notes.service';
import { JwtAuthGuard } from '../common/guards/jwt.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { CreateNoteSchema } from './dto/create-note.schema';
import { UpdateNoteSchema } from './dto/update-note.schema';
import { ApiBearerAuth, ApiBody, ApiCreatedResponse, ApiOkResponse, ApiTags, ApiUnauthorizedResponse, ApiForbiddenResponse, ApiNotFoundResponse, ApiNoContentResponse } from '@nestjs/swagger';

@ApiTags('notes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('notes')
export class NotesController {
  constructor(private notes: NotesService) {}

  @Post()
  @ApiBody({
    schema: {
      type: 'object',
      required: ['userId', 'title'],
      properties: {
        userId: { type: 'string', format: 'uuid' },
        title: { type: 'string' },
        content: { type: 'string' },
      },
    },
    examples: { default: { summary: 'Sample request', value: { userId: 'c4c2e6a4-3b71-4f02-8b66-1f9e8fd9d123', title: 'My note', content: 'Text' } } },
  })
  @ApiCreatedResponse({
    description: 'Note created',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        userId: { type: 'string', format: 'uuid' },
        title: { type: 'string' },
        content: { type: 'string' },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' },
      },
    },
    examples: {
      default: {
        summary: 'Sample response',
        value: {
          id: '2b1f8fed-9b11-4b9d-9d1a-3a7c8e5ab123',
          userId: 'c4c2e6a4-3b71-4f02-8b66-1f9e8fd9d123',
          title: 'My note',
          content: 'Text',
          createdAt: '2025-01-01T00:00:00.000Z',
          updatedAt: '2025-01-01T00:00:00.000Z',
        },
      },
    },
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  create(@Body(new ZodValidationPipe(CreateNoteSchema)) dto: { userId: string; title: string; content?: string | null }) {
    return this.notes.create(dto);
  }

  @Roles('ADMIN')
  @Get()
  @ApiOkResponse({ description: 'List notes' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.notes.findAll({ page: page ? parseInt(page, 10) : undefined, limit: limit ? parseInt(limit, 10) : undefined });
  }

  @Get('personal')
  @ApiOkResponse({ description: 'My notes' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  findPersonal(@Req() req: any, @Query('page') page?: string, @Query('limit') limit?: string) {
    const userId = req.user?.userId as string;
    return this.notes.findPersonal(userId, { page: page ? parseInt(page, 10) : undefined, limit: limit ? parseInt(limit, 10) : undefined });
  }

  @Get(':id')
  @ApiOkResponse({ description: 'Note' })
  @ApiNotFoundResponse({ description: 'Note not found' })
  findOne(@Param('id') id: string) {
    return this.notes.findOne(id);
  }

  @Patch(':id')
  @ApiBody({
    schema: { type: 'object', properties: { title: { type: 'string' }, content: { type: 'string' } } },
    examples: { default: { summary: 'Sample request', value: { title: 'Updated title', content: 'Updated content' } } },
  })
  @ApiOkResponse({ description: 'Updated note' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  @ApiNotFoundResponse({ description: 'Note not found' })
  update(@Param('id') id: string, @Body(new ZodValidationPipe(UpdateNoteSchema)) dto: { title?: string; content?: string | null }, @Req() req: any) {
    const requester = { id: req.user?.userId, role: req.user?.role } as { id: string; role: 'USER' | 'ADMIN' };
    return this.notes.update(id, dto, requester);
  }

  @Delete(':id')
  @ApiNoContentResponse({ description: 'Deleted' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  @ApiNotFoundResponse({ description: 'Note not found' })
  remove(@Param('id') id: string, @Req() req: any) {
    const requester = { id: req.user?.userId, role: req.user?.role } as { id: string; role: 'USER' | 'ADMIN' };
    return this.notes.remove(id, requester);
  }
}