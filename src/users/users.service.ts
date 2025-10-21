import { Injectable, NotFoundException, Inject, Logger } from '@nestjs/common';
import { eq, like, and } from 'drizzle-orm';
import * as bcryptjs from 'bcryptjs';
import { CreateUserSchema } from './dto';
import { users, User } from '../db/schema';
import { DATABASE, DrizzleDatabase } from '../db/db.provider';

@Injectable()
export class UsersService {
  constructor(@Inject(DATABASE) private db: DrizzleDatabase) { }


  async create(data: Partial<User>): Promise<User> {
    const validatedData = CreateUserSchema.parse(data);
    const [user] = await this.db
      .insert(users)
      .values({
        email: validatedData.email,
        password: validatedData.password,
        name: validatedData.name,
        role: validatedData.role || 'USER',
        isBlocked: validatedData.isBlocked ?? false,
      })
      .returning();
    return user;
  }

  async findOne(id: number): Promise<User | null> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    return user || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const [user] = await this.db.select().from(users).where(eq(users.email, email));
    return user || null;
  }

  async findAll(name?: string, isBlocked?: boolean): Promise<User[]> {
    const conditions = [];
    if (name) conditions.push(like(users.name, `%${name}%`));
    if (isBlocked !== undefined) conditions.push(eq(users.isBlocked, isBlocked));
    return this.db.select().from(users).where(and(...conditions));
  }

  async update(id: number, data: Partial<User>): Promise<User> {
    if (data.password) {
      data.password = await bcryptjs.hash(data.password, 10);
    }
    const [user] = await this.db.update(users).set(data).where(eq(users.id, id)).returning();
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async delete(id: number): Promise<void> {
    const [user] = await this.db.delete(users).where(eq(users.id, id)).returning();
    if (!user) throw new NotFoundException('User not found');
  }
}