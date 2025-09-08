import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { ENV } from './config/env';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db, pgPool } from './db';

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  await migrate(db, { migrationsFolder: 'drizzle' });

  app.enableCors({
    origin: ENV.corsOrigins,
    credentials: true,
  });

  app.enableShutdownHooks();

  const origClose = app.close.bind(app);
  app.close = async () => {
    try { await pgPool.end(); } finally { await origClose(); }
  };
  

  await app.listen(ENV.PORT);
}
bootstrap()
