import * as schema from './schema';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as postgres from 'postgres';
import { config } from 'dotenv';
config();

const client = postgres(process.env.DATABASE_URL!);
export const db = drizzle({ client, schema });
