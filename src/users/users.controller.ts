import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { CreateUserSchema } from './dto/create-user.schema';
import { UpdateUserSchema } from './dto/update-user.schema';
import { ApiBearerAuth, ApiBody, ApiCreatedResponse, ApiOkResponse, ApiTags, ApiUnauthorizedResponse, ApiForbiddenResponse, ApiNotFoundResponse, ApiNoContentResponse, ApiBadRequestResponse, ApiConflictResponse } from '@nestjs/swagger';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Roles('ADMIN')
  @Post()
  @ApiBody({
    schema: {
      type: 'object',
      required: ['email', 'password'],
      properties: {
        email: { type: 'string', format: 'email' },
        password: { type: 'string', minLength: 6 },
        role: { type: 'string', enum: ['USER', 'ADMIN'] },
      },
    },
    examples: { default: { summary: 'Sample request', value: { email: 'john@doe.com', password: 'secret123', role: 'USER' } } },
  })
  @ApiCreatedResponse({
    description: 'User created',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        email: { type: 'string' },
        role: { type: 'string' },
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
          email: 'john@doe.com',
          role: 'USER',
          isBlocked: false,
          createdAt: '2025-01-01T00:00:00.000Z',
          updatedAt: '2025-01-01T00:00:00.000Z',
        },
      },
    },
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  @ApiConflictResponse({ description: 'Email already in use' })
  create(@Body(new ZodValidationPipe(CreateUserSchema)) dto: { email: string; password: string; role?: 'USER' | 'ADMIN' }) {
    return this.users.create(dto);
  }

  @Roles('ADMIN')
  @Get()
  @ApiOkResponse({ description: 'List users' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  findAll(@Query('email') email?: string, @Query('isBlocked') isBlocked?: string) {
    const parsedBlocked = typeof isBlocked === 'string' ? isBlocked === 'true' : undefined;
    return this.users.findAll({ email, isBlocked: parsedBlocked, requester: { role: 'ADMIN' } });
  }

  @Get(':id')
  @ApiOkResponse({ description: 'User' })
  @ApiNotFoundResponse({ description: 'User not found' })
  findOne(@Param('id') id: string) {
    return this.users.findOne(id);
  }

  @Patch(':id')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        password: { type: 'string', minLength: 6 },
        role: { type: 'string', enum: ['USER', 'ADMIN'] },
      },
    },
    examples: {
      default: {
        summary: 'Sample request',
        value: { password: 'newSecret123', role: 'ADMIN' },
      },
    },
  })
  @ApiOkResponse({ description: 'Updated user' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  @ApiNotFoundResponse({ description: 'User not found' })
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateUserSchema)) dto: { password?: string; role?: 'USER' | 'ADMIN' },
    @Req() req: any,
  ) {
    const requester = { id: req.user?.userId, role: req.user?.role } as { id: string; role: 'USER' | 'ADMIN' };
    return this.users.update(id, dto, requester);
  }

  @Roles('ADMIN')
  @Patch(':id/block')
  @ApiBody({
    schema: { type: 'object', required: ['blocked'], properties: { blocked: { type: 'boolean' } } },
    examples: { default: { summary: 'Sample request', value: { blocked: true } } },
  })
  @ApiOkResponse({ description: 'Updated user' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  @ApiNotFoundResponse({ description: 'User not found' })
  block(@Param('id') id: string, @Body() dto: { blocked: boolean }, @Req() req: any) {
    const requester = { id: req.user?.userId, role: req.user?.role } as { id: string; role: 'USER' | 'ADMIN' };
    return this.users.block(id, dto.blocked, requester);
  }

  @Delete(':id')
  @ApiNoContentResponse({ description: 'Deleted' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Forbidden' })
  @ApiNotFoundResponse({ description: 'User not found' })
  remove(@Param('id') id: string, @Req() req: any) {
    const requester = { id: req.user?.userId, role: req.user?.role } as { id: string; role: 'USER' | 'ADMIN' };
    return this.users.remove(id, requester);
  }
}


