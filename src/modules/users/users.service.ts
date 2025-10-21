import { Injectable, UnauthorizedException } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { db } from 'src/common/db';
import { InsertUser, SelectUser, users } from 'src/common/db/schema';
import { TokenDto as Token } from './dto/token.dto';
import { LogInUserDto as LogInUser } from './dto/log-in-user.dto';
import { AuthService } from '../auth/auth.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { BlockUserResponseDto as BlockUserResponse } from './dto/block-user-response.dto';

@Injectable()
export class UsersService {
  constructor(private authService: AuthService) {}

  async getAllUsers(name?: string, blocked?: boolean): Promise<SelectUser[]> {
    let whereClause = null;
    if (name && blocked !== undefined) {
      whereClause = and(eq(users.name, name), eq(users.blocked, blocked));
    } else if (name) {
      whereClause = eq(users.name, name);
    } else if (blocked !== undefined) {
      whereClause = eq(users.blocked, blocked);
    }
    return await db.query.users.findMany({ where: whereClause });
  }

  async signUp(user: InsertUser): Promise<Token> {
    const hashedPassword = await this.authService.hashPassword(user.password);
    const [newUser] = await db
      .insert(users)
      .values({ ...user, password: hashedPassword })
      .returning();

    const payload = this.authService.formPayload(newUser);
    const token = this.authService.createToken(payload);
    return { token };
  }

  async logIn(credentials: LogInUser): Promise<Token> {
    const user = await db.query.users.findFirst({
      where: eq(users.email, credentials.email),
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.authService.comparePassword(
      credentials.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (user.blocked) {
      throw new UnauthorizedException('User is blocked');
    }

    const payload = this.authService.formPayload(user);
    const token = this.authService.createToken(payload);
    return { token };
  }

  async updateUser(
    id: SelectUser['id'],
    newUser: UpdateUserDto,
  ): Promise<SelectUser> {
    const result = await db
      .update(users)
      .set(newUser)
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async deleteUser(id: SelectUser['id']): Promise<SelectUser> {
    const result = await db.delete(users).where(eq(users.id, id)).returning();
    return result[0];
  }

  async blockUser(id: SelectUser['id']): Promise<BlockUserResponse> {
    await db.update(users).set({ blocked: true }).where(eq(users.id, id));
    return { success: true };
  }
}
