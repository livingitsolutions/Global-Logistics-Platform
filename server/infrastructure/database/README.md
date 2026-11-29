# Database infrastructure boundary

**Status (Sprint 0.1): not implemented. No database client, schema or migration exists.**

This directory will contain the PostgreSQL access layer (Drizzle ORM on Netlify
Database) once a schema has been reviewed and approved. It is intentionally
empty of code so that no part of the application can appear to persist data.

Rules for the future implementation are defined in
[`docs/database/DATABASE_STRATEGY.md`](../../../docs/database/DATABASE_STRATEGY.md), including:

- Only `server/` code may import the database client — never `src/`.
- Every tenant-owned query is scoped by `organization_id` via a repository
  that requires a `TenantContext` (see `server/domain/tenancy.ts`).
- Migrations live in `netlify/database/migrations/` and are applied by the
  platform on deploy, so **merging a migration to `main` applies it to
  production**. Migrations require explicit architect review.
