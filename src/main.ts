import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { globalZodValidationPipe } from './common/zod.validation.pipe'

const bootstrap = async () => {
  const app = await NestFactory.create(AppModule)
  app.useGlobalPipes(new globalZodValidationPipe())
  const config = new DocumentBuilder()
    .setTitle('Губаренко Іван - Тестове завдання')
    .setVersion('1.1')
    .addBearerAuth()
    .build()
  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('api', app, document)

  await app.listen(process.env.PORT || 3000)
}

bootstrap()
