import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Request,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from '../../common/decorators/public.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtPayload } from '../../common/types/jwt-payload.type';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('login')
  signIn(@Body() dto: LoginDto) {
    return this.auth.signIn(dto);
  }

  @Public()
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Get('me')
  @ApiBearerAuth('access_token')
  me(@Request() req: { user: JwtPayload }) {
    return req.user;
  }

  @Post('logout')
  @ApiBearerAuth('access_token')
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@Request() req: { user: JwtPayload }) {
    return this.auth.logout({ jti: req.user.jti, exp: req.user.exp });
  }
}
