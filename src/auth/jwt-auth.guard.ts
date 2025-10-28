import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard that activates the 'jwt' passport strategy for protected routes.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
