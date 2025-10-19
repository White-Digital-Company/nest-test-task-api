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
  UnauthorizedException,
  Query,
  ParseBoolPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { eq, and } from 'drizzle-orm';
import { db } from 'src/common/db';
import { InsertUser, SelectUser, users } from 'src/common/db/schema';
import { GetUserDto as GetUser } from './dto/GetUser.dto';
import { SignUpUserDto as SignUpUser } from './dto/SignUpUser.dto';
import { UpdateUserDto as UpdateUser } from './dto/UpdateUser.dto';
import { TokenDto as Token } from './dto/Token.dto';
import { LogInUserDto as LogInUser } from './dto/LogInUser.dto';
import { AuthService } from '../auth/auth.service';
import { SelfOrAdminGuard } from '@/common/guards/selfOrAdmin.guard';
import { AuthGuard } from '@/common/guards/auth.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { Role } from '@/common/types/role.types';
import { RolesGuard } from '@/common/guards/roles.guard';
import { NotBlockedGuard } from '@/common/guards/notBlocked.guard';
//! TEST ALL OF IT
@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private authService: AuthService) {}

  @Get()
  @ApiOperation({ summary: 'Get all users' })
  @ApiQuery({
    name: 'name',
    required: false,
    description: 'Filter by user name',
  })
  @ApiQuery({
    name: 'blocked',
    required: false,
    type: Boolean,
    description: 'Filter by blocked status',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns all users',
    type: [GetUser],
  })
  async getAllUsers(
    @Query('name') name?: string,
    @Query('blocked', new ParseBoolPipe({ optional: true })) blocked?: boolean,
  ) {
    let whereClause = null;

    if (name && blocked !== undefined) {
      whereClause = and(eq(users.name, name), eq(users.blocked, blocked));
    } else if (name) {
      whereClause = eq(users.name, name);
    } else if (blocked !== undefined) {
      whereClause = eq(users.blocked, blocked);
    }

    return await db.query.users.findMany({ where: whereClause });
  }

  @Post('signup')
  @ApiOperation({ summary: 'Create a new user' })
  @ApiBody({ type: SignUpUser })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid user data',
  })
  async signUpUser(@Body() user: InsertUser) {
    const hashedPassword = await this.authService.hashPassword(user.password);
    const [newUser] = await db
      .insert(users)
      .values({ ...user, password: hashedPassword })
      .returning();
    const token = this.authService.createToken(newUser);
    return token;
  }

  @Post('login')
  @ApiOperation({ summary: 'Log in a user and get JWT token' })
  @ApiBody({
    type: LogInUser,
    description: 'User credentials (email and password)',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns JWT token if user is not blocked',
    type: Token,
  })
  @ApiResponse({
    status: 401,
    description: 'User is blocked or credentials are invalid',
  })
  @UseGuards(AuthGuard, NotBlockedGuard)
  async logIn(@Body() credentials: LogInUser): Promise<Token> {
    const user = await db.query.users.findFirst({
      where: eq(users.email, credentials.email),
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.authService.comparePassword(
      credentials.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.authService.createToken(user);
    return { token };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing user' })
  @ApiParam({
    name: 'id',
    type: 'number',
    description: 'ID of the user to update',
  })
  @ApiBody({ type: UpdateUser })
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
