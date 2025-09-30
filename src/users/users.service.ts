import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { db } from '../db/drizzle';
import { usersTable } from '../db/schemas';
import { and, eq, ilike } from 'drizzle-orm';
import * as bcrypt from 'bcryptjs';
import { CreateUserInterface } from './interfaces/create-user.interface';
import { UpdateUserInterface } from './interfaces/update-user.interface';

@Injectable()
export class UsersService {
  // methods only for internal use
  async findByEmail(email: string) {
    const rows = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    return rows[0] ?? null;
  }

  async findById(id: string) {
    const rows = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
    return rows[0] ?? null;
  }

  async create(input: CreateUserInterface) {
    const existing = await this.findByEmail(input.email);
    if (existing) throw new ConflictException('Email already in use');

    const hashedPassword = await bcrypt.hash(input.password, 10);
    const [createdUser] = await db.insert(usersTable).values({
      email: input.email,
      password: hashedPassword,
      role: input.role ?? 'USER',
    }).returning();
    const { password, ...otherFields } = createdUser;
    return otherFields;
  }

  async findAll(params: { email?: string; isBlocked?: boolean; requester: { role: 'USER' | 'ADMIN' } }) {
    const filters = [] as any[];
    if (params.email) filters.push(ilike(usersTable.email, `%${params.email}%`));
    if (typeof params.isBlocked === 'boolean') filters.push(eq(usersTable.isBlocked, params.isBlocked));
    const where = filters.length ? and(...filters) : undefined;
    const rows = await db.select().from(usersTable).where(where as any);
    return rows.map(({ password, ...u }) => u);
  }

  // public method
  async findOne(id: string) {
    const rows = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
    if (rows.length === 0) throw new NotFoundException('User not found');
    const { password, ...rest } = rows[0];
    return rest;
  }

  async update(id: string, data: UpdateUserInterface, requester: { id: string; role: 'USER' | 'ADMIN' }) {
    if (requester.id !== id) throw new ForbiddenException();
    const updateValues: any = {};
    if (data.role !== undefined) {
      if (requester.role !== 'ADMIN') throw new ForbiddenException();
      updateValues.role = data.role;
    }
    if (data.password) updateValues.password = await bcrypt.hash(data.password, 10);
    const [updated] = await db.update(usersTable).set(updateValues).where(eq(usersTable.id, id)).returning();
    if (!updated) throw new NotFoundException('User not found');
    const { password, ...rest } = updated;
    return rest;
  }

  async block(id: string, blocked: boolean, requester: { id: string; role: 'USER' | 'ADMIN' }) {
    if (requester.role !== 'ADMIN') throw new ForbiddenException();
    const [blockedUser] = await db.update(usersTable).set({ isBlocked: blocked }).where(eq(usersTable.id, id)).returning();
    if (!blockedUser) throw new NotFoundException('User not found');
    const { password, ...otherFields } = blockedUser;
    return otherFields;
  }

  async remove(id: string, requester: { id: string; role: 'USER' | 'ADMIN' }) {
    if (requester.id !== id) {
      throw new ForbiddenException();
    }

    const [removedUser] = await db.delete(usersTable).where(eq(usersTable.id, id)).returning();
    if (!removedUser) throw new NotFoundException('User not found');
    const { password, ...otherFields } = removedUser;
    return otherFields;
  }
}