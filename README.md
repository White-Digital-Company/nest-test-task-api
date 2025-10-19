## White Digital Test Task API

A simple NestJS REST API with JWT auth, users and notes modules, PostgreSQL via Drizzle ORM, Swagger docs, and request validation powered by Zod.

## Stack

- NestJS 10 (controllers, guards, filters, modules)
- PostgreSQL + Drizzle ORM (schema, migrations, studio)
- JWT (bcrypt for password hashing)
- Swagger (custom OpenAPI decorators per endpoint)
- Zod + custom Validation Pipe for runtime validation

## Setup

1. Install dependencies
2. Ensure `DATABASE_URL` is set
3. Start the API

### Scripts

- `yarn start:dev` — run in watch mode
- `yarn start` — run once
- `yarn build` — build to `dist/`
- `yarn studio` — open Drizzle Studio (DB viewer)

## API Docs

Swagger UI is available at `/api` once the server is running.

Custom OpenAPI decorators live under `src/common/decorators/openapi/` and are used in the controllers instead of inline Swagger annotations for consistency and reuse.

## Validation

Request bodies are validated with Zod using a custom `ZodValidationPipe`:

Schemas are in `src/common/assets/validation/` and applied with `@UsePipes(new ZodValidationPipe(schema))`.

## Auth

JWT-based auth. Add `Authorization: Bearer <token>` header to protected endpoints. Passwords are hashed with bcryptjs.

## Roles & Permissions

- Roles: `user`, `admin`
- Guards ensure access control:
  - Users: self or admin for updates/deletes
  - Notes: owner or admin for updates/deletes

## User/Admin capabilities

- User:
  - Sign up, log in
  - Create, view, update, delete own notes
  - View own data; update/delete own account (if not blocked)

- Admin:
  - Everything a user can do
  - View all users, block users
  - View and manage any note

## Decision notes

- Moved business logic from controllers into services to keep controllers thin.
- Introduced custom Swagger decorators to remove duplication and centralize OpenAPI docs.
- Used Zod for body validation with custom pipe, keeping DTOs for Swagger types and Zod for validation.
- Used Drizzle ORM for type-safe schema and simple migrations; included Drizzle Studio for convenient DB inspection.
