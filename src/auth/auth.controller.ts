import { Controller, Post, Body, UsePipes, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { RegisterSchema } from './dto/register.schema';
import { LoginSchema } from './dto/login.schema';
import { ApiBody, ApiCreatedResponse, ApiOkResponse, ApiTags, ApiBadRequestResponse, ApiUnauthorizedResponse, ApiConflictResponse } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @UsePipes(new ZodValidationPipe(RegisterSchema))
  @ApiBody({
    schema: {
      type: 'object',
      required: ['email', 'password'],
      properties: {
        email: { type: 'string', format: 'email' },
        password: { type: 'string', minLength: 6 },
      },
    },
    examples: {
      default: {
        summary: 'Sample request',
        value: { email: 'user@example.com', password: 'secret123' },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'User created',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        email: { type: 'string', format: 'email' },
        role: { type: 'string', enum: ['USER', 'ADMIN'] },
        isBlocked: { type: 'boolean' },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' },
      },
    },
    examples: {
      default: {
        summary: 'Sample response',
        value: {
          id: 'c4c2e6a4-3b71-4f02-8b66-1f9e8fd9d123',
          email: 'user@example.com',
          role: 'USER',
          isBlocked: false,
          createdAt: '2025-01-01T00:00:00.000Z',
          updatedAt: '2025-01-01T00:00:00.000Z',
        },
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiConflictResponse({ description: 'Email already in use' })
  async register(@Body() dto: any) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ZodValidationPipe(LoginSchema))
  @ApiBody({
    schema: {
      type: 'object',
      required: ['email', 'password'],
      properties: {
        email: { type: 'string', format: 'email' },
        password: { type: 'string', minLength: 6 },
      },
    },
    examples: {
      default: {
        summary: 'Sample request',
        value: { email: 'user@example.com', password: 'secret123' },
      },
    },
  })
  @ApiOkResponse({
    description: 'Access token',
    schema: {
      type: 'object',
      properties: { access_token: { type: 'string' } },
    },
    examples: { default: { summary: 'Sample response', value: { access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' } } },
  })
  @ApiUnauthorizedResponse({ description: 'Invalid credentials / User blocked' })
  async login(@Body() body: any) {
    const user = await this.authService.validateUser(body.email, body.password);
    return this.authService.login(user);
  }
}
