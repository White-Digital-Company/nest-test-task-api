import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { CreateNoteDto, UpdateNoteDto, NoteDto } from './dto';
import { NotesService } from './notes.service';
import { ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

/**
 * Controller handling CRUD operations for notes.
 * Protected by JWT authentication and role-based access control.
 */
@ApiBearerAuth('bearer')
@Controller('notes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotesController {
  constructor(private readonly notes: NotesService) {}

  /**
   * List notes with pagination.
   * For regular users, returns only their own notes.
   * For admins, returns all notes.
   * @param {Request} req - Request object
   * @param {string} page - Page number for pagination (default: '1')
   * @param {string} limit - Number of items per page (default: '10')
   * @returns {Promise<NoteDto[]>} Array of notes
   */
  @Get()
  @ApiQuery({ name: 'page', required: false, type: String, description: 'Page number for pagination (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: String, description: 'Number of items per page (default: 10)' })
  async list(@Req() req: any, @Query('page') page = '1', @Query('limit') limit = '10'): Promise<NoteDto[]> {
    return this.notes.list(req.user, Number(page), Number(limit));
  }

  /**
   * Get a specific note by ID.
   * Users can only access their own notes, admins can access any note.
   * @param req Request object containing user info
   * @param id Note ID
   * @returns Note details if accessible
   */
  @Get(':id')
  async get(@Req() req: any, @Param('id') id: string): Promise<NoteDto> {
    return this.notes.get(req.user, Number(id));
  }

  /**
   * Create a new note for the current user.
   * @param {Request} req - Request object
   * @param {CreateNoteDto} dto - Note creation data
   * @returns {Promise<NoteDto>} Created note with all fields
   */
  @Post()
  async create(@Req() req: any, @Body() dto: CreateNoteDto): Promise<NoteDto> {
    return this.notes.create(req.user.userId, dto);
  }

  /**
   * Update an existing note.
   * Users can only update their own notes, admins can update any note.
   * @param {Request} req - Request object
   * @param {string} id - Note ID to update
   * @param {UpdateNoteDto} dto - Update data
   * @returns {Promise<NoteDto>} Updated note with all fields
   * @throws {ForbiddenException} If user tries to update another user's note
   * @throws {NotFoundException} If note doesn't exist
   */
  @Patch(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateNoteDto): Promise<NoteDto> {
    return this.notes.update(req.user, Number(id), dto);
  }

  /**
   * Delete a note.
   * Users can only delete their own notes, admins can delete any note.
   * @param {Request} req Request object containing user info
   * @param {string} id Note ID to delete
   * @returns {Promise<NoteDto>} The deleted note
   */
  @Delete(':id')
  async delete(@Req() req: any, @Param('id') id: string): Promise<NoteDto> {
    return this.notes.remove(req.user, Number(id));
  }
}
