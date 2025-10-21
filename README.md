# NestJS Test Task for White Digital

## Goal
The task is to build a small backend application with NestJS.
It should include authentication, role-based access control, and two simple modules: USERs and notes.

### Authentication

- Implement registration and login.
  endpoints: /auth/register and /auth/login
- Use JWT for authentication.
  JWT used for authentication. JWT secret stored in .env file
- Support at least two roles: `USER` and `ADMIN`.
  USER by default or ADMIN

### Users
- Basic CRUD operations for USERs with access for ADMIN.
- Regular USERs can update only their own profile.
- Admins can manage all USERs, including blocking them.
- Blocked USERs cannot log in.
- Users list can be filtered by name or blocked status.

### Notes

- CRUD for notes.
- Each note belongs to a user.
- Regular USERs can see and manage only their own notes.
- ADMIN can see and manage all notes.
- The endpoint for fetching notes should support pagination (`page`, `limit`).

### General

- PostgreSQL as a database.
- Use Drizzle ORM.
- Zod for schema validation.
- Document the API using the OpenAPI spec. (swagger /api)
- Use environment variables for secret key, port and url for pg database.
- Error handling and logging.
