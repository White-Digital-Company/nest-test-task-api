import {
  integer,
  pgTable,
  varchar,
  timestamp,
  serial,
} from 'drizzle-orm/pg-core'
import { users } from './users'

export const notes = pgTable('notes', {
  id: serial().primaryKey(),
  authorId: integer('author_id').references(() => users.id),
  name: varchar({ length: 128 }).notNull(),
  description: varchar({ length: 2048 }),
  createdAt: timestamp({ withTimezone: false }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: false }).notNull().defaultNow(),
  deletedAt: timestamp({ withTimezone: false }),
})
