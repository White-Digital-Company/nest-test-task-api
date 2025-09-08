import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common'
import { HttpAdapterHost } from '@nestjs/core'
import { DatabaseError } from 'pg'
import { PostgresErrorCode } from '../enums/postgres-errors'

@Catch(DatabaseError)
export class PgExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PgExceptionFilter.name)
  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: DatabaseError, host: ArgumentsHost) {
    const { httpAdapter } = this.adapterHost
    const ctx = host.switchToHttp()

    const meta = {
      code: exception.code,
      detail: (exception as any).detail,
      schema: (exception as any).schema,
      table: (exception as any).table,
      column: (exception as any).column,
      constraint: (exception as any).constraint,
      routine: (exception as any).routine,
    }
    this.logger.error(
      `[${exception.code}] ${exception.message}\n${JSON.stringify(meta)}`,
    )

    let status = HttpStatus.INTERNAL_SERVER_ERROR
    let error = 'Database error'
    let message = (exception as any).detail ?? exception.message

    switch (exception.code) {
      case PostgresErrorCode.ForeignKeyViolation:
        status = HttpStatus.BAD_REQUEST
        error = 'Foreign key violation'
        break
      case PostgresErrorCode.UniqueViolation:
        status = HttpStatus.CONFLICT
        error = 'Unique constraint violation'
        break
      case PostgresErrorCode.NotNullViolation:
        status = HttpStatus.BAD_REQUEST
        error = 'Null constraint violation'
        break
      case PostgresErrorCode.CheckViolation:
        status = HttpStatus.BAD_REQUEST
        error = 'Check constraint violation'
        break
      default:
        break
    }

    const body = { statusCode: status, error, message, code: exception.code }
    httpAdapter.reply(ctx.getResponse(), body, status)
  }
}
