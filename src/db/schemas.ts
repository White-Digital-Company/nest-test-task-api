import { pgTable, text, varchar, timestamp, boolean, uuid, pgEnum } from 'drizzle-orm/pg-core';
import { InferSelectModel, InferInsertModel } from 'drizzle-orm';

export const userRole = pgEnum('user_role', ['USER', 'ADMIN']);

export const usersTable = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull(),
  password: text('password').notNull(),
  role: userRole('role').notNull().default('USER'),
  isBlocked: boolean('is_blocked').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type User = InferSelectModel<typeof usersTable>;
export type CreatedUser = InferInsertModel<typeof usersTable>;

export const notesTable = pgTable('notes', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull(),
  title: text('title').notNull(),
  content: text('content'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export type Note = InferSelectModel<typeof notesTable>;
export type CreatedNote = InferInsertModel<typeof notesTable>;
