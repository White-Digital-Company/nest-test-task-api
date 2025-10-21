import { UpdateUserDto } from '@/modules/users/dto/update-user.dto';
import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';

export function ApiUpdateUser() {
  return applyDecorators(
    ApiOperation({ summary: 'Update an existing user' }),
    ApiParam({
      name: 'id',
      type: 'number',
      description: 'ID of the user to update',
    }),
    ApiBody({ type: UpdateUserDto }),
    ApiBearerAuth(),
    ApiResponse({
      status: 200,
      description: 'User updated successfully',
    }),
    ApiResponse({
      status: 400,
      description: 'Bad request - Invalid user data',
    }),
  );
}
