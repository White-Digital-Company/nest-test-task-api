import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { JwtExceptionFilter } from './common/filters/jwt-exception.filter';
import { patchNestJsSwagger } from 'nestjs-zod';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new JwtExceptionFilter());

  const document = new DocumentBuilder()
    .setTitle('White Digital Test')
    .setDescription('API description for White Digital test task')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, document);
  patchNestJsSwagger();
  SwaggerModule.setup('api', app, documentFactory);

  await app.listen(3000);
}
bootstrap();
