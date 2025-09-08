import type { Role } from '../../common/enums/roles';

export type JwtPayload = {
  sub: number;
  username: string;
  role: Role;
  jti: string;
  iat: number;
  exp: number;
};