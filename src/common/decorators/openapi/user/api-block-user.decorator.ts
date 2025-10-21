import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';

export function ApiBlockUser() {
  return applyDecorators(
    ApiOperation({ summary: 'Block an existing user' }),
    ApiParam({
      name: 'id',
      type: 'number',
      description: 'ID of the user to block',
    }),
    ApiBearerAuth(),
    ApiResponse({
      status: 200,
      description: 'User blocked successfully',
    }),
    ApiResponse({
      status: 404,
      description: 'User not found',
    }),
  );
}
