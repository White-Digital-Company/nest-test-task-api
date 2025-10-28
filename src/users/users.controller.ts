import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UsersService } from './users.service';
import { AdminUpdateUserDto, CreateUserDto, UpdateOwnProfileDto, UserDto } from './dto';
import { ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

/**
 * Controller for user-related endpoints.
 * Protected by JWT authentication and role-based guard.
 */
@ApiBearerAuth('bearer')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  /**
   * List users with optional filters.
   * Admin-only route.
   * @param name optional partial name to search for
   * @param blocked optional blocked status as string ('true'|'false')
   * @returns array of public user DTOs
   */
  @Get()
  @Roles('ADMIN')
  @ApiQuery({ name: 'name', required: false, type: String, description: 'Search by partial name' })
  @ApiQuery({ name: 'blocked', required: false, type: Boolean, description: 'Filter by blocked status (true/false)' })
  async list(@Query('name') name?: string, @Query('blocked') blocked?: string): Promise<UserDto[]> {
    const blockedBool = typeof blocked === 'string' ? blocked === 'true' : undefined;
    return this.users.findAll({ name, blocked: blockedBool });
  }

  /**
   * Get current authenticated user's public profile.
   */
  @Get('me')
  async getMe(@Req() req: any): Promise<UserDto> {
    const myId: number = req.user.userId;
    return this.users.getPublicById(myId);
  }

  /**
   * Get a single user by id. Admin-only route.
   * @param id user id
   */
  @Get(':id')
  @Roles('ADMIN')
  async getOne(@Param('id') id: string): Promise<UserDto> {
    return this.users.findById(Number(id));
  }

  /**
   * Create a new user. Admin-only route.
   * @param dto user creation DTO
   */
  @Post()
  @Roles('ADMIN')
  async create(@Body() dto: CreateUserDto): Promise<UserDto> {
    return this.users.create(dto);
  }

  /**
   * Update the authenticated user's own profile.
   */
  @Patch('me')
  async updateMe(@Req() req: any, @Body() dto: UpdateOwnProfileDto): Promise<UserDto> {
    return this.users.updateOwn(req.user.userId, dto);
  }

  /**
   * Admin updates a user's profile by id.
   * @param id user id
   * @param dto admin update DTO
   */
  @Patch(':id')
  @Roles('ADMIN')
  async adminUpdate(@Param('id') id: string, @Body() dto: AdminUpdateUserDto): Promise<UserDto> {
    return this.users.updateByAdmin(Number(id), dto);
  }
}
