import { Injectable, Inject, NotFoundException } from '@nestjs/common';

import { eq, and, ilike, desc, asc, sql, or } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';

import * as schema from '../database/schema';
import { notes } from '../database/schema';

import { CreateNoteDto, UpdateNoteDto } from './dto';

interface FindAllParams {
  userId: number;
  userRole: string;
  search?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'title';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

interface FindOneParams {
  userId: number;
  userRole: string;
  noteId: number;
}

interface UpdateParams {
  userId: number;
  userRole: string;
  noteId: number;
  dto: UpdateNoteDto;
}

@Injectable()
export class NotesService {
  constructor(
    @Inject('DB') private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async create(userId: number, dto: CreateNoteDto) {
    const [note] = await this.db.insert(notes)
      .values({ ...dto, userId })
      .returning();
    return note;
  }

  async findAll({ userId, userRole, search, sortBy = 'createdAt', sortOrder = 'desc', page = 1, limit = 10 }: FindAllParams) {
    const offset = (page - 1) * limit;
    
    const conditions = [];

    if (userRole !== 'ADMIN') {
      conditions.push(eq(notes.userId, userId));
    }
    
    if (search) {
      conditions.push(
        or(
          ilike(notes.title, `%${search}%`),
          ilike(notes.content, `%${search}%`),
        )
      );
    }

    const sortColumn = notes[sortBy];

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined
    
    const items = await this.db
      .select()
      .from(notes)
      .where(whereClause)
      .orderBy(sortOrder === 'desc' ? desc(sortColumn) : asc(sortColumn))
      .limit(limit)
      .offset(offset);

    const [{ count }] = await this.db
      .select({ count: sql`count(*)` })
      .from(notes)
      .where(whereClause);

    return {
      items,
      meta: {
        page,
        limit,
        total: Number(count),
        pages: Math.ceil(Number(count) / limit),
      },
    };
  }

  async findOne({ userId, userRole, noteId }: FindOneParams) {
    const conditions = [eq(notes.id, noteId)];

     if (userRole !== 'ADMIN') {
      conditions.push(eq(notes.userId, userId));
    }

    const [note] = await this.db
      .select()
      .from(notes)
      .where(and(...conditions));

    if (!note) {
      throw new NotFoundException('Note not found');
    }

    return note;
  }

  async update({ userId, userRole, noteId, dto }: UpdateParams) {
    const conditions = [eq(notes.id, noteId)];

    if (userRole !== 'ADMIN') {
      conditions.push(eq(notes.userId, userId));
    }

    const [note] = await this.db
      .update(notes)
      .set({ ...dto, updatedAt: new Date() })
      .where(and(...conditions))
      .returning();

    if (!note) {
      throw new NotFoundException('Note not found');
    }

    return note;
  }

  async remove({ userId, userRole, noteId }: FindOneParams) {
    const conditions = [eq(notes.id, noteId)];

    if (userRole !== 'ADMIN') {
      conditions.push(eq(notes.userId, userId));
    }

    const [note] = await this.db
      .delete(notes)
      .where(and(...conditions))
      .returning();

    if (!note) {
      throw new NotFoundException('Note not found');
    }

    return note;
  }
}