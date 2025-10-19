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
  UsePipes,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InsertUser, SelectUser } from 'src/common/db/schema';
import { GetUserDto as GetUser } from './dto/GetUser.dto';
import { TokenDto as Token } from './dto/Token.dto';
import { LogInUserDto as LogInUser } from './dto/LogInUser.dto';
import { BlockUserResponseDto as BlockUserResponse } from './dto/BlockUserResponse.dto';
import { UsersService } from './users.service';
import { SelfOrAdminGuard } from '@/common/guards/selfOrAdmin.guard';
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
import { ZodValidationPipe } from '@/common/pipes/ZodValidation.pipe';
import { signUpSchema } from '@/common/assets/validation/user/signUpSchema';
import { loginSchema } from '@/common/assets/validation/user/loginSchema';
import { UpdateUserSchema } from '@/common/assets/validation/user/updateUserSchema';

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
  @UsePipes(new ZodValidationPipe(signUpSchema))
  async signUp(@Body() user: InsertUser): Promise<Token> {
    return this.usersService.signUp(user);
  }

  @Post('login')
  @ApiLogIn()
  @UsePipes(new ZodValidationPipe(loginSchema))
  async logIn(@Body() credentials: LogInUser): Promise<Token> {
    return this.usersService.logIn(credentials);
  }

  @Patch(':id')
  @ApiUpdateUser()
  @UseGuards(AuthGuard, SelfOrAdminGuard)
  async updateUser(
    @Param('id', ParseIntPipe) id: SelectUser['id'],
    @Body() newUser: UpdateUserSchema,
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
