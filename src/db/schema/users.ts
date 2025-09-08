import {
  serial,
  pgTable,
  varchar,
  pgEnum,
  boolean,
  timestamp,
} from 'drizzle-orm/pg-core'
import { ROLE_VALUES } from '../../common/enums/roles'

export const userRoles = pgEnum('roles', ROLE_VALUES)

export const users = pgTable('users', {
  id: serial().primaryKey(),
  username: varchar({ length: 32 }).notNull().unique(),
  email: varchar({ length: 256 }).notNull().unique(),
  passwordHash: varchar({ length: 128 }).notNull(),
  role: userRoles().notNull().default('USER'),
  blocked: boolean().notNull().default(false),
  createdAt: timestamp({ withTimezone: false }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: false }).notNull().defaultNow(),
})
