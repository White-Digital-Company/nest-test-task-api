import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';

export const DATABASE = Symbol('DATABASE');
export type DrizzleDatabase = ReturnType<typeof drizzle<typeof schema>>;