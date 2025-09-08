import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { UsersService } from '../../endpoints/users/users.service'
import { IS_PUBLIC_KEY } from '../decorators/public.decorator'
import { JwtPayload } from '../types/jwt-payload.type'

@Injectable()
export class BlockedGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly users: UsersService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ])
    if (isPublic) return true

    const req = ctx.switchToHttp().getRequest()
    const user = (req?.user ?? null) as JwtPayload | null
    if (!user?.sub) throw new UnauthorizedException()

    const me = await this.users.findOne(user.sub)
    if (me.blocked) throw new UnauthorizedException()

    return true
  }
}
