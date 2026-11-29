# Architecture Overview

> Legend used throughout: **[Implemented]** exists and is tested · **[Boundary only]** types/structure exist, no
> behaviour · **[Planned]** documented direction, nothing implemented.

## 1. Approved architecture

LMOS is a **modular monolith**: one repository, one deployable web application and one versioned HTTP API, with
business capabilities separated into modules that have explicit boundaries. Microservices are deliberately avoided
until a module has a demonstrated need for independent scaling or deployment.

```
Browser (React SPA, Vite)                    Netlify Functions (Node)
┌───────────────────────────────┐            ┌─────────────────────────────────┐
│ src/app        shell, routes  │  fetch     │ netlify/functions/api.mts       │  ← only Netlify-specific file
│ src/modules/*  feature UIs    │ ─────────▶ │   adapter: Netlify ctx → RequestContext
│ src/components ui + shared    │ /api/v1/*  │ server/api        router, HTTP conventions
│ src/lib        validation,    │            │ server/application use cases, guards
│                formatting,    │            │ server/domain      domain types (tenancy)
│                api client,    │            │ server/infrastructure config, (future) db,
│                shared-types ◀─┼── shared ──┼─▶                     provider adapters
└───────────────────────────────┘ contract   └─────────────────────────────────┘
```

## 2. Application boundaries

| Path | Responsibility | Status |
|------|----------------|--------|
| `src/app/` | Composition root: providers, layouts, route table, navigation catalog | [Implemented] |
| `src/components/ui/` | Design-system primitives (Button, Badge, DataTable, DropdownMenu, ConfirmDialog, FormField, states…) | [Implemented] |
| `src/components/shared/` | Cross-module composites (PageHeader, MetricCard, FilterBar, ApiStatusIndicator, SyntheticDataNotice) | [Implemented] |
| `src/modules/dashboard/` | Dashboard read model, selectors, synthetic fixture, UI | [Implemented — synthetic data] |
| `src/modules/shipments/domain/`, `src/modules/bookings/domain/` | Status enums and presentation metadata | [Implemented] |
| Other modules (`crm`, `partners`, `pricing`, `tracking`, `warehouse`, `finance`, `identity`, `tenancy`, `authorization`, …) | Reserved via `moduleBoundary` in `src/app/navigation.ts`; folders created when work starts | [Planned] |
| `src/lib/` | Validation (`parseWithSchema`), formatting, typed API client, client config, shared wire contract | [Implemented] |
| `server/api/` | Router, response/error envelope, input validation | [Implemented] |
| `server/application/` | `RequestContext`, `requireTenant` guard | [Boundary only] |
| `server/domain/` | Tenancy types (branded ids, `TenantContext`) | [Boundary only] |
| `server/infrastructure/config/` | Validated server-only configuration | [Implemented] |
| `server/infrastructure/database/` | Database access layer | [Planned] — README only |
| `netlify/functions/api.mts` | Netlify adapter for the API | [Implemented] |

**Dependency rules** (enforced by ESLint and `tests/security/baseline.test.ts`):

- `src/` must never import `server/` or `netlify/`.
- Business rules live in module `model/`/`domain/` files (pure functions), not in components.
- Pages/components get data only through a data source interface (e.g. `DashboardDataSource`), so synthetic fixtures can
  be swapped for a live API without UI changes.
- The browser↔server wire contract lives in `src/lib/shared-types/apiContract.ts` and has no runtime dependencies other
  than Zod, so both sides import the same schemas.

## 3. Netlify-first, not Netlify-only

Netlify hosts the static SPA and the API (Netlify Functions). Portability is preserved by:

- **Single adapter file.** `netlify/functions/api.mts` maps the Netlify `Context` to a platform-neutral `RequestContext`
  and calls `handleApiRequest(Request, RequestContext) → Response`. Everything behind it uses only Fetch-API types, so
  the same handler can run on Node (`node:http` + a fetch adapter), Deno, Bun, Cloudflare Workers or a container.
- **No `Netlify.*` globals outside the adapter.** Server config is read from a plain key/value object that the adapter
  supplies.
- **No platform-specific routing.** One function handles `/api/*`; routing happens in `server/api/router.ts`.
- **Standard PostgreSQL** (planned) via Drizzle, with no Netlify-specific SQL features.
- **S3-compatible object storage** (planned) behind a storage adapter interface.

## 4. API architecture **[Implemented: conventions + health endpoint]**

- Base path: `/api/v1/`. Version is part of the path; breaking changes create `/api/v2/` routes in parallel.
- One Netlify Function (`api`, `path: /api/*`) serves every API route. Verified locally that function routing takes
  precedence over the SPA fallback redirect, and unknown `/api/*` paths return a JSON 404 rather than `index.html`.
- **Success:** `200/201 { "data": … }`. **Failure:** `{ "error": { code, message, requestId, details? } }` with codes
  from `apiErrorCodeSchema` mapped to HTTP status (`bad_request` 400, `unauthenticated` 401, `forbidden` 403,
  `not_found` 404, `method_not_allowed` 405 + `Allow`, `conflict` 409, `validation_failed` 422, `rate_limited` 429,
  `internal_error` 500, `service_unavailable` 503).
- Unknown thrown errors become a generic 500; details are logged server-side only (tested to not leak messages).
- All API responses: `Content-Type: application/json`, `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`,
  `X-Request-Id`.
- **No CORS headers.** The API is same-origin. A reviewed, allow-listed CORS policy is required before any cross-origin
  consumer (e.g. external API customers) is supported.
- Input validation: `validateInput(schema, input)` → 422 with field details. JSON bodies via `readJsonBody` (content
  type check, 1 MB cap).
- Client: `apiGet(path, schema)` validates the envelope and payload with Zod and returns a `Result`; callers never touch
  unvalidated data.
- Implemented endpoints: `GET /api/v1/health` only (liveness; no dependency checks, no config disclosure).

## 5. Multi-tenancy model **[Boundary only — NOT multi-tenant secure]**

The application has no authentication or tenancy today. The target model:

- **Organization** = tenant. All business records carry `organization_id`.
- **User** is global (one identity across tenants). **Membership** links user ↔ organization with roles; a user can belong
  to multiple organizations.
- **Branch** belongs to an organization; memberships may be restricted to branches.
- **Roles and permissions** are organization-specific (permission keys are global constants; role definitions are
  per-organization).
- **Customers, partners, rates, integrations, configuration** are organization-owned. A customer record in one tenant is
  never shared with another tenant; a real-world company that works with two tenants exists twice.

**Tenant context resolution (future server-side flow):**

1. Verify the session/token issued by the external auth provider (signature, expiry, audience) → `AuthenticatedPrincipal`.
2. Determine the target organization from the request (e.g. path segment `/api/v1/orgs/:orgId/...` or an explicit
   header) — this is only a *claim*.
3. Load the principal's membership for that organization from the database. No membership → 403.
4. Build `TenantContext { organizationId, roles, permissions, branchIds }` and pass it to handlers.
5. Handlers call `requireTenant(context)` and use repositories that *require* a `TenantContext`, so every query is scoped
   by `organization_id`. Database RLS acts as a second line of defence (see Database Strategy).

The client never decides tenancy; any organization selector in the UI is a preference, and the server re-validates it on
every request. The current top-bar "No organization" element is a static placeholder, not a selector.

## 6. Background processing direction **[Planned]**

No background work exists in Sprint 0.1, so none is implemented. Direction:

- Short post-response work (seconds): `context.waitUntil` inside the API function.
- Scheduled jobs (tracking polls, reminders): Netlify Scheduled Functions, published deploys only.
- Long or retry-sensitive work (carrier booking, document generation, webhook fan-out): evaluate **Netlify Async
  Workloads** or Background Functions when the first real use case exists, behind a `JobQueue` adapter interface so a
  different queue (e.g. SQS, a Postgres-backed queue) can be substituted.
- All jobs must be idempotent and carry tenant context explicitly.

## 7. Frontend architecture

- React 19 SPA, React Router 8 (data router: `createBrowserRouter`), route table in `src/app/routes/routes.tsx` generated
  from the navigation catalog so routes and navigation cannot drift.
- Feature pages are code-split (`lazyPages.ts`).
- `/` redirects to `/dashboard` **for this unauthenticated development shell only**. This is not an authentication
  decision; a sign-in route and route guards arrive with the identity module.
- Route-level error boundary (`RouteErrorPage`) and a catch-all not-found page.
- Styling: Tailwind CSS v4 with tokens in `src/styles/theme.css` — see [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).
