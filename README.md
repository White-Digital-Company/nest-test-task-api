# NestJS Test Task for White Digital

## Goal

The task is to build a small backend application with NestJS.
It should include authentication, role-based access control, and two simple modules: users and notes.

## Requirements

### Authentication

- [x] Implement registration and login.
- [x] Use JWT for authentication.
- [x] Support at least two roles: `USER` and `ADMIN`.

### Users

- [x] Basic CRUD for users.
- [x] A regular user can only update their own profile.
- [x] An admin has full access to all users, including the ability to block them.
- [x] Blocked users should not be able to log in.
- [x] The endpoint for fetching users should support filtering by name and by blocked status

### Notes

- [x] CRUD for notes.
- [x] Each note belongs to a user.
- [x] Regular users can only manage their own notes.
- [x] Admins can manage all notes.
- [x] The endpoint for fetching notes should support pagination (`page`, `limit`).

### General

- [x] Use PostgreSQL as a database.
- [x] Use Drizzle ORM for database interaction and migrations.
- [x] Use Zod for schema validation.
- [x] Document the API using the OpenAPI spec.
- [x] Use environment variables for secret keys.
- [ ] Implement robust error handling and logging.

## Result

- [ ] Create a PR to the main branch of your forked repository and include a detailed description of the changes made.
