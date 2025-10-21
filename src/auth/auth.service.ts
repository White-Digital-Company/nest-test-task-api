import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcryptjs from 'bcryptjs';
import { RegisterDto, LoginDto } from './dto';
import { User } from '../db/schema';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) { }

  async register(dto: RegisterDto): Promise<{ access_token: string }> {
    const hashedPassword: string = await bcryptjs.hash(dto.password, 10);
    const user: User = await this.usersService.create({
      ...dto,
      password: hashedPassword,
      role: 'USER',
      isBlocked: false,
    });
    const payload = { sub: user.id, role: user.role };
    this.logger.log(`USER:REGISTER:SUCCESS: ${dto.email}`)
    return { access_token: this.jwtService.sign(payload) };
  }

  async login(dto: LoginDto): Promise<{ access_token: string }> {
    const user: User | null = await this.usersService.findByEmail(dto.email);
    if (!user || user.isBlocked) {
      if (!user)
        this.logger.warn(`USER:LOGIN:NOTFOUND: ${dto.email}`)
      else
        this.logger.warn(`USER:LOGIN:BLOCKED: ${dto.email}`)
      throw new UnauthorizedException('Invalid credentials or user blocked');
    }
    const isPasswordValid = await bcryptjs.compare(dto.password, user.password);
    if (!isPasswordValid) {
      this.logger.warn(`USER:LOGIN:WRONGPASSWORD: ${dto.email}`)
      throw new UnauthorizedException('Invalid credentials');
    }
    const payload = { sub: user.id, role: user.role };
    this.logger.log(`USER:LOGIN:SUCCESS: ${dto.email}`)
    return { access_token: this.jwtService.sign(payload) };
  }
}