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
import { CreateNoteDto as CreateNote } from './dto/CreateNote.dto';
import { UpdateNoteDto as UpdateNote } from './dto/UpdateNote.dto';
import { NoteDto as Note } from './dto/Note.dto';
import { AuthGuard } from '@/common/guards/auth.guard';
import { NoteOwnerOrAdminGuard } from '@/common/guards/noteOwnerOrAdmin.guard';
import { RequestWithUser } from '@/common/types/request.types';
import { NoteAccessDeniedFilter } from '@/common/filters/noteAccessDenied.filter';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ZodValidationPipe } from '@/common/pipes/ZodValidation.pipe';
import { createNoteSchema } from '@/common/assets/validation/notes/createNoteSchema';

@ApiTags('Notes')
@Controller('notes')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class NotesController {
  constructor(private notesService: NotesService) {}

  @Get()
  @ApiGetAllNotes()
  async findAll(
    @Request() req: RequestWithUser,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ): Promise<Note[]> {
    return this.notesService.findAll(page || 1, limit || 10, req.user);
  }

  @Get(':id')
  @ApiGetNote()
  async findOne(
    @Request() req: RequestWithUser,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<Note> {
    return this.notesService.findOne(id, req.user);
  }

  @Post()
  @ApiCreateNote()
  @UsePipes(new ZodValidationPipe(createNoteSchema))
  async create(
    @Request() req: RequestWithUser,
    @Body() createNote: CreateNote,
  ): Promise<Note> {
    return this.notesService.create(req.user.id, createNote);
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
