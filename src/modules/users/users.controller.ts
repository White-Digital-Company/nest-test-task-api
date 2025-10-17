import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBasicAuth,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { eq } from 'drizzle-orm';
import { db } from 'src/common/db';
import { InsertUser, SelectUser, users } from 'src/common/db/schema';
import { SelectUserDto } from './dto/SelectUser.dto';
import { CreateUserDto } from './dto/CreateUser.dto';
import { UpdateUserDto } from './dto/UpdateUser.dto';
import { AuthService } from '../auth/auth.service';
import { SelfOrAdminGuard } from '@/common/guards/selfOrAdmin.guard';
import { AuthGuard } from '@/common/guards/auth.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { Role } from '@/common/types/role.types';
import { RolesGuard } from '@/common/guards/roles.guard';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private authService: AuthService) {}

  @Get()
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({
    status: 200,
    description: 'Returns all users',
    type: [SelectUserDto],
  })
  async getAllUsers() {
    return await db.query.users.findMany();
  }

  @Post()
  @ApiOperation({ summary: 'Create a new user' })
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid user data',
  })
  async createUser(@Body() user: InsertUser) {
    const [newUser] = await db.insert(users).values(user).returning();
    const token = this.authService.createToken(newUser);
    return token;
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing user' })
  @ApiParam({
    name: 'id',
    type: 'number',
    description: 'ID of the user to update',
  })
  @ApiBody({ type: UpdateUserDto })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: 'User updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid user data',
  })
  @UseGuards(AuthGuard, SelfOrAdminGuard)
  async updateUser(
    @Param('id', ParseIntPipe) id: SelectUser['id'],
    @Body() newUser: Partial<Omit<SelectUser, 'id' | 'created_at'>>,
  ) {
    const result = await db
      .update(users)
      .set(newUser)
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an existing user' })
  @ApiParam({
    name: 'id',
    type: 'number',
    description: 'ID of the user to delete',
  })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: 'User deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  @UseGuards(AuthGuard, SelfOrAdminGuard)
  async deleteUser(@Param('id', ParseIntPipe) id: SelectUser['id']) {
    const result = await db.delete(users).where(eq(users.id, id)).returning();
    return result[0];
  }

  @Patch(':id/block')
  @ApiOperation({ summary: 'Block an existing user' })
  @ApiParam({
    name: 'id',
    type: 'number',
    description: 'ID of the user to block',
  })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: 'User blocked successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  @Roles(Role.ADMIN)
  @UseGuards(AuthGuard, RolesGuard)
  async blockUser(@Param('id', ParseIntPipe) id: SelectUser['id']) {
    const result = await db
      .update(users)
      .set({ blocked: true })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }
}
