import { GetUserDto } from '@/modules/users/dto/get-user.dto';
import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';

export function ApiGetAllUsers() {
  return applyDecorators(
    ApiOperation({ summary: 'Get all users' }),
    ApiQuery({
      name: 'name',
      required: false,
      description: 'Filter by user name',
    }),
    ApiQuery({
      name: 'blocked',
      required: false,
      type: Boolean,
      description: 'Filter by blocked status',
    }),
    ApiResponse({
      status: 200,
      description: 'Returns all users',
      type: [GetUserDto],
    }),
  );
}
