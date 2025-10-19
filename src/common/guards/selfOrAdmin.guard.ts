import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { SelectUser } from '../db/schema';
import { Role } from '../types/role.types';

@Injectable()
export class SelfOrAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const user: SelectUser = request.user;
    const requestedId = parseInt(request.params.id, 10);

    return user.id === requestedId || user.role === Role.ADMIN;
  }
}
