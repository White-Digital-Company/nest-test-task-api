# Installation & Quickstart

This guide shows how to run the project locally and in Docker, run migrations/seed, and where to find important files and symbols.

- Project root: [README.md](README.md)  
- Main entry: [`main`](src/main.ts) — see [src/main.ts](src/main.ts)  
- App module: [`AppModule`](src/app.module.ts) — see [src/app.module.ts](src/app.module.ts)

Prerequisites
- Node.js (recommended 18.x) matching [package.json engines](package.json)  
- npm (comes with Node)  
- Docker & Docker Compose (if using containers)

Environment
- The repository contains an example env: [.env](.env). Edit values if needed (DB, JWT secret). The app reads env via [`ConfigModule`](src/app.module.ts).

Important files
- Docker: [Dockerfile](Dockerfile), [docker-compose.yml](docker-compose.yml), [docker-compose.dev.yml](docker-compose.dev.yml)  
- DB schema: [schema.ts](schema.ts)  
- Drizzle config & migrations: [drizzle.config.ts](drizzle.config.ts)
- DB module: [`DbModule`](src/db/db.module.ts) — see [src/db/db.module.ts](src/db/db.module.ts)  
- Seed script: [src/db/seed.ts](src/db/seed.ts) (script bound to npm script `db:seed`) 
- Start scripts & db commands: [package.json](package.json)

Quick start (Docker, recommended)
1. Ensure Docker is running.
2. Copy or adjust `.env` if needed (the compose files send envs explicitly). See [.env](.env).
3. Start dev stack (API with hot-reload + Postgres):
   - npm: `npm run docker:dev:start` — uses [docker-compose.dev.yml](docker-compose.dev.yml)
   - This will: build images, start Postgres, run API container (api-dev), and expose ports:
     - API: http://localhost:3000
     - Debug: 9229 (if needed)
4. Run migrations & seed (compose includes migrate and seed services):
   - Run `npm run docker:db:generate`
   - Migrations are executed by the `migrate` service which runs `npm run docker:db:migrate` using [drizzle.config.ts](drizzle.config.ts) and migrations in [drizzle/](drizzle/).
   - Seed runs `npm run docker:db:seed` which builds project and executes [src/db/seed.ts](src/db/seed.ts).
5. Open Swagger UI: http://localhost:3000/docs (configured in [src/main.ts](src/main.ts))
6. Opent Studio: run `npm run docker:db:studio` https://local.drizzle.studio/

Quick start (local, without Docker)
1. Install deps: `npm ci`  
2. Ensure Postgres is reachable and env vars in `.env` are correct (or set `DATABASE_URL`). See [.env](.env) and [`drizzle.config.ts`](drizzle.config.ts).  
3. Run migrations locally:
   - Run `npm run docker:db:generate`
   - `npm run db:migrate` (uses `drizzle-kit`, see [package.json scripts](package.json))  
4. Build & seed:
   - `npm run build`
   - `npm run db:seed` (runs compiled [src/db/seed.ts](src/db/seed.ts) from `dist`)  
5. Run app:
   - Dev: `npm run start:dev` (watch hot-reload)
   - Prod (after build): `npm run start:prod`  
   - Start directly: `npm run start`

Notes on authentication & default users
- JWT is used. Secret & TTL configured in [.env](.env) and used by [`JwtStrategy`](src/auth/jwt.strategy.ts) and [`AuthModule`](src/auth/auth.module.ts).
- Seed creates initial users — see [src/db/seed.ts](src/db/seed.ts). Default seeded admin: `admin@example.com` / `Admin1234`. Use `/auth/login` to obtain token (see [`AuthService`](src/auth/auth.service.ts)).

Migrations & Drizzle
- Migrations generated/managed by `drizzle-kit` using [drizzle.config.ts](drizzle.config.ts).
- Key commands:
  - Generate: `npm run db:generate`
  - Migrate: `npm run db:migrate`
  - Push: `npm run db:push`
  - Studio: `npm run db:studio`
  - See [package.json](package.json) scripts.
