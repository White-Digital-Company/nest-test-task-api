import 'dotenv/config';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import bcrypt from 'bcrypt';
import { eq, inArray } from 'drizzle-orm';
import { users, notes } from '../../schema';
import { sql } from 'drizzle-orm';

function createPoolFromEnv(): Pool {
  const url = process.env.DATABASE_URL;
  if (url) {
    return new Pool({ connectionString: url, ssl: false });
  }

  return new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || 'nest',
    password: process.env.DB_PASSWORD || 'nest',
    database: process.env.DB_NAME || 'nest_db',
    ssl: false,
  });
}

const seedUsers = [
  { email: 'admin@example.com', name: 'Admin', role: 'ADMIN' as const, password: 'Admin1234' },
  { email: 'user1@example.com', name: 'User One', role: 'USER'  as const, password: 'User1234' },
  { email: 'user2@example.com', name: 'User Two', role: 'USER'  as const, password: 'User1234' },
];

const seedNotes = [
  { email: 'admin@example.com', title: 'Admin note 1', body: 'System overview and responsibilities.' },
  { email: 'admin@example.com', title: 'Admin note 2', body: 'RBAC rules spec.' },
  { email: 'user1@example.com', title: 'Groceries',     body: 'Buy milk, eggs, bread.' },
  { email: 'user1@example.com', title: 'Ideas',         body: 'Try Nest + Drizzle for next project.' },
  { email: 'user2@example.com', title: 'Workout plan',  body: '3x/week full-body routine.' },
];

async function main() {
  const pool = createPoolFromEnv();
  const db = drizzle(pool);

  try {
    const preparedUsers = [];
    for (const u of seedUsers) {
      const passwordHash = await bcrypt.hash(u.password, 10);
      preparedUsers.push({
        email: u.email,
        name: u.name,
        role: u.role,
        passwordHash,
        blocked: false,
      });
    }

    await db.insert(users)
      .values(preparedUsers)
      .onConflictDoNothing({ target: users.email });

    const emails = seedUsers.map(u => u.email);
    const rows = await db.select().from(users).where(inArray(users.email, emails));
    const emailToId = new Map<string, number>();
    for (const r of rows) {
      emailToId.set(r.email, r.id);
    }

    const userIds = rows.map(r => r.id);
    if (userIds.length > 0) {
      await db.delete(notes).where(inArray(notes.userId, userIds));
    }

    const preparedNotes = [];
    for (const n of seedNotes) {
      const userId = emailToId.get(n.email);
      if (!userId) continue;
      preparedNotes.push({
        userId,
        title: n.title,
        body: n.body,
      });
    }

    if (preparedNotes.length > 0) {
      await db.insert(notes).values(preparedNotes);
    }

    const [{ count: usersCount }] = await db
    .select({ count: sql<number>`COUNT(*)::int` })
    .from(users);

    const [{ count: notesCount }] = await db
    .select({ count: sql<number>`COUNT(*)::int` })
    .from(notes);

    console.log(`Seed done. Users: ${usersCount}, Notes: ${notesCount}`);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
