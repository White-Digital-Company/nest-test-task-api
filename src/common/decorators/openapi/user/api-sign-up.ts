import { SignUpUserDto } from '@/modules/users/dto/sign-up-user.dto';
import { TokenDto } from '@/modules/users/dto/token.dto';
import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';

export function ApiSignUp() {
  return applyDecorators(
    ApiOperation({ summary: 'Create a new user' }),
    ApiBody({ type: SignUpUserDto }),
    ApiResponse({
      status: 201,
      description: 'User created successfully',
      type: TokenDto,
    }),
    ApiResponse({
      status: 400,
      description: 'Bad request - Invalid user data',
    }),
  );
}
