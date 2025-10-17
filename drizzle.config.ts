import { defineConfig } from 'drizzle-kit';
import { config } from 'dotenv';
config({ path: '.env', override: true });

export default defineConfig({
  schema: './src/common/db/schema.ts',
  out: './src/common/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
