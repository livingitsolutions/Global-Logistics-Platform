# Database Strategy

> **Sprint 0.1 status: no database is connected, no schema exists, no migrations exist, and no database client is
> installed.** Everything below is direction for review.

## PostgreSQL direction

- PostgreSQL is the system of record for all structured business data.
- Netlify Database (managed Postgres) is the intended initial provider. Netlify provisions it on first connection and
  provides isolated database branches for deploy previews.
- Use standard PostgreSQL features only (no provider-specific extensions) so the database can move to any managed
  Postgres (e.g. RDS, Cloud SQL, Neon, Supabase) via dump/restore.

## Drizzle direction

- Drizzle ORM for typed schema and queries; schema in `db/schema.ts`; migrations generated with
  `drizzle-kit generate --name <imperative_snake_case>` into `netlify/database/migrations/`.
- Verified constraint: the Netlify Database adapter (`drizzle-orm/netlify-db`) exists only on the `@beta` dist-tag of
  `drizzle-orm` and `drizzle-kit`. This needs explicit approval before adoption.
- Only `server/` code may import the database client. ESLint and a security test prevent `src/` from importing server
  code.

## Tenant data ownership

| Ownership | Examples | Rule |
|-----------|----------|------|
| Global | `users` (identity link), permission catalog, plans | No `organization_id`; access controlled by the application |
| Tenant-owned | organizations' branches, memberships, roles, customers, partners, rates, quotations, bookings, shipments, packages, tracking events, warehouses, manifests, invoices, payments, settlements, claims, documents, integrations, audit log | `organization_id uuid not null` FK, indexed, part of every unique constraint that must be tenant-local (e.g. `unique (organization_id, reference)`) |
| Child records | packages under shipments, invoice lines | Also carry `organization_id` (denormalized) so RLS and composite FKs can enforce same-tenant relations |

Additional rules:

- Cross-record references use composite foreign keys `(organization_id, id)` where practical so a shipment cannot point
  at another tenant's customer.
- Primary keys: UUIDs (v7 preferred for index locality). Human-facing references (`SH-10400`) are per-tenant sequences.
- Money: `numeric(18,4)` plus ISO 4217 currency code; never floating point.
- Timestamps: `timestamptz`, stored in UTC.
- Soft delete only where business-required; financial records are never hard-deleted.

## Database least privilege

- The application must **not** connect as the database owner for normal operations.
- Target roles: `migrator` (DDL, used only by the deploy-time migration step), `app_runtime` (DML on application
  tables, no DDL, no `BYPASSRLS`), optional `app_readonly` (reporting).
- **Needs verification:** whether Netlify Database exposes role management so that a restricted runtime role can be
  created. Until verified, RLS cannot be relied upon, because the owner role bypasses RLS by default.

## Row-level security (RLS) design requirements

RLS is a **defence-in-depth** layer; application-level tenant scoping (repositories requiring `TenantContext`) remains
mandatory.

Prerequisites before enabling RLS (none are met yet):

1. A restricted runtime role that does not own the tables and lacks `BYPASSRLS`.
2. A reviewed migration that enables RLS and `FORCE ROW LEVEL SECURITY` on each tenant-owned table.
3. A per-transaction tenant setting, e.g. `select set_config('app.organization_id', $1, true)` executed at the start of
   every transaction by the repository layer.
4. Policies of the form `using (organization_id = current_setting('app.organization_id')::uuid)` with matching
   `with check`.
5. Tests that prove a query without the setting returns zero rows and that cross-tenant writes fail.
6. A pooling strategy compatible with transaction-scoped settings.

## Migration governance

- **Critical platform behaviour:** Netlify applies migrations in `netlify/database/migrations/` automatically — on
  deploy previews before the preview is available, and on production immediately before publishing. **Merging a
  migration to `main` applies it to production.**
- Therefore:
  - Every migration is reviewed by the technical architect in the pull request, together with its generated SQL.
  - Migrations are forward-only. Applied migrations are never edited; corrections are new migrations.
  - Destructive changes (drop/rename column or table, type narrowing) follow expand → migrate → contract across separate
    releases.
  - Each migration is verified on its deploy preview database branch before merge.
  - Nobody runs `drizzle-kit push`, `drizzle-kit migrate` or ad-hoc DDL against any Netlify database.
- A security test currently asserts that **no** migrations directory exists, so a migration cannot slip into this
  sprint unnoticed. Remove that assertion deliberately in the sprint that introduces the first approved schema.

## Portability strategy

- Standard SQL migrations (Drizzle generates plain SQL) that can be applied by any migration runner.
- Database access only through `server/infrastructure/database`; domain and application code depend on repository
  interfaces, not on the driver.
- Connection configuration via validated server config (`server/infrastructure/config`), never hard-coded.
- Regular logical backups/exports to be defined in operations runbooks before production data exists.
