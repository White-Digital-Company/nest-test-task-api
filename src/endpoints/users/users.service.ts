import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import * as bcrypt from 'bcrypt'
import { db } from '../../db'
import { users } from '../../db/schema/users'
import { and, eq, ilike, sql } from 'drizzle-orm'
import type { Role } from '../../common/enums/roles'
import type { User } from './entities/user.entity'
import { CreateUserDto } from './dto/create-user.dto'
import { UpdateUserDto } from './dto/update-user.dto'

type ListParams = {
  page?: number
  limit?: number
  username?: string
  blocked?: boolean
}

type UserRow = typeof users.$inferSelect

@Injectable()
export class UsersService {
  private toEntity(row: any): User {
    const { passwordHash, ...rest } = row ?? {}
    return rest as User
  }

  private async ensureUnique(
    username?: string,
    email?: string,
    excludeId?: number,
  ) {
    if (username) {
      const [u] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.username, username))
        .limit(1)
      if (u && u.id !== excludeId)
        throw new ConflictException('Username already in use')
    }
    if (email) {
      const [e] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, email))
        .limit(1)
      if (e && e.id !== excludeId)
        throw new ConflictException('Email already in use')
    }
  }

  async findOneByUsername(username: string): Promise<UserRow | null> {
    const [row] = await db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1)
    return row ?? null
  }

  async findOneByEmail(email: string): Promise<UserRow | null> {
    const [row] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1)
    return row ?? null
  }

  async create(dto: CreateUserDto): Promise<User> {
    await this.ensureUnique(dto.username, dto.email)
    const passwordHash = await bcrypt.hash(dto.password, 12)
    const [row] = await db
      .insert(users)
      .values({
        username: dto.username.trim(),
        email: dto.email.trim(),
        passwordHash,
        role: (dto.role ?? 'USER') as Role,
        blocked: dto.blocked ?? false,
      })
      .returning()
    return this.toEntity(row)
  }

  async findAll(params: ListParams = {}) {
    const page = Math.max(1, Number(params.page ?? 1))
    const limit = Math.min(100, Math.max(1, Number(params.limit ?? 20)))
    const offset = (page - 1) * limit
    const conditions = []
    if (params.username && params.username.trim())
      conditions.push(ilike(users.username, `%${params.username.trim()}%`))
    if (typeof params.blocked === 'boolean')
      conditions.push(eq(users.blocked, params.blocked))
    const where = conditions.length ? and(...conditions) : undefined
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(where)
    const rows = await db
      .select()
      .from(users)
      .where(where)
      .orderBy(users.id)
      .limit(limit)
      .offset(offset)
    const items = rows.map(r => this.toEntity(r))
    const total = Number(count)
    const hasNext = offset + items.length < total
    const hasPrev = page > 1
    return { items, page, limit, total, hasNext, hasPrev }
  }

  async findOne(id: number): Promise<User> {
    const [row] = await db.select().from(users).where(eq(users.id, id)).limit(1)
    if (!row) throw new NotFoundException('User not found')
    return this.toEntity(row)
  }

  async update(id: number, dto: UpdateUserDto): Promise<User> {
    const current = await this.findOne(id)
    await this.ensureUnique(
      dto.username ?? current.username,
      dto.email ?? current.email,
      id,
    )
    const values: any = {}
    if (dto.username !== undefined) values.username = dto.username.trim()
    if (dto.email !== undefined) values.email = dto.email.trim()
    if (dto.role !== undefined) values.role = dto.role as Role
    if (dto.blocked !== undefined) values.blocked = !!dto.blocked
    if (dto.password !== undefined)
      values.passwordHash = await bcrypt.hash(dto.password, 12)
    values.updatedAt = sql`now()`
    const [row] = await db
      .update(users)
      .set(values)
      .where(eq(users.id, id))
      .returning()
    return this.toEntity(row)
  }

  async remove(id: number): Promise<void> {
    const res = await db.delete(users).where(eq(users.id, id))
    if (res.rowCount === 0) throw new NotFoundException('User not found')
  }
}
