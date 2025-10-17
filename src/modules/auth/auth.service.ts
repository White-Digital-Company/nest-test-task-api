import { Injectable } from '@nestjs/common';
import { Payload } from '@/common/types/auth.types';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AuthService {
  private readonly JWT_SECRET = process.env.JWT_SECRET;
  private readonly JWT_EXPIRES_IN = '24h';

  createToken(payload: Payload): string {
    return jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRES_IN,
    });
  }

  verifyToken(token: string): Payload {
    return jwt.verify(token, this.JWT_SECRET) as Payload;
  }
}
