import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common'
import { Observable, tap } from 'rxjs'

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name)

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req: any = context.switchToHttp().getRequest()
    const { method, originalUrl } = req
    const started = Date.now()

    return next.handle().pipe(
      tap({
        next: () => {
          const ms = Date.now() - started
          const res: any = context.switchToHttp().getResponse()
          this.logger.log(`${method} ${originalUrl} ${res.statusCode} +${ms}ms`)
        },
        error: err => {
          const ms = Date.now() - started
          const res: any = context.switchToHttp().getResponse()
          this.logger.error(
            `${method} ${originalUrl} ${res?.statusCode ?? '-'} +${ms}ms :: ${err?.message}`,
          )
        },
      }),
    )
  }
}
