import { Injectable, Inject, NotFoundException, ConflictException } from '@nestjs/common';

import { eq, ilike, and, or, sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';

import { hash } from 'bcrypt';

import * as schema from '../database/schema';
import { users } from '../database/schema';

import { UpdateProfileDto, AdminCreateUserDto, AdminUpdateUserDto } from './dto';

interface FindAllParams {
  search?: string;
  role?: 'USER' | 'ADMIN';
  isBlocked?: boolean;
  page?: number;
  limit?: number;
}

@Injectable()
export class UsersService {
  constructor(
    @Inject('DB') private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async getProfile(userId: number) {
    const [user] = await this.db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, userId));
    
    return user;
  }

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const [user] = await this.db
      .update(users)
      .set(dto)
      .where(eq(users.id, userId))
      .returning();

    return user;
  }

  async deleteProfile(userId: number) {
    const [user] = await this.db
      .delete(users)
      .where(eq(users.id, userId))
      .returning();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async createUser(dto: AdminCreateUserDto) {
    const [existingUser] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, dto.email));

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await hash(dto.password, 10);

    const [user] = await this.db
      .insert(users)
      .values({
        ...dto,
        password: hashedPassword,
      })
      .returning();

    const { password, ...result } = user;
    return result;
  }

  async findAll({ search, role, isBlocked, page = 1, limit = 10 }: FindAllParams = {}) {
    const offset = (page - 1) * limit;

    const whereConditions = [];

    if (search) {
      whereConditions.push(
        or(
          ilike(users.email, `%${search}%`),
          ilike(users.name, `%${search}%`)
        )
      );
    }

    if (role) {
      whereConditions.push(eq(users.role, role));
    }

    if (typeof isBlocked === 'boolean') {
      whereConditions.push(eq(users.isBlocked, isBlocked));
    }

    const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

    const [items, countResult] = await Promise.all([
      this.db
        .select()
        .from(users)
        .where(whereClause)
        .limit(limit)
        .offset(offset),

      this.db
        .select({ count: sql`count(*)` })
        .from(users)
        .where(whereClause)
    ]);
  
    const total = Number(countResult[0].count);

    return {
      items,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      }
    };
  }

  async updateUser(userId: number, dto: AdminUpdateUserDto) {
    const [user] = await this.db
      .update(users)
      .set(dto)
      .where(eq(users.id, userId))
      .returning();

      if (!user) {
        throw new NotFoundException('User not found');
      }

    return user;
  }

  async deleteUser(targetUserId: number) {
    const [user] = await this.db
      .delete(users)
      .where(eq(users.id, targetUserId))
      .returning();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }
}