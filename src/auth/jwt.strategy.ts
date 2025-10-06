import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';

import { eq } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';

import { ExtractJwt, Strategy } from 'passport-jwt';

import * as schema from '../database/schema';
import { users } from '../database/schema';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    @Inject('DB') private readonly db: NodePgDatabase<typeof schema>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  async validate(payload: { sub: number }) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, payload.sub));
    
    if (!user || user.isBlocked) {
      throw new UnauthorizedException();
    }
    
    return user;
  }
}