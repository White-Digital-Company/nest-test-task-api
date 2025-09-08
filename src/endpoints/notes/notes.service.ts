import {
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { db } from '../../db'
import { notes } from '../../db/schema/notes'
import { and, eq, sql } from 'drizzle-orm'
import type { Note } from './entities/note.entity'
import { CreateNoteDto } from './dto/create-note.dto'
import { UpdateNoteDto } from './dto/update-note.dto'

type ListParams = {
  page?: number
  limit?: number
  authorId?: number
}

@Injectable()
export class NotesService {
  private toEntity(row: any): Note {
    return {
      id: row.id,
      authorId: row.authorId,
      name: row.name,
      description: row.description ?? null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }
  }

  async create(dto: CreateNoteDto, effectiveAuthorId: number): Promise<Note> {
    const [row] = await db
      .insert(notes)
      .values({
        authorId: effectiveAuthorId,
        name: dto.name.trim(),
        description: dto.description?.trim(),
      })
      .returning()
    return this.toEntity(row)
  }

  async findAll(params: ListParams = {}) {
    const page = Math.max(1, Number(params.page ?? 1))
    const limit = Math.min(100, Math.max(1, Number(params.limit ?? 10)))
    const offset = (page - 1) * limit

    const conditions = []
    if (params.authorId) conditions.push(eq(notes.authorId, params.authorId))
    const where = conditions.length ? and(...conditions) : undefined

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(notes)
      .where(where)

    const rows = await db
      .select()
      .from(notes)
      .where(where)
      .orderBy(notes.id)
      .limit(limit)
      .offset(offset)

    const items = rows.map(r => this.toEntity(r))
    const total = Number(count)
    const hasNext = offset + items.length < total
    const hasPrev = page > 1
    return { items, page, limit, total, hasNext, hasPrev }
  }

  async findOne(id: number): Promise<Note> {
    const [row] = await db.select().from(notes).where(eq(notes.id, id)).limit(1)
    if (!row) throw new NotFoundException('Note not found')
    return this.toEntity(row)
  }

  async update(id: number, dto: UpdateNoteDto): Promise<Note> {
    await this.findOne(id)

    const [row] = await db
      .update(notes)
      .set({
        ...(dto.name ? { name: dto.name.trim() } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description?.trim() }
          : {}),
        updatedAt: sql`now()`,
      })
      .where(eq(notes.id, id))
      .returning()

    return this.toEntity(row)
  }

  async remove(id: number): Promise<void> {
    const res = await db.delete(notes).where(eq(notes.id, id))
    if (res.rowCount === 0) throw new NotFoundException('Note not found')
  }
}
