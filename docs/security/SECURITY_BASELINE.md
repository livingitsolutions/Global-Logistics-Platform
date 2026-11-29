# Security Baseline

> This baseline describes Sprint 0.1 controls. **The application is not production-ready and makes no compliance
> claims.** There is no authentication, authorization or tenant isolation yet.

## Current controls (implemented and tested)

| Control | Implementation | Verification |
|---------|----------------|--------------|
| No secrets in the repository | `.env`, `.env.*` ignored; `.env.example` contains placeholders only | `tests/security/baseline.test.ts` |
| No secrets in browser code | Only `VITE_`-prefixed vars reach the browser; the single client var (`VITE_APP_ENVIRONMENT`) is public | Security test scans `src/` for `process.env`, `Netlify.env` and secret-like `VITE_` names |
| Browser/server separation | ESLint `no-restricted-imports` + security test forbid `src/` → `server/`/`netlify/` imports | Lint + test |
| No unsafe HTML injection | No `dangerouslySetInnerHTML`, `eval`, `new Function` (lint rule + test) | Lint + test |
| Validated configuration | Client: `src/lib/config/env.ts`; server: `server/infrastructure/config/serverEnv.ts` (errors list variable **names** only) | Unit tests |
| Validated external data | API responses validated with Zod before use; localStorage preferences validated, malformed values ignored | Unit tests |
| API error hygiene | Unknown errors → generic 500 with request id; detail logged server-side only | Integration test (asserts no leak) |
| No CORS | API sends no `Access-Control-*` headers (same-origin only) | Integration test + config test |
| API caching | `Cache-Control: no-store` on every API response | Integration test, verified via `netlify dev` |
| Security headers | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, mic, geolocation, payment, usb disabled), `Cross-Origin-Opener-Policy: same-origin` | Verified with `curl` against `netlify dev` |
| CSP (report-only) | `default-src 'self'`; scripts, styles, fonts, connections same-origin; `frame-ancestors 'none'`; `object-src 'none'` | Header present; violations not yet analysed (see below) |
| No third-party scripts/fonts | Fonts self-hosted; no analytics, tag managers or CDNs | Review |
| External links | Security test requires `rel="noopener"` with any `target="_blank"` (none exist today) | Test |
| Dependency review | `npm audit`: 0 vulnerabilities (2026-11-29); lockfile committed | Manual run |
| `noindex` | `<meta name="robots" content="noindex, nofollow">` on the development shell | Review |

## Not yet implemented

- Authentication (external provider, OIDC/JWT verification, session management, MFA).
- Authorization (organization-specific roles/permissions enforced server-side on every request).
- Multi-tenant isolation (tenant-scoped repositories, RLS).
- Enforced CSP and HSTS policy decision (Netlify serves HTTPS; explicit HSTS preload policy not yet decided).
- Rate limiting and abuse protection.
- Audit logging.
- Webhook signature validation.
- Document access control and malware scanning.
- Financial idempotency.
- Security monitoring/alerting, incident response runbook.
- Automated dependency update and SAST in CI.

## Threat model (initial, STRIDE-oriented)

| Threat | Example | Planned mitigation |
|--------|---------|--------------------|
| Spoofing | Forged session or tenant header | Verify provider tokens server-side; tenant derived from verified membership, never trusted from client |
| Tampering | Editing another tenant's shipment by id | Tenant-scoped repositories, composite FKs, RLS as second layer |
| Repudiation | Disputed invoice change | Append-only audit log with actor, tenant, before/after, request id |
| Information disclosure | Cross-tenant data leak; secrets in bundle; verbose errors | Tenant scoping + RLS; secret hygiene tests; generic error responses |
| Denial of service | Expensive list queries, webhook floods | Pagination limits, rate limiting, queueing for heavy work |
| Elevation of privilege | User grants self admin role | Server-side permission checks; role changes require `roles.manage` permission and are audited |
| Supply chain | Malicious dependency | Lockfile, minimal dependencies, audit in CI, review of new packages |
| Webhook forgery | Fake carrier status update | HMAC/signature verification, timestamp tolerance, replay protection, idempotency keys |

## Tenant isolation requirements

1. Every tenant-owned table has `organization_id NOT NULL`.
2. Handlers obtain a `TenantContext` only via `requireTenant()`; repositories require it as a parameter.
3. Tenant id is resolved server-side from verified membership (see Architecture Overview §5).
4. Background jobs carry tenant id explicitly and re-establish tenant context.
5. Caches, object storage keys and search indexes are namespaced by tenant.
6. Automated tests prove cross-tenant reads and writes fail at both the application and RLS layers.

## Future requirements by area

- **Authentication:** standard OIDC; verify signature, issuer, audience, expiry; short-lived tokens; secure, `HttpOnly`,
  `SameSite` cookies if cookie sessions are used; CSRF protection for cookie-authenticated mutations.
- **Authorization:** deny by default; permission keys checked in the application layer; UI hiding is never a control.
- **Database least privilege / RLS:** see [Database Strategy](../database/DATABASE_STRATEGY.md).
- **Webhooks:** per-integration secrets stored server-side, signature validation, idempotent processing, dead-letter
  handling.
- **Document access:** private buckets, short-lived signed URLs issued after authorization, content-type validation,
  size limits, malware scanning, tenant-prefixed keys.
- **Financial idempotency:** idempotency keys on payment/invoice mutations, unique constraints on external transaction
  ids, double-entry style ledgers, no floating-point money.
- **Audit logging:** immutable, tenant-scoped, includes actor, action, target, timestamp, request id; retained per policy.

## Secret management

- Secrets are stored only in Netlify environment variables (scoped to Functions/runtime and to the required deploy
  contexts), never in `netlify.toml`, the repository, or `VITE_` variables.
- Server code reads secrets only via `server/infrastructure/config` with Zod validation.
- Separate credentials per environment (preview vs production); preview deploys must never hold production credentials
  for payment or carrier systems.
- Rotation procedure to be documented before the first production secret is created.

## Deployment security

- Production deploys come only from `main` via reviewed pull requests; deploy previews for every PR.
- `netlify.toml` contains only public, non-secret values.
- Deploy previews are public by default; enable Netlify password protection or team-only access for previews before any
  real data or credentials exist in preview contexts.
- CSP moves from report-only to enforced after verification on a deploy preview.
