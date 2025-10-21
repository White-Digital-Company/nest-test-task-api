import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { UnauthorizedException, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { CreateUserDto, UpdateUserDto } from './dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Post()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Create a user - forAdmin' })
  async create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Get all users with filters - forAdmin' })
  @ApiQuery({ name: 'name', required: false })
  @ApiQuery({ name: 'isBlocked', required: false, type: Boolean })
  async findAll(@Query('name') name?: string, @Query('isBlocked') isBlocked?: boolean) {
    return this.usersService.findAll(name, isBlocked);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a user by ID' })
  async findOne(@Param('id') id: string, @Request() req: any) {
    const userId = parseInt(id);
    if (req.user.role !== 'ADMIN' && req.user.id !== userId) {
      throw new UnauthorizedException('Cannot access other users');
    }
    const user = await this.usersService.findOne(userId);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a user' })
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto, @Request() req) {
    const userId = parseInt(id);
    if (req.user.role !== 'ADMIN' && req.user.id !== userId) {
      throw new UnauthorizedException('Cannot update other users');
    }
    return this.usersService.update(userId, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Delete a user - forAdmin' })
  async delete(@Param('id') id: string) {
    return this.usersService.delete(parseInt(id));
  }
}