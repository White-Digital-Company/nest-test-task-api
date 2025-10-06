import { Injectable, UnauthorizedException, Inject, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { eq } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';

import * as bcrypt from 'bcrypt';

import * as schema from '../database/schema';
import { users } from '../database/schema';

import { SignUpDto, SignInDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    @Inject('DB') private readonly db: NodePgDatabase<typeof schema>
  ) {}

  async signUp(dto: SignUpDto) {
    const [existingUser] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, dto.email));
    
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    
    const [user] = await this.db
      .insert(users)
      .values({
        ...dto,
        password: hashedPassword,
      })
      .returning();

    return this.generateToken(user);
  }

  async signIn(dto: SignInDto) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, dto.email));

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.isBlocked) {
      throw new UnauthorizedException('Account is blocked');
    }

    return this.generateToken(user);
  }

  private generateToken(user: typeof users.$inferSelect) {
    return {
      access_token: this.jwtService.sign({
        sub: user.id,
        email: user.email,
        role: user.role,
      }),
    };
  }
}