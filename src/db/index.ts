import { Pool } from 'pg';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from './schema';
import { ENV } from '../config/env';

const pool = new Pool({ connectionString: ENV.DATABASE_URL });

export type Db = NodePgDatabase<typeof schema>;
export const db: Db = drizzle({ client: pool, schema });

export const pgPool = pool;