import { Inject, Injectable, BadRequestException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { eq } from 'drizzle-orm';
import { users } from '../../schema';
import bcrypt from 'bcrypt';
import { AuthResponseDto, RegisterResponseDto, LoginDto, RegisterDto } from './dto';

/**
 * Service handling authentication-related operations.
 */
@Injectable()
export class AuthService {
  constructor(
    @Inject('DRIZZLE') private readonly db: any,
    private readonly jwt: JwtService,
  ) {}

  /**
   * Register a new user account.
   * @param {RegisterDto} dto - Registration data
   * @returns {Promise<RegisterResponseDto>} Object
   */
  async register(dto: RegisterDto): Promise<RegisterResponseDto> {
    const [existing] = await this.db.select().from(users).where(eq(users.email, dto.email));
    if (existing) throw new BadRequestException('Email already in use');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const [created] = await this.db.insert(users).values({
      email: dto.email,
      name: dto.name,
      passwordHash,
      role: 'USER',
    }).returning();

    const payload = { sub: created.id, role: created.role };
    const access_token = await this.jwt.signAsync(payload, {
      expiresIn: process.env.JWT_EXPIRES_IN as `${number}${'ms'|'s'|'m'|'h'|'d'|'w'|'y'}` || '3600s',
      secret: process.env.JWT_SECRET,
    });

    return {
      user: {
        id: created.id,
        email: created.email,
        name: created.name,
        role: created.role
      },
      access_token
    };
  }

  /**
   * Authenticate user credentials and generate JWT token.
   * @param {LoginDto} dto - Login credentials
   * @returns {Promise<AuthResponseDto>} Object
   */
  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const [u] = await this.db.select().from(users).where(eq(users.email, dto.email));
    if (!u) throw new UnauthorizedException('Invalid credentials');
    if (u.blocked) throw new ForbiddenException('User blocked');

    const ok = await bcrypt.compare(dto.password, u.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const payload = { sub: u.id, role: u.role };
    const access_token = await this.jwt.signAsync(payload, {
      expiresIn: process.env.JWT_EXPIRES_IN as `${number}${'ms'|'s'|'m'|'h'|'d'|'w'|'y'}` || '3600s',
      secret: process.env.JWT_SECRET,
    });
    return { access_token };
  }
}
