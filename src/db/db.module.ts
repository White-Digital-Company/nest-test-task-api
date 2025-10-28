import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

/**
 * Global database module providing PostgreSQL connection pool and Drizzle ORM client.
 * Makes database connection available throughout the application.
 */
@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: 'PG_POOL',
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => {
        const pool = new Pool({
          host: cfg.get<string>('DB_HOST'),
          port: cfg.get<number>('DB_PORT'),
          user: cfg.get<string>('DB_USER'),
          password: cfg.get<string>('DB_PASSWORD'),
          database: cfg.get<string>('DB_NAME'),
        });
        return pool;
      },
    },
    {
      provide: 'DRIZZLE',
      inject: ['PG_POOL'],
      useFactory: (pool: Pool) => {
        return drizzle(pool);
      },
    },
  ],
  exports: ['DRIZZLE', 'PG_POOL'],
})
export class DbModule {}
