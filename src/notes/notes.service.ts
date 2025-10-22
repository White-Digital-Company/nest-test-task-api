import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common'
import { eq } from 'drizzle-orm'
import { CreateNoteDto, UpdateNoteDto } from './dto'
import { notes, Note } from '../db/schema'
import { DATABASE, DrizzleDatabase } from '../db/db.provider'

@Injectable()
export class NotesService {
  private readonly logger = new Logger(NotesService.name)

  constructor(@Inject(DATABASE) private readonly db: DrizzleDatabase) {}

  private checkPermission(note: Note, userId: number, isAdmin: boolean): void {
    if (!isAdmin && note.userId !== userId) {
      this.logger.warn(`NOTE:UNAUTHORIZED: noteId=${note.id}, userId=${userId}`)
      throw new UnauthorizedException(
        'Cannot access notes belonging to other users',
      )
    }
  }

  async create(data: CreateNoteDto & { userId: number }): Promise<Note> {
    try {
      const [note] = await this.db
        .insert(notes)
        .values({
          userId: data.userId,
          title: data.title,
          content: data.content,
        })
        .returning()

      this.logger.log(`NOTE:CREATE:SUCCESS: note.id=${note.id}`)
      return note
    } catch (error) {
      this.logger.error(`NOTE:CREATE:ERROR: ${error.message}`)
      throw error
    }
  }

  async findAll(
    userId: number,
    isAdmin: boolean,
    page: number,
    limit: number,
  ): Promise<Note[]> {
    try {
      const offset = (page - 1) * limit
      const query = this.db
        .select()
        .from(notes)
        .limit(limit)
        .offset(offset)
        .where(isAdmin ? undefined : eq(notes.userId, userId))
      const result = await query

      this.logger.log(
        `NOTE:FINDALL:SUCCESS: userId=${userId}, page=${page}, limit=${limit}`,
      )
      return result
    } catch (error) {
      this.logger.error(`NOTE:FINDALL:ERROR: ${error.message}`)
      throw error
    }
  }

  async getOne(id: number, userId: number, isAdmin: boolean): Promise<Note> {
    try {
      const [note] = await this.db.select().from(notes).where(eq(notes.id, id))

      if (!note) {
        this.logger.warn(`NOTE:GETONE:NOTFOUND: ${id}`)
        throw new NotFoundException('Note not found')
      }
      this.checkPermission(note, userId, isAdmin)

      this.logger.log(`NOTE:GETONE:SUCCESS: noteId=${id}`)
      return note
    } catch (error) {
      this.logger.error(`NOTE:GETONE:ERROR: ${error.message}`)
      throw error
    }
  }

  async update(
    id: number,
    data: UpdateNoteDto,
    userId: number,
    isAdmin: boolean,
  ): Promise<Note> {
    try {
      const [note] = await this.db.select().from(notes).where(eq(notes.id, id))

      if (!note) {
        this.logger.warn(`NOTE:UPDATE:NOTFOUND: ${id}`)
        throw new NotFoundException('Note not found')
      }

      this.checkPermission(note, userId, isAdmin)

      const [updatedNote] = await this.db
        .update(notes)
        .set({ ...data })
        .where(eq(notes.id, id))
        .returning()
      this.logger.log(`NOTE:UPDATE:SUCCESS: noteId=${id}`)

      return updatedNote
    } catch (error) {
      this.logger.error(`NOTE:UPDATE:ERROR: ${error.message}`)
      throw error
    }
  }

  async delete(id: number, userId: number, isAdmin: boolean): Promise<void> {
    try {
      const [note] = await this.db.select().from(notes).where(eq(notes.id, id))

      if (!note) {
        this.logger.warn(`NOTE:DELETE:NOTFOUND: noteId=${id}`)
        throw new NotFoundException('Note not found')
      }

      this.checkPermission(note, userId, isAdmin)

      await this.db.delete(notes).where(eq(notes.id, id))
      this.logger.log(`NOTE:DELETE:SUCCESS: noteId=${id}`)
    } catch (error) {
      this.logger.error(`NOTE:DELETE:ERROR: ${error.message}`)
      throw error
    }
  }
}
