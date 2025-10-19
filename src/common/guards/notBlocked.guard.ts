import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { SelectUser } from '../db/schema';

@Injectable()
export class NotBlockedGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user: SelectUser = request.user;
    if (user.blocked) {
      throw new UnauthorizedException('User is blocked');
    }
    return true;
  }
}
