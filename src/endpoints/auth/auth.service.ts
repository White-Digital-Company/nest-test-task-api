import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { UsersService } from '../users/users.service';
import type { Login } from './dto/login.dto';
import type { Register } from './dto/register.dto';
import { JwtPayload } from '../../common/types/jwt-payload.type';
import { TokenBlacklistService } from './token-blacklist.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly blacklist: TokenBlacklistService,
  ) {}

  private async issueToken(payload: Omit<JwtPayload, 'iat' | 'exp'>) {
    const access_token = await this.jwt.signAsync(payload);
    return { access_token };
  }

  async signIn({ email, password }: Login): Promise<{ access_token: string }> {
    const user = await this.users.findOneByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (user.blocked) throw new UnauthorizedException('User is blocked');

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const jti = randomUUID();
    return this.issueToken({
      sub: user.id,
      username: user.username,
      role: user.role,
      jti,
    });
  }

  async register(input: Register): Promise<{ access_token: string }> {
    const user = await this.users.create({
      username: input.username,
      email: input.email,
      password: input.password,
    });

    const jti = randomUUID();
    return this.issueToken({
      sub: user.id,
      username: user.username,
      role: user.role,
      jti,
    });
  }

  async logout(payload: Pick<JwtPayload, 'jti' | 'exp'>): Promise<void> {
    if (!payload?.jti || !payload?.exp) return;
    this.blacklist.add(payload.jti, payload.exp);
  }
}
