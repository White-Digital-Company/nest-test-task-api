import { HttpAdapterHost, NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { ENV } from './config/env'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { db, pgPool } from './db'
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'
import { ZodValidationPipe, cleanupOpenApiDoc } from 'nestjs-zod'
import { PgExceptionFilter } from './common/filters/pg-exception.filter'
import { LoggingInterceptor } from './common/interceptors/logging.interceptor'
import 'reflect-metadata'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  await migrate(db, { migrationsFolder: 'drizzle' })

  app.enableCors({
    origin: ENV.corsOrigins,
    credentials: true,
  })

  app.enableShutdownHooks()

  const origClose = app.close.bind(app)
  app.close = async () => {
    try {
      await pgPool.end()
    } finally {
      await origClose()
    }
  }

  app.useGlobalPipes(new ZodValidationPipe())
  const adapterHost = app.get(HttpAdapterHost)
  app.useGlobalFilters(new PgExceptionFilter(adapterHost))
  app.useGlobalInterceptors(new LoggingInterceptor())

  const config = new DocumentBuilder()
    .setTitle('NestJS API')
    .setDescription('NestJS Test Task API')
    .setVersion('1.0.0')
    .addBearerAuth({ type: 'http', bearerFormat: 'JWT' }, 'access_token')
    .build()

  const rawDoc = SwaggerModule.createDocument(app, config)
  const doc = cleanupOpenApiDoc(rawDoc)
  SwaggerModule.setup('docs', app, doc, {
    jsonDocumentUrl: 'api-json',
    swaggerOptions: { persistAuthorization: true },
  })

  await app.listen(ENV.PORT)
}
bootstrap()
