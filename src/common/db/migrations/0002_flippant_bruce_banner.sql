CREATE TYPE "public"."roles" AS ENUM('ADMIN', 'USER');--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "role" DROP NOT NULL;