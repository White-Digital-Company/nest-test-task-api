import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';

import { SignUpDto, SignUpDtoClass, SignInDto, SignInDtoClass } from './dto';

import { AuthService } from './auth.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @ApiOperation({ summary: 'Register new user' })
  @ApiBody({ type: SignUpDtoClass })
  @ApiResponse({
    status: 201,
    description: 'User successfully created',
    schema: {
      example: {
        access_token: 'jwt-token-here'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  signUp(@Body() dto: SignUpDto) {
    return this.authService.signUp(dto);
  }

  @Post('signin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User login' })
  @ApiBody({ type: SignInDtoClass })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Login successful',
    schema: {
      example: {
        access_token: 'jwt-token-here'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  signIn(@Body() dto: SignInDto) {
    return this.authService.signIn(dto);
  }
}