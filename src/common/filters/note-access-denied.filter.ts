import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  ForbiddenException,
} from '@nestjs/common';
import { Response } from 'express';

@Catch(ForbiddenException)
export class NoteAccessDeniedFilter implements ExceptionFilter {
  catch(exception: ForbiddenException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.FORBIDDEN;
    let message = 'You do not have permission to access this note';
    let error = 'Forbidden';

    response.status(status).json({
      statusCode: status,
      message,
      error,
    });
  }
}
