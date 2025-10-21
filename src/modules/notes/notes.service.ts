import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { eq, desc } from 'drizzle-orm';
import { db } from '@/common/db';
import { notes, SelectNote } from '@/common/db/schema';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { Role } from '@/common/types/role.types';
import { UserDto } from '../users/dto/user.dto';

@Injectable()
export class NotesService {
  async findAll(
    page: number = 1,
    limit: number = 10,
    user: UserDto,
  ): Promise<SelectNote[]> {
    const offset = (page - 1) * limit;

    // if user is not admin, only show their own notes
    const whereClause =
      user.role === Role.ADMIN || !user.id
        ? undefined
        : eq(notes.userId, user.id);

    return await db.query.notes.findMany({
      where: whereClause,
      limit,
      offset,
      orderBy: [desc(notes.createdAt)],
    });
  }

  async findOne(id: number, user: UserDto): Promise<SelectNote> {
    const note = await db.query.notes.findFirst({
      where: eq(notes.id, id),
    });

    if (!note) {
      throw new NotFoundException(`Note with ID ${id} not found`);
    }

    // if user is not admin, don't grant access to other notes
    if (user.role !== Role.ADMIN && note.userId !== user.id) {
      throw new ForbiddenException(
        'You do not have permission to access this note',
      );
    }

    return note;
  }

  async create(userId: number, createNote: CreateNoteDto): Promise<SelectNote> {
    const [note] = await db
      .insert(notes)
      .values({
        userId,
        title: createNote.title,
        text: createNote.text,
      })
      .returning();
    return note;
  }

  async update(id: number, updateNote: UpdateNoteDto): Promise<SelectNote> {
    const [updatedNote] = await db
      .update(notes)
      .set(updateNote)
      .where(eq(notes.id, id))
      .returning();

    return updatedNote;
  }

  async remove(id: number): Promise<SelectNote> {
    const [deletedNote] = await db
      .delete(notes)
      .where(eq(notes.id, id))
      .returning();

    return deletedNote;
  }
}
