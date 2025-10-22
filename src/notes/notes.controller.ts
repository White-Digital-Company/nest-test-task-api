import { 
  Controller,
  Get, 
  Post, 
  Patch, 
  Delete, 
  Body, 
  Param, 
  Query, 
  UseGuards
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiOkResponse, 
  ApiCreatedResponse, 
  ApiBadRequestResponse, 
  ApiUnauthorizedResponse,
  ApiNotFoundResponse
} from '@nestjs/swagger';
import { User } from '../common/decorators/user.decorator';
import { IUserRequestPayload } from '../common/types/user.types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateNoteDto, NoteQueryDto, UpdateNoteDto } from './dto';
import { NotesService } from './notes.service';

@ApiTags('notes')
@Controller('notes')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new note' })
  @ApiCreatedResponse({ description: 'Note created successfully' })
  @ApiBadRequestResponse({ description: 'Invalid input' })
  create(@User('id') userId: number, @Body() dto: CreateNoteDto) {
    return this.notesService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all notes with pagination and filtering' })
  @ApiOkResponse({ description: 'Returns paginated notes' })
  findAll(
    @User() user: IUserRequestPayload,
    @Query() query: NoteQueryDto,
  ) {
    return this.notesService.findAll(user.id, user.role, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a note by ID' })
  @ApiOkResponse({ description: 'Returns the note' })
  @ApiNotFoundResponse({ description: 'Note not found' })
  findOne(@User() user: IUserRequestPayload, @Param('id') id: string) {
    return this.notesService.findOne(user.id, user.role, +id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a note' })
  @ApiOkResponse({ description: 'Note updated successfully' })
  @ApiBadRequestResponse({ description: 'Bad Request' })
  @ApiNotFoundResponse({ description: 'Note not found' })
  update(
    @User() user: IUserRequestPayload,
    @Param('id') id: string,
    @Body() dto: UpdateNoteDto,
  ) {
    return this.notesService.update(user.id, user.role, +id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a note' })
  @ApiOkResponse({ description: 'Note deleted successfully' })
  @ApiNotFoundResponse({ description: 'Note not found' })
  remove(@User() user: IUserRequestPayload, @Param('id') id: string) {
    return this.notesService.remove(user.id, user.role, +id);
  }
}