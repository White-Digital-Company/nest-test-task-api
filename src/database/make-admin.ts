import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';

import { Pool } from 'pg';
import * as dotenv from 'dotenv';

import { users } from './schema';

dotenv.config();

async function makeAdmin(email: string) {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });
  
  const db = drizzle(pool);
  
  await db.update(users)
    .set({ role: 'ADMIN' })
    .where(eq(users.email, email));
    
  await pool.end();
}

makeAdmin('admin@example.com')
  .then(() => console.log('Admin role assigned successfully'))
  .catch(console.error);