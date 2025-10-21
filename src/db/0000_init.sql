CREATE TYPE "role" AS ENUM ('USER', 'ADMIN');
CREATE TABLE IF NOT EXISTS "users" (
  "id" serial PRIMARY KEY,
  "email" varchar(255) NOT NULL UNIQUE,
  "password" varchar(255) NOT NULL,
  "name" varchar(255) NOT NULL,
  "role" role NOT NULL DEFAULT 'USER',
  "is_blocked" boolean NOT NULL DEFAULT false,
  "created_at" timestamp NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "notes" (
  "id" serial PRIMARY KEY,
  "user_id" serial NOT NULL REFERENCES "users" ("id"),
  "title" varchar(255) NOT NULL,
  "content" text NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT NOW()
);