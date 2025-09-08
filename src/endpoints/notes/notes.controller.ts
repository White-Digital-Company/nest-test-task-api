import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common'
import { Request } from 'express'
import { NotesService } from './notes.service'
import { CreateNoteDto } from './dto/create-note.dto'
import { UpdateNoteDto } from './dto/update-note.dto'
import { NotesListQueryDto } from './dto/notes-list-query.dto'
import { NoteIdParamDto } from './dto/note-id-param.dto'
import type { Role } from '../../common/enums/roles'
import type { Note } from './entities/note.entity'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'

type Me = { sub: number; role: Role }

@ApiTags('Notes')
@ApiBearerAuth('access_token')
@Controller('notes')
export class NotesController {
  constructor(private readonly notes: NotesService) {}

  private getMe(req: Request): Me {
    const me = (req as any).user as Me | undefined
    if (!me?.sub) throw new ForbiddenException()
    return me
  }

  @Post()
  async create(@Body() dto: CreateNoteDto, @Req() req: Request): Promise<Note> {
    const me = this.getMe(req)
    const effectiveAuthorId =
      me.role === 'ADMIN' && dto.authorId ? dto.authorId : me.sub
    return this.notes.create(dto, effectiveAuthorId)
  }

  @Get()
  async findAll(@Query() q: NotesListQueryDto, @Req() req: Request) {
    const me = this.getMe(req)
    const authorId = me.role === 'ADMIN' ? q.authorId : me.sub
    return this.notes.findAll({ page: q.page, limit: q.limit, authorId })
  }

  @Get(':id')
  async findOne(@Param() { id }: NoteIdParamDto, @Req() req: Request) {
    const me = this.getMe(req)
    const note = await this.notes.findOne(id)
    if (me.role !== 'ADMIN' && note.authorId !== me.sub)
      throw new ForbiddenException()
    return note
  }

  @Patch(':id')
  async update(
    @Param() { id }: NoteIdParamDto,
    @Body() dto: UpdateNoteDto,
    @Req() req: Request,
  ) {
    const me = this.getMe(req)
    const note = await this.notes.findOne(id)
    if (me.role !== 'ADMIN' && note.authorId !== me.sub)
      throw new ForbiddenException()
    return this.notes.update(id, dto)
  }

  @Delete(':id')
  async remove(@Param() { id }: NoteIdParamDto, @Req() req: Request) {
    const me = this.getMe(req)
    const note = await this.notes.findOne(id)
    if (me.role !== 'ADMIN' && note.authorId !== me.sub)
      throw new ForbiddenException()
    return this.notes.remove(id)
  }
}
