import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  /**
   * Guard that verifies the current user's role against the required roles
   * set by the `@Roles()` decorator on handlers or controllers.
   * Returns true when no roles are required.
   */
  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Array<'USER'|'ADMIN'>>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);

    // If no roles were specified, allow access
    if (!required || required.length === 0) return true;

    const req = ctx.switchToHttp().getRequest();
    const user = req.user as { userId: number; role: 'USER'|'ADMIN' } | undefined;
    if (!user) throw new ForbiddenException('Unauthorized'); // no authenticated user -> 403
    if (!required.includes(user.role)) throw new ForbiddenException('Insufficient role'); // role not allowed
    return true;
  }
}
