import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport'; // base class for Passport strategies
import { ExtractJwt, Strategy } from 'passport-jwt'; // JWT strategy for passport

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // read Authorization: Bearer <jwt>
      ignoreExpiration: false, // validate token expiration
      secretOrKey: process.env.JWT_SECRET, // secret used to verify tokens
    });
  }

  /**
   * Validate JWT payload and return object attached to req.user
   * @param {Object} payload - JWT payload
   * @param {number} payload.sub - User ID from token
   * @param {'USER'|'ADMIN'} payload.role - User role from token
   * @returns {Promise<Object>} User context object
   */
  async validate(payload: { sub: number; role: 'USER'|'ADMIN' }) {
    return { userId: payload.sub, role: payload.role }; // returned object becomes req.user
  }
}
