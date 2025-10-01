import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../db/drizzle';
import { notesTable } from '../db/schemas';
import { desc, eq } from 'drizzle-orm';
import { CreateNoteInterface } from './interfaces/create-note.interface';
import { UpdateNoteInterface } from './interfaces/update-note.interface';

@Injectable()
export class NotesService {
  async create(input: CreateNoteInterface) {
    const [createdNote] = await db.insert(notesTable).values({
      userId: input.userId,
      title: input.title,
      content: input.content ?? null,
    }).returning();
    return createdNote;
  }

  async findAll(params: { page?: number; limit?: number }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 10));
    const offset = (page - 1) * limit;
    const rows = await db.select().from(notesTable).orderBy(desc(notesTable.createdAt)).limit(limit).offset(offset);
    return rows;
  }

  async findPersonal(userId: string, params: { page?: number; limit?: number }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 10));
    const offset = (page - 1) * limit;
    const rows = await db.select().from(notesTable).where(eq(notesTable.userId, userId))
      .orderBy(desc(notesTable.createdAt)).limit(limit).offset(offset);
    return rows;
  }

  async findOne(id: string) {
    const rows = await db.select().from(notesTable).where(eq(notesTable.id, id)).limit(1);
    if (rows.length === 0) throw new NotFoundException('Note not found');
    return rows[0];
  }

  async update(id: string, input: UpdateNoteInterface, requester: { id: string; role: 'USER' | 'ADMIN' }) {
    const existingNote = await this.findOne(id);
    if (requester.role !== 'ADMIN' && requester.id !== existingNote.userId) throw new ForbiddenException();
    const [updatedNote] = await db.update(notesTable).set(input).where(eq(notesTable.id, id)).returning();
    return updatedNote;
  }

  async remove(id: string, requester: { id: string; role: 'USER' | 'ADMIN' }) {
    const existingNote = await this.findOne(id);
    if (requester.role !== 'ADMIN' && requester.id !== existingNote.userId) throw new ForbiddenException();
    const [deletedNote] = await db.delete(notesTable).where(eq(notesTable.id, id)).returning();
    return deletedNote;
  }
}