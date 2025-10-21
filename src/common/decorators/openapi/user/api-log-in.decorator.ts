import { LogInUserDto } from '@/modules/users/dto/log-in-user.dto';
import { TokenDto } from '@/modules/users/dto/token.dto';
import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';

export function ApiLogIn() {
  return applyDecorators(
    ApiOperation({ summary: 'Log in a user and get JWT token' }),
    ApiBody({
      type: LogInUserDto,
      description: 'User credentials (email and password)',
    }),
    ApiResponse({
      status: 200,
      description: 'Returns JWT token if user is not blocked',
      type: TokenDto,
    }),
    ApiResponse({
      status: 401,
      description: 'User is blocked or credentials are invalid',
    }),
  );
}
