import {
  Controller,
  Body,
  Param,
  Query,
  Post,
  Get,
  Patch,
  Delete,
  UseGuards,
  ForbiddenException
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiBearerAuth, 
  ApiOperation, 
  ApiOkResponse, 
  ApiCreatedResponse, 
  ApiBadRequestResponse, 
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { User } from '../common/decorators/user.decorator';
import { Admin } from '../common/decorators/admin.decorator';
import { IUserRequestPayload } from '../common/types/user.types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateProfileDto, AdminCreateUserDto, AdminUpdateUserDto, UsersQueryDto } from './dto';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiOkResponse({ description: 'Returns user profile' })
  getProfile(@User('id') userId: number) {
    return this.usersService.getProfile(userId);
  }

  @Patch('profile')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiOkResponse({ description: 'Profile updated successfully' })
  @ApiBadRequestResponse({ description: 'Bad Request' })
  updateProfile(@User('id') userId: number, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(userId, dto);
  }

  @Delete('profile')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete current user profile' })
  @ApiOkResponse({ description: 'Profile deleted successfully' })
  deleteProfile(@User('id') userId: number) {
    return this.usersService.deleteProfile(userId);
  }

  @Post()
  @Admin()
  @ApiOperation({ summary: '[ADMIN] Create new user' })
  @ApiCreatedResponse({ description: 'User created successfully' })
  @ApiBadRequestResponse({ description: 'Bad Request' })
  createUser(@Body() dto: AdminCreateUserDto) {
    return this.usersService.createUser(dto);
  }

  @Get()
  @Admin()
  @ApiOperation({ summary: '[ADMIN] Get all users with filtering' })
  @ApiOkResponse({ description: 'Returns paginated users' })
  findAll(@Query() query: UsersQueryDto) {
    return this.usersService.findAll(query);
  }

  @Patch(':id')
  @Admin()
  @ApiOperation({ summary: '[ADMIN] Update user by ID' })
  @ApiOkResponse({ description: 'User updated successfully' })
  @ApiBadRequestResponse({ description: 'Bad Request' })
  @ApiNotFoundResponse({ description: 'User not found' })
  updateUser(
    @User() user: IUserRequestPayload,
    @Param('id') id: string, 
    @Body() dto: AdminUpdateUserDto
  ) {
    if (+id === user.id && dto.role && dto.role !== user.role) {
      throw new ForbiddenException('You cannot change your own role');
    }
    
    return this.usersService.updateUser(+id, dto);
  }

  @Delete(':id')
  @Admin()
  @ApiOperation({ summary: '[ADMIN] Delete user by ID' })
  @ApiOkResponse({ description: 'User deleted successfully' })
  @ApiNotFoundResponse({ description: 'User not found' })
  deleteUser(@Param('id') id: string) {
    return this.usersService.deleteUser(+id);
  }
}