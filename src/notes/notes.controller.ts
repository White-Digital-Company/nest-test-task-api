import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { NotesService } from './notes.service';
import { JwtAuthGuard } from '../common/guards/jwt.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { CreateNoteSchema } from './dto/create-note.schema';
import { UpdateNoteSchema } from './dto/update-note.schema';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('notes')
export class NotesController {
  constructor(private notes: NotesService) {}

  @Post()
  create(@Body(new ZodValidationPipe(CreateNoteSchema)) dto: { userId: string; title: string; content?: string | null }) {
    return this.notes.create(dto);
  }

  @Roles('ADMIN')
  @Get()
  findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.notes.findAll({ page: page ? parseInt(page, 10) : undefined, limit: limit ? parseInt(limit, 10) : undefined });
  }

  @Get('personal')
  findPersonal(@Req() req: any, @Query('page') page?: string, @Query('limit') limit?: string) {
    const userId = req.user?.userId as string;
    return this.notes.findPersonal(userId, { page: page ? parseInt(page, 10) : undefined, limit: limit ? parseInt(limit, 10) : undefined });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.notes.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body(new ZodValidationPipe(UpdateNoteSchema)) dto: { title?: string; content?: string | null }, @Req() req: any) {
    const requester = { id: req.user?.userId, role: req.user?.role } as { id: string; role: 'USER' | 'ADMIN' };
    return this.notes.update(id, dto, requester);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: any) {
    const requester = { id: req.user?.userId, role: req.user?.role } as { id: string; role: 'USER' | 'ADMIN' };
    return this.notes.remove(id, requester);
  }
}