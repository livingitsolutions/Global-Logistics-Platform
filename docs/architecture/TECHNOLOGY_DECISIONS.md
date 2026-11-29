# Technology Decisions

Status key: **Adopted** (in use in Sprint 0.1) · **Approved, not yet adopted** · **Needs verification**.

## Adopted

| Area | Choice (version) | Rationale | Alternatives considered |
|------|------------------|-----------|-------------------------|
| UI library | React 19.3 | Approved stack; ecosystem, hiring | — |
| Build tool | Vite 8.4 + `@vitejs/plugin-react` 6.3 | Approved; fast dev server, static output for Netlify | — |
| Language | TypeScript **6.0.3**, strict + `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` | Approved. Pinned to 6.0 because `typescript-eslint` 8.74 supports `<6.1`; TS 7 (native) is not yet supported by the lint toolchain | TS 7.0 (rejected for now: lint incompatibility) |
| Styling | Tailwind CSS 4.3 via `@tailwindcss/vite` | Approved; CSS-first `@theme` tokens, no `tailwind.config.js` needed | — |
| Validation | Zod 4.6 | Approved; shared client/server schemas | — |
| Routing | React Router 8.5 (data router, library mode) | Mature, supports lazy routes and error boundaries without adopting a full-stack framework | TanStack Router (good typing, smaller ecosystem); full-stack frameworks rejected to keep the backend portable and in `server/` |
| Icons | lucide-react 1.84 | Tree-shakeable SVG icons, no runtime fetches | Hand-drawn SVGs (more maintenance) |
| Fonts | `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono` 5.3 | Self-hosted; no third-party requests; CSP-compatible | Google Fonts CDN (third-party, CSP and privacy cost) |
| Charts | None (HTML/CSS) | Two simple charts do not justify a dependency | Recharts / visx (revisit when reporting needs them) |
| API runtime | Netlify Functions (`@netlify/functions` 6.1 types) | Approved; Fetch-API handler signature keeps code portable | Netlify Server (see below) |
| Unit/integration tests | Vitest 5.1, jsdom 31, Testing Library, axe-core 4.14 | Shares Vite config; fast | Jest (duplicate config) |
| Browser tests | Playwright 1.65 + `@axe-core/playwright` | Real-browser smoke + contrast checks, desktop and mobile | Cypress |
| Lint | ESLint **9.39**, typescript-eslint (strict type-checked), react-hooks, react-refresh, jsx-a11y (strict) | jsx-a11y 6.10 does not declare ESLint 10 support | ESLint 10 (blocked by jsx-a11y peer range) |

## Approved, not yet adopted

| Area | Direction | Why not yet |
|------|-----------|-------------|
| Database | PostgreSQL on Netlify Database | No schema has been approved; see Database Strategy |
| ORM | Drizzle ORM / drizzle-kit | Netlify Database adapter currently ships only on the `beta` dist-tag of `drizzle-orm`/`drizzle-kit` (verified in Netlify's documentation for this project). Adopting a beta ORM line needs architect sign-off |
| Authentication | External managed provider behind an `AuthProvider` adapter | Provider not selected; out of scope for Sprint 0.1 |
| Object storage | S3-compatible storage behind a `DocumentStorage` adapter | No document features yet |
| Background work | Netlify Async Workloads / Background or Scheduled Functions | No justified use case yet |

## Decisions requiring future verification

1. **Netlify Server vs. Functions.** Netlify's current guidance recommends a long-running Netlify Server for
   request-driven APIs in new projects. The sprint brief explicitly excludes Netlify Server and Early Access features,
   so the API uses one Netlify Function. Because handlers are platform-neutral (`Request → Response`), moving to a Netlify
   Server or another host later only replaces `netlify/functions/api.mts`. Re-evaluate when connection pooling, latency
   or long-lived connections (e.g. WebSockets for live tracking) matter.
2. **Functions Node runtime.** The router avoids `URLPattern` (only global from Node 23.8) so it works on Node 22 and 24.
   Confirm the deployed function runtime version on the first deploy preview.
3. **Drizzle beta line.** Confirm stability, migration format and connection handling of `drizzle-orm@beta` with Netlify
   Database before the first schema sprint; keep a fallback plan (native `@netlify/database` driver with hand-written SQL
   migrations, or standard `node-postgres` against any Postgres).
4. **Database role model.** Verify whether Netlify Database supports creating a restricted (non-owner) application role
   and `SET`-style session variables for RLS. This determines how least privilege and RLS are implemented.
5. **CSP enforcement.** The CSP ships in report-only mode. Deploy previews inject Netlify collaboration tooling, so the
   enforced policy must be validated on a preview before switching.
6. **Authentication provider.** Select based on: organization/multi-tenant support, MFA, SSO/SAML for enterprise
   customers, data residency, pricing, and token verification without vendor lock-in (standard OIDC/JWT).
7. **ESLint 10 / TypeScript 7.** Upgrade when `eslint-plugin-jsx-a11y` and `typescript-eslint` support them.

## Provider dependencies

| Provider | Used for | Lock-in mitigation |
|----------|----------|--------------------|
| Netlify | Static hosting, CDN, Functions, deploy previews, (planned) Database | Adapter file; standard Postgres; static `dist/` output deployable anywhere |
| GitHub | Source control, PR workflow | Standard git |
| npm registry | Dependencies | Lockfile committed |

## Known limitations

- SPA fallback returns HTTP 200 for unknown front-end paths (the client renders a not-found page). Acceptable for an
  authenticated application; public marketing pages would need server-side 404s.
- ESLint 9 is flagged as deprecated by npm; staying on it is deliberate (see above).
- No production build was executed by the implementation agent in this sprint (the build is validated by the platform's
  deploy pipeline).
