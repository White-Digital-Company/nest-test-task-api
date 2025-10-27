import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  /**
   * Global exception handler that logs details and returns a consistent JSON error response.
   * @param {unknown} exception - Caught exception
   * @param {ArgumentsHost} host - Execution context host
   * @returns {void}
   */
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request & { id?: string }>();
    const res = ctx.getResponse();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';

    const err = exception as any;
    this.logger.error(
      {
        reqId: (req as any)?.id,
        method: (req as any)?.method,
        url: (req as any)?.url,
        status,
        error: err?.message ?? String(exception),
        stack: err?.stack,
      },
      err?.stack,
    );

    (res as any).status(status).json({
      statusCode: status,
      path: (req as any)?.url,
      method: (req as any)?.method,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
