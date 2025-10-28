import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { desc, eq } from 'drizzle-orm';
import { notes } from '../../schema';
import { NoteDto, CreateNoteDto, UpdateNoteDto } from './dto';

/**
 * Service handling note-related operations with role-based access control.
 */
@Injectable()
export class NotesService {
  constructor(@Inject('DRIZZLE') private readonly db: any) {}

  /**
   * List notes with pagination and role-based access control.
   * @param {Object} user - Authenticated user info
   * @param {number} [page=1] - Page number for pagination
   * @param {number} [limit=10] - Items per page
   * @returns {Promise<NoteDto[]>} Array of notes
   */
  async list(user: { userId: number; role: 'USER'|'ADMIN' }, page = 1, limit = 10): Promise<NoteDto[]> {
    const offset = (page - 1) * limit;
    if (user.role === 'ADMIN') {
      return await this.db.select().from(notes).orderBy(desc(notes.createdAt)).limit(limit).offset(offset);
    }
    return await this.db.select().from(notes)
      .where(eq(notes.userId, user.userId))
      .orderBy(desc(notes.createdAt))
      .limit(limit).offset(offset);
  }

  /**
   * Get a single note by ID with access control.
   * @param {Object} user - Authenticated user info
   * @param {number} id - Note ID to retrieve
   * @returns {Promise<NoteDto>} Note details
   */
  async get(user: { userId: number; role: 'USER'|'ADMIN' }, id: number): Promise<NoteDto> {
    const [n] = await this.db.select().from(notes).where(eq(notes.id, id));
    if (!n) throw new NotFoundException('Note not found');
    if (user.role !== 'ADMIN' && n.userId !== user.userId) throw new ForbiddenException();
    return n;
  }

  /**
   * Create a new note.
   * @param {number} userId - ID of the user creating the note
   * @param {CreateNoteDto} data - Note data
   * @returns {Promise<NoteDto>} Created note
   */
  async create(userId: number, data: CreateNoteDto): Promise<NoteDto> {
    const [created] = await this.db.insert(notes).values({ userId, title: data.title, body: data.body }).returning();
    return created;
  }

  /**
   * Update an existing note with access control.
   * @param {Object} user - Authenticated user info
   * @param {number} id - Note ID to update
   * @param {UpdateNoteDto} data - Update data
   * @returns {Promise<NoteDto>} Updated note
   */
  async update(user: { userId: number; role: 'USER'|'ADMIN' }, id: number, data: UpdateNoteDto): Promise<NoteDto> {
    const current = await this.get(user, id);
    const patch: any = {};
    if (data.title) patch.title = data.title;
    if (data.body) patch.body = data.body;
    const [updated] = await this.db.update(notes).set(patch).where(eq(notes.id, current.id)).returning();
    return updated;
  }

  /**
   * Delete a note with access control.
   * @param {Object} user - Authenticated user info
   * @param {number} id - Note ID to delete
   * @returns {Promise<NoteDto>} Deleted note
   */
  async remove(user: { userId: number; role: 'USER'|'ADMIN' }, id: number): Promise<NoteDto> {
    const current = await this.get(user, id);
    const [deleted] = await this.db.delete(notes).where(eq(notes.id, current.id)).returning();
    return deleted;
  }
}
