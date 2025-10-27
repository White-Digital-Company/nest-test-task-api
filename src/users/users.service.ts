import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { eq, ilike } from 'drizzle-orm';
import { users } from '../../schema';
import bcrypt from 'bcrypt';
import { UserDto, CreateUserDto, UpdateOwnProfileDto, AdminUpdateUserDto } from './dto';

/**
 * Safe fields to return in public user responses.
 * Excludes sensitive fields such as passwordHash.
 */
const SAFE_USER_FIELDS = {
  id: users.id,
  email: users.email,
  name: users.name,
  role: users.role,
  blocked: users.blocked,
  createdAt: users.createdAt,
  updatedAt: users.updatedAt,
} as const;

@Injectable()
export class UsersService {
  constructor(@Inject('DRIZZLE') private readonly db: any) {}

  /**
   * Find users with optional filters.
   * @param {Object} [filter] - Optional filter criteria
   * @param {string} [filter.name] - Partial name to match
   * @param {boolean} [filter.blocked] - Filter by blocked status
   * @returns {Promise<UserDto[]>} List of user records
   */
  async findAll(filter?: { name?: string; blocked?: boolean }): Promise<UserDto[]> {
    let query = this.db.select().from(users);
    if (filter?.name) query = this.db.select().from(users).where(ilike(users.name, `%${filter.name}%`));
    if (typeof filter?.blocked === 'boolean') query = this.db.select().from(users).where(eq(users.blocked, filter.blocked));
    return await query;
  }

  /**
   * Get a public view of a user by id.
   * Returns only safe fields (no password hash).
   * @param {number} id user id
   * @returns {Promise<UserDto>} User
   */
  async getPublicById(id: number): Promise<UserDto> {
    const rows = await this.db
      .select(SAFE_USER_FIELDS)
      .from(users)
      .where(eq(users.id, id));

    const u = rows[0];
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  /**
   * Find a user by id and return full record.
   * @returns {Promise<UserDto>} User
   */
  async findById(id: number): Promise<UserDto> {
    const [u] = await this.db.select().from(users).where(eq(users.id, id));
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  /**
   * Create a new user.
   * Performs a uniqueness check on email and hashes the password.
   * @param {CreateUserDto} data user creation DTO
   * @returns {Promise<UserDto>} User
   */
  async create(data: CreateUserDto): Promise<UserDto> {
    const [exists] = await this.db.select().from(users).where(eq(users.email, data.email));
    if (exists) throw new BadRequestException('Email already in use');
    const passwordHash = await bcrypt.hash(data.password, 10);
    const [created] = await this.db.insert(users).values({
      email: data.email,
      name: data.name,
      passwordHash,
      role: data.role ?? 'USER',
      blocked: data.blocked ?? false,
    }).returning();
    return created;
  }

  /**
   * Admin updates a user's fields.
   * Only provided fields are patched. Passwords are hashed.
   * @param {number} id user id
   * @param {AdminUpdateUserDto} data admin update DTO
   * @returns {Promise<UserDto>} User
   */
  async updateByAdmin(id: number, data: AdminUpdateUserDto): Promise<UserDto> {
    await this.findById(id);
    const patch: any = {};
    if (data.name) patch.name = data.name;
    if (data.password) patch.passwordHash = await bcrypt.hash(data.password, 10);
    if (data.role) patch.role = data.role;
    if (typeof data.blocked === 'boolean') patch.blocked = data.blocked;
    const [updated] = await this.db.update(users).set(patch).where(eq(users.id, id)).returning();
    return updated;
  }

  /**
   * Update own profile fields for the authenticated user.
   * Returns only safe/public fields after update.
   * @param {number} userId id of the user performing the update
   * @param {UpdateOwnProfileDto} data update DTO
   * @returns {Promise<UserDto>} User
   */
  async updateOwn(userId: number, data: UpdateOwnProfileDto): Promise<UserDto> {
    const patch: any = {};
    if (data.name) patch.name = data.name;
    if (data.password) patch.passwordHash = await bcrypt.hash(data.password, 10);

    const [updated] = await this.db
      .update(users)
      .set(patch)
      .where(eq(users.id, userId))
      .returning(SAFE_USER_FIELDS);
      
    return updated;
  }
}
