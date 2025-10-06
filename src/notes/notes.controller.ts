import { 
  Controller,
  Request,
  Get, 
  Post, 
  Patch, 
  Delete, 
  Body, 
  Param, 
  Query, 
  UseGuards, 
  UsePipes 
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiBody, ApiQuery } from '@nestjs/swagger';

import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';

import { 
  CreateNoteDto,
  CreateNoteSchema,
  CreateNoteDtoClass,
  UpdateNoteDto,
  UpdateNoteSchema,
  UpdateNoteDtoClass
} from './dto';

import { NotesService } from './notes.service';

@ApiTags('notes')
@Controller('notes')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Post()
  @UsePipes(new ZodValidationPipe(CreateNoteSchema))
  @ApiOperation({ summary: 'Create a new note' })
  @ApiBody({ type: CreateNoteDtoClass })
  @ApiResponse({ status: 201, description: 'Note created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(@Request() req, @Body() dto: CreateNoteDto) {
    return this.notesService.create(req.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all notes with pagination and filtering' })
  @ApiQuery({ name: 'search', required: false, description: 'Search in title or content' })
  @ApiQuery({ 
    name: 'sortBy', 
    required: false, 
    enum: ['createdAt', 'updatedAt', 'title'],
    description: 'Field to sort by' 
  })
  @ApiQuery({ 
    name: 'sortOrder', 
    required: false, 
    enum: ['asc', 'desc'],
    description: 'Sort order' 
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number', example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page', example: 10 })
  @ApiResponse({ status: 200, description: 'Returns paginated notes' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll(
    @Request() req,
    @Query('search') search?: string,
    @Query('sortBy') sortBy?: 'createdAt' | 'updatedAt' | 'title',
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.notesService.findAll({
      userId: req.user.id,
      userRole: req.user.role,
      search,
      sortBy,
      sortOrder,
      page: page ? parseInt(page) : undefined,
      limit: limit ? parseInt(limit) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a note by ID' })
  @ApiResponse({ status: 200, description: 'Returns the note' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Note not found' })
  findOne(@Request() req, @Param('id') id: string) {
    return this.notesService.findOne({
      userId: req.user.id,
      userRole: req.user.role,
      noteId: +id,
    });
  }

  @Patch(':id')
  @UsePipes(new ZodValidationPipe(UpdateNoteSchema))
  @ApiOperation({ summary: 'Update a note' })
  @ApiBody({ type: UpdateNoteDtoClass })
  @ApiResponse({ status: 200, description: 'Note updated successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Note not found' })
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() dto: UpdateNoteDto,
  ) {
    return this.notesService.update({
      userId: req.user.id,
      userRole: req.user.role,
      noteId: +id,
      dto,
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a note' })
  @ApiResponse({ status: 200, description: 'Note deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Note not found' })
  remove(@Request() req, @Param('id') id: string) {
    return this.notesService.remove({
      userId: req.user.id,
      userRole: req.user.role,
      noteId: +id,
    });
  }
}