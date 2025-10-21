import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { CreateNoteSchema } from './dto';
import { notes, Note } from '../db/schema';
import { DATABASE, DrizzleDatabase } from '../db/db.provider';

@Injectable()
export class NotesService {
  constructor(@Inject(DATABASE) private db: DrizzleDatabase) { }



  async create(data: Partial<Note>): Promise<Note> {
    const validatedData = CreateNoteSchema.parse(data);

    const [note] = await this.db
      .insert(notes)
      .values({
        userId: validatedData.userId,
        title: validatedData.title,
        content: validatedData.content,
      })
      .returning();
    return note;
  }

  async findOne(id: number): Promise<Note | null> {
    const [note] = await this.db.select().from(notes).where(eq(notes.id, id));
    return note || null;
  }

  async findAll(userId: number, isAdmin: boolean, page: number, limit: number): Promise<Note[]> {
    const offset = (page - 1) * limit;
    let query
    if (isAdmin)
      query = this.db.select().from(notes).limit(limit).offset(offset)
    else
      query = this.db.select().from(notes).where(eq(notes.userId, userId)).limit(limit).offset(offset);

    return query;
  }

  async update(id: number, data: Partial<Note>): Promise<Note> {
    const [note] = await this.db.update(notes).set(data).where(eq(notes.id, id)).returning();
    if (!note) throw new NotFoundException('Note not found');
    return note;
  }

  async delete(id: number): Promise<void> {
    const [note] = await this.db.delete(notes).where(eq(notes.id, id)).returning();
    if (!note) throw new NotFoundException('Note not found');
  }
}