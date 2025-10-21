import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
  ParseIntPipe,
  UseFilters,
  UsePipes,
} from '@nestjs/common';
import {
  ApiGetAllNotes,
  ApiCreateNote,
  ApiDeleteNote,
  ApiGetNote,
  ApiUpdateNote,
} from '@/common/decorators/openapi/note';
import { NotesService } from './notes.service';
import { CreateNoteDto as CreateNote } from './dto/create-note.dto';
import { UpdateNoteDto as UpdateNote } from './dto/update-note.dto';
import { NoteDto as Note } from './dto/note.dto';
import { AuthGuard } from '@/common/guards/auth.guard';
import { NoteOwnerOrAdminGuard } from '@/common/guards/note-owner-or-admin.guard';
import { NoteAccessDeniedFilter } from '@/common/filters/note-access-denied.filter';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { GetUser } from '@/common/decorators/get-user.decorator';
import { UserDto as User } from '../users/dto/user.dto';

@ApiTags('Notes')
@Controller('notes')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class NotesController {
  constructor(private notesService: NotesService) {}

  @Get()
  @ApiGetAllNotes()
  async findAll(
    @GetUser() user: User,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ): Promise<Note[]> {
    return this.notesService.findAll(page || 1, limit || 10, user);
  }

  @Get(':id')
  @ApiGetNote()
  async findOne(
    @GetUser() user: User,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<Note> {
    return this.notesService.findOne(id, user);
  }

  @Post()
  @ApiCreateNote()
  async create(
    @GetUser() user: User,
    @Body() createNote: CreateNote,
  ): Promise<Note> {
    return this.notesService.create(user.id, createNote);
  }

  @Patch(':id')
  @ApiUpdateNote()
  @UseFilters(NoteAccessDeniedFilter)
  @UseGuards(NoteOwnerOrAdminGuard)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateNote: UpdateNote,
  ): Promise<Note> {
    return this.notesService.update(id, updateNote);
  }

  @Delete(':id')
  @ApiDeleteNote()
  @UseFilters(NoteAccessDeniedFilter)
  @UseGuards(NoteOwnerOrAdminGuard)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<Note> {
    return this.notesService.remove(id);
  }
}
