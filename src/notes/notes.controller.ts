import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { NotesService } from './notes.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { CreateNoteDto, UpdateNoteDto } from './dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

@ApiTags('notes')
@ApiBearerAuth()
@Controller('notes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotesController {
  constructor(private notesService: NotesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a note' })
  async create(@Body() dto: CreateNoteDto, @Request() req) {
    return this.notesService.create({ ...dto, userId: req.user.id });
  }

  @Get()
  @ApiOperation({ summary: 'Get all notes with pagination' })
  @ApiQuery({ name: 'page', required: true, type: Number })
  @ApiQuery({ name: 'limit', required: true, type: Number })
  async findAll(@Query('page') page: number, @Query('limit') limit: number, @Request() req) {
    return this.notesService.findAll(req.user.id, req.user.role === 'ADMIN', page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a note by ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    const note = await this.notesService.findOne(parseInt(id));
    if (!note) throw new NotFoundException('Note not found');
    if (req.user.role !== 'ADMIN' && note.userId !== req.user.id) {
      throw new UnauthorizedException('Cannot access other users\' notes');
    }
    return note;
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a note' })
  async update(@Param('id') id: string, @Body() dto: UpdateNoteDto, @Request() req) {
    const note = await this.notesService.findOne(parseInt(id));
    if (!note) throw new NotFoundException('Note not found');
    if (req.user.role !== 'ADMIN' && note.userId !== req.user.id) {
      throw new UnauthorizedException('Cannot update other users\' notes');
    }
    return this.notesService.update(parseInt(id), dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a note' })
  async delete(@Param('id') id: string, @Request() req) {
    const note = await this.notesService.findOne(parseInt(id));
    if (!note) throw new NotFoundException('Note not found');
    if (req.user.role !== 'ADMIN' && note.userId !== req.user.id) {
      throw new UnauthorizedException('Cannot delete other users\' notes');
    }
    return this.notesService.delete(parseInt(id));
  }
}