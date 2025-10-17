import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import * as jwt from 'jsonwebtoken';

@Catch(jwt.JsonWebTokenError, jwt.TokenExpiredError)
export class JwtExceptionFilter implements ExceptionFilter {
  catch(
    exception: jwt.JsonWebTokenError | jwt.TokenExpiredError,
    host: ArgumentsHost,
  ) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.UNAUTHORIZED;
    let message = 'Authentication failed';
    let error = 'Unauthorized';

    if (exception instanceof jwt.TokenExpiredError) {
      message = 'Token has expired';
      error = 'TokenExpired';
    } else if (exception instanceof jwt.JsonWebTokenError) {
      message = 'Invalid token';
      error = 'InvalidToken';
    }

    response.status(status).json({
      statusCode: status,
      message,
      error,
    });
  }
}
