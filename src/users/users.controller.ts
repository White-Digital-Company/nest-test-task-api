import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { CreateUserSchema } from './dto/create-user.schema';
import { UpdateUserSchema } from './dto/update-user.schema';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Roles('ADMIN')
  @Post()
  create(@Body(new ZodValidationPipe(CreateUserSchema)) dto: { email: string; password: string; role?: 'USER' | 'ADMIN' }) {
    return this.users.create(dto);
  }

  @Roles('ADMIN')
  @Get()
  findAll(@Query('email') email?: string, @Query('isBlocked') isBlocked?: string) {
    const parsedBlocked = typeof isBlocked === 'string' ? isBlocked === 'true' : undefined;
    return this.users.findAll({ email, isBlocked: parsedBlocked, requester: { role: 'ADMIN' } });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.users.findOne(id);
  }

  @Patch(':id')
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
  block(@Param('id') id: string, @Body() dto: { blocked: boolean }, @Req() req: any) {
    const requester = { id: req.user?.userId, role: req.user?.role } as { id: string; role: 'USER' | 'ADMIN' };
    return this.users.block(id, dto.blocked, requester);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: any) {
    const requester = { id: req.user?.userId, role: req.user?.role } as { id: string; role: 'USER' | 'ADMIN' };
    return this.users.remove(id, requester);
  }
}


