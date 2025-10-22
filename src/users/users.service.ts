import {
  Injectable,
  NotFoundException,
  Inject,
  Logger,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common'
import { eq, like, and } from 'drizzle-orm'
import * as bcryptjs from 'bcryptjs'
import { CreateUserDto, UpdateUserDto } from './dto'
import { users, User } from '../db/schema'
import { DATABASE, DrizzleDatabase } from '../db/db.provider'

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name)

  constructor(@Inject(DATABASE) private readonly db: DrizzleDatabase) {}

  async create(data: CreateUserDto): Promise<User> {
    try {
      const existingUser = await this.findByEmail(data.email)
      if (existingUser) {
        this.logger.warn(`USER:CREATE:EXISTS: ${data.email}`)
        throw new ConflictException('User with this email already exists')
      }

      const hashedPassword = await bcryptjs.hash(data.password, 10)
      const [user] = await this.db
        .insert(users)
        .values({
          email: data.email,
          password: hashedPassword,
          name: data.name,
          role: data.role || 'USER',
          isBlocked: data.isBlocked ?? false,
          createdAt: new Date(),
        })
        .returning()

      this.logger.log(`USER:CREATE:SUCCESS: userId=${user.id}`)
      return user
    } catch (error) {
      this.logger.error(`USER:CREATE:ERROR: ${error.message}`)
      throw error
    }
  }

  async findOne(id: number): Promise<User> {
    try {
      const [user] = await this.db.select().from(users).where(eq(users.id, id))
      if (!user) {
        this.logger.warn(`USER:FINDONE:NOTFOUND: userId=${id}`)
        throw new NotFoundException('User not found')
      }

      if (user.role !== 'ADMIN' && user.id !== id) {
        this.logger.warn(
          `USER:FINDONE:UNAUTHORIZED: userId=${id}, requestingUserId=${id}`,
        )
        throw new UnauthorizedException('Cannot access other users')
      }

      this.logger.log(`USER:FINDONE:SUCCESS: userId=${id}`)
      return user
    } catch (error) {
      this.logger.error(`USER:FINDONE:ERROR: ${error.message}`)
      throw error
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    try {
      const [user] = await this.db
        .select()
        .from(users)
        .where(eq(users.email, email))

      this.logger.log(`USER:FINDBYEMAIL:SUCCESS: userId=${user.id}`)
      return user || null
    } catch (error) {
      this.logger.error(`USER:FINDBYEMAIL:ERROR: ${error.message}`)
      throw error
    }
  }

  async findAll(name?: string, isBlocked?: boolean): Promise<User[]> {
    try {
      const conditions = []
      if (name) {
        conditions.push(like(users.name, `%${name}%`))
      }
      if (isBlocked !== undefined) {
        conditions.push(eq(users.isBlocked, isBlocked))
      }

      const query = this.db
        .select()
        .from(users)
        .where(conditions.length > 0 ? and(...conditions) : undefined)

      const result = await query
      this.logger.log(
        `USER:FINDALL:SUCCESS: name=${name || 'none'}, isBlocked=${isBlocked ?? 'none'}`,
      )
      return result
    } catch (error) {
      this.logger.error(`USER:FINDALL:ERROR: ${error.message}`)
      throw error
    }
  }

  async update(
    id: number,
    data: UpdateUserDto,
    requestingUserId: number,
    isAdmin: boolean,
  ): Promise<User> {
    try {
      const [user] = await this.db.select().from(users).where(eq(users.id, id))
      if (!user) {
        this.logger.warn(`USER:UPDATE:NOTFOUND: userId=${id}`)
        throw new NotFoundException('User not found')
      }

      if (!isAdmin && user.id !== requestingUserId) {
        this.logger.warn(
          `USER:UPDATE:UNAUTHORIZED: userId=${id}, requestingUserId=${requestingUserId}`,
        )
        throw new UnauthorizedException('Cannot update other users')
      }

      const updateData: Partial<User> = { ...data }
      if (data.password) {
        updateData.password = await bcryptjs.hash(data.password, 10)
      }
      const [updatedUser] = await this.db
        .update(users)
        .set({ ...updateData })
        .where(eq(users.id, id))
        .returning()
      this.logger.log(`USER:UPDATE:SUCCESS: userId=${id}`)
      return updatedUser
    } catch (error) {
      this.logger.error(`USER:UPDATE:ERROR: ${error.message}`)
      throw error
    }
  }

  async delete(id: number): Promise<void> {
    try {
      const [user] = await this.db.select().from(users).where(eq(users.id, id))
      if (!user) {
        this.logger.warn(`USER:DELETE:NOTFOUND: userId=${id}`)
        throw new NotFoundException('User not found')
      }
      await this.db.delete(users).where(eq(users.id, id))
      this.logger.log(`USER:DELETE:SUCCESS: userId=${id}`)
    } catch (error) {
      this.logger.error(`USER:DELETE:ERROR: ${error.message}`)
      throw error
    }
  }
}
