import 'reflect-metadata'; // pulls in metadata required for decorators (used by NestJS DI)
import { NestFactory } from '@nestjs/core'; // factory to create Nest application
import { AppModule } from './app.module'; // top-level application module
import { Logger } from 'nestjs-pino'; // pino logger integration for Nest
import { HttpExceptionFilter } from './common/errors/http-exception.filter'; // global HTTP exception filter
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'; // Swagger/OpenAPI integration
import { ZodValidationPipe, cleanupOpenApiDoc } from 'nestjs-zod';

/**
 * Bootstrap the NestJS application.
 * Sets up global filters, validation and Swagger UI.
 * @returns {Promise<void>} Resolves when application is listening
 * @throws {Error} If application fails to start
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));

  app.useGlobalFilters(new HttpExceptionFilter());

  app.useGlobalPipes(new ZodValidationPipe());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Test API')
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        in: 'header',
        name: 'Authorization',
        description: 'Paste: Bearer <JWT>',
      },
      'bearer',
    )
    .build();

  const doc = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, cleanupOpenApiDoc(doc, { version: '3.1' }));

  await app.listen(process.env.PORT || 3000);
}
bootstrap();
