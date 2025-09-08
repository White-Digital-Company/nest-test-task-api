import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common'
import { Request } from 'express'
import { UsersService } from './users.service'
import { CreateUserDto } from './dto/create-user.dto'
import { UpdateUserDto } from './dto/update-user.dto'
import { UsersListQueryDto } from './dto/users-list-query.dto'
import { UserIdParamDto } from './dto/user-id-param.dto'
import { ApiBearerAuth } from '@nestjs/swagger'

@Controller('users')
@ApiBearerAuth('access_token')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async create(@Body() dto: CreateUserDto, @Req() req: Request) {
    const meId: number | undefined = (req as any).user?.sub
    if (!meId) throw new ForbiddenException()
    const me = await this.usersService.findOne(meId)
    if (me.role !== 'ADMIN') throw new ForbiddenException()
    return this.usersService.create(dto)
  }

  @Get()
  async findAll(@Query() query: UsersListQueryDto, @Req() req?: Request) {
    const meId: number | undefined = (req as any).user?.sub
    if (!meId) throw new ForbiddenException()
    const me = await this.usersService.findOne(meId)
    if (me.role !== 'ADMIN') throw new ForbiddenException()
    return this.usersService.findAll(query)
  }

  @Get(':id')
  async findOne(@Param() { id }: UserIdParamDto, @Req() req: Request) {
    const meId: number | undefined = (req as any).user?.sub
    if (!meId) throw new ForbiddenException()
    const me = await this.usersService.findOne(meId)
    if (me.role !== 'ADMIN' && me.id !== id) throw new ForbiddenException()
    return this.usersService.findOne(id)
  }

  @Patch(':id')
  async update(
    @Param() { id }: UserIdParamDto,
    @Body() dto: UpdateUserDto,
    @Req() req: Request,
  ) {
    const meId: number | undefined = (req as any).user?.sub
    if (!meId) throw new ForbiddenException()
    const me = await this.usersService.findOne(meId)
    if (me.role !== 'ADMIN' && me.id !== id) throw new ForbiddenException()
    if ((dto as any).blocked !== undefined && me.role !== 'ADMIN')
      throw new ForbiddenException()
    if ((dto as any).role !== undefined && me.role !== 'ADMIN')
      throw new ForbiddenException()
    return this.usersService.update(id, dto)
  }

  @Delete(':id')
  async remove(@Param() { id }: UserIdParamDto, @Req() req: Request) {
    const meId: number | undefined = (req as any).user?.sub
    if (!meId) throw new ForbiddenException()
    const me = await this.usersService.findOne(meId)
    if (me.role !== 'ADMIN') throw new ForbiddenException()
    return this.usersService.remove(id)
  }
}
