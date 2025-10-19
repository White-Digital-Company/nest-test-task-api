import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';

export function ApiDeleteUser() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete an existing user' }),
    ApiParam({
      name: 'id',
      type: 'number',
      description: 'ID of the user to delete',
    }),
    ApiBearerAuth(),
    ApiResponse({
      status: 200,
      description: 'User deleted successfully',
    }),
    ApiResponse({
      status: 404,
      description: 'User not found',
    }),
  );
}
