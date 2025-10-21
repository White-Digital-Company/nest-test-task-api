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
  Query,
  ParseBoolPipe,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SelectUser } from 'src/common/db/schema';
import { GetUserDto as GetUser } from './dto/get-user.dto';
import { TokenDto as Token } from './dto/token.dto';
import { LogInUserDto as LogInUser } from './dto/log-in-user.dto';
import { SignUpUserDto as SignUpUser } from './dto/sign-up-user.dto';
import { UpdateUserDto as UpdateUser } from './dto/update-user.dto';
import { BlockUserResponseDto as BlockUserResponse } from './dto/block-user-response.dto';
import { UsersService } from './users.service';
import { SelfOrAdminGuard } from '@/common/guards/self-or-admin.guard';
import { AuthGuard } from '@/common/guards/auth.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { Role } from '@/common/types/role.types';
import { RolesGuard } from '@/common/guards/roles.guard';
import {
  ApiGetAllUsers,
  ApiBlockUser,
  ApiDeleteUser,
  ApiLogIn,
  ApiSignUp,
  ApiUpdateUser,
} from '@/common/decorators/openapi/user';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @ApiGetAllUsers()
  async getAllUsers(
    @Query('name') name?: string,
    @Query('blocked', new ParseBoolPipe({ optional: true })) blocked?: boolean,
  ): Promise<GetUser[]> {
    return this.usersService.getAllUsers(name, blocked);
  }

  @Post('signup')
  @ApiSignUp()
  async signUp(@Body() user: SignUpUser): Promise<Token> {
    return this.usersService.signUp(user);
  }

  @Post('login')
  @ApiLogIn()
  async logIn(@Body() credentials: LogInUser): Promise<Token> {
    return this.usersService.logIn(credentials);
  }

  @Patch(':id')
  @ApiUpdateUser()
  @UseGuards(AuthGuard, SelfOrAdminGuard)
  async updateUser(
    @Param('id', ParseIntPipe) id: SelectUser['id'],
    @Body() newUser: UpdateUser,
  ): Promise<SelectUser> {
    return this.usersService.updateUser(id, newUser);
  }

  @Delete(':id')
  @ApiDeleteUser()
  @UseGuards(AuthGuard, SelfOrAdminGuard)
  async deleteUser(
    @Param('id', ParseIntPipe) id: SelectUser['id'],
  ): Promise<SelectUser> {
    return this.usersService.deleteUser(id);
  }

  @Patch(':id/block')
  @ApiBlockUser()
  @Roles(Role.ADMIN)
  @UseGuards(AuthGuard, RolesGuard)
  async blockUser(
    @Param('id', ParseIntPipe) id: SelectUser['id'],
  ): Promise<BlockUserResponse> {
    return this.usersService.blockUser(id);
  }
}
