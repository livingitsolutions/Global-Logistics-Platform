# Sprint 0.1 Completion Report — Project Foundation and Application Shell

**Date:** 2026-11-29 · **Branch:** `main` (working tree; no commit created by the agent) · **Base commit:** `2f101e5`
("Initial commit") · **Status:** Implementation complete. Awaiting product owner and technical architect review.
**Sprint 0.2 has not been started.**

Legend: ✅ Implemented and verified · 🟡 Implemented, not fully verified · 📄 Documented, not implemented ·
⏭ Deferred · ⛔ Blocked

---

## 1. Executive summary

The repository held only a README, so the approved stack was scaffolded from scratch. Sprint 0.1 delivers:

- a strict TypeScript React 19 / Vite 8 / Tailwind CSS v4 application,
- a responsive application shell (collapsible sidebar, mobile drawer, top bar with clearly labelled placeholders),
- all 17 required routes, a not-found page and a route error boundary,
- a dashboard driven by clearly labelled synthetic fixtures,
- a reusable component library with design tokens,
- a portable `/api/v1` backend skeleton on one Netlify Function (health endpoint only),
- Netlify configuration with security headers and a report-only CSP,
- 85 unit/integration/security tests, 44 browser tests (desktop + mobile), all passing,
- the full documentation set.

No authentication, tenancy, database, migrations, paid services or production infrastructure changes were introduced.
The agent did not run a production build, because the platform validates builds itself (see §12).

## 2. Initial repository condition

| Item | Finding |
|------|---------|
| Branch / status | `main`, clean, up to date with `origin/main`; one commit `2f101e5 Initial commit` |
| Contents | `README.md` only (two lines) |
| package.json / lockfile / TS / Vite / Tailwind config | None |
| Netlify config | No `netlify.toml`. Site settings: no framework detected, Node 24 default, functions region us-east-2, deploy previews have Netlify collaboration tooling enabled, `main` is the only allowed branch |
| Routes, components, tests | None |
| Environment-variable references | None in code. One legacy site-level variable name exists in Netlify settings (value not inspected); nothing in the code reads it |
| Database / migrations | None. A Netlify Database is *available* to the site but not provisioned (`has_database: false`) |
| Functionality to preserve | None besides the README (rewritten with setup instructions; original description kept) |

No conflicts with the approved architecture existed.

## 3. Implementation completed

| Objective | Status | Notes |
|-----------|--------|-------|
| A. Repository inspection | ✅ | §2 |
| B. React/Vite/TS/Tailwind v4 foundation | ✅ | Tailwind via `@tailwindcss/vite`, tokens in `@theme` |
| C. Folder structure / domain boundaries | ✅ | Only boundaries needed now; future modules declared in the navigation catalog (`moduleBoundary`) instead of empty folders |
| D. Application shell | ✅ | Sidebar (collapsible, persisted), mobile drawer (focus-managed modal), top bar, skip link, footer |
| E. Routes and navigation | ✅ | Navigation and routes come from one catalog (`src/app/navigation.ts`) |
| F. UI components and tokens | ✅ | See §5 |
| G. Validation and error conventions | ✅ | `parseWithSchema`, `Result`, API error envelope, `apiGet` with Zod |
| H. Netlify configuration | ✅ / 🟡 | Verified locally with `netlify dev`; not yet observed on a deploy preview |
| I. Testing and quality checks | ✅ | §11 |
| J. Documentation | ✅ | §9 |
| K. Report | ✅ | This document |

**Presentation-only controls.** Every control either does something real at the presentation level or says it is unavailable:

- Organization context: static "No organization · Tenancy not yet available" block (not a selector).
- Global search: disabled input, "Search — not yet available".
- Notifications: opens a menu stating the service is not available.
- User menu: "No user signed in"; Profile/Sign out are `aria-disabled` and marked "Not yet available"; "Reset interface
  preferences" really resets local sidebar preferences after a confirmation dialog.
- Dashboard filters really filter the loaded synthetic rows; "View as table" really toggles the chart's data table.
- Sidebar "API v1 reachable/unreachable" reflects a real call to `/api/v1/health` (liveness only).

## 4. Application routes and browser verification

| Route | Renders | Availability |
|-------|---------|--------------|
| `/` | Redirects to `/dashboard` (development shell only; **not** an authentication decision) | — |
| `/dashboard` | Dashboard (synthetic data) | Preview |
| `/shipments`, `/bookings`, `/quotations`, `/tracking` | Placeholder | Planned |
| `/customers`, `/partners` | Placeholder | Planned |
| `/finance/invoices`, `/finance/payments`, `/reports` | Placeholder | Planned |
| `/warehouses`, `/manifests` | Placeholder | Planned |
| `/settings/users`, `/settings/roles`, `/settings/integrations`, `/settings/organization` | Placeholder | Planned |
| any other path | Not-found page | — |

Browser evidence (Playwright + Chromium 159 headless, against `netlify dev` on port 8889):

- Every route above loaded by **direct URL** (so the SPA fallback works) on desktop (1280×720) and mobile (Pixel 7
  emulation), with the correct `h1` and no console errors.
- Screenshots were captured during the run (desktop dashboard, collapsed sidebar, mobile dashboard, mobile drawer, mobile
  placeholder). They are kept outside the repository and were reviewed visually. Review found three layout defects,
  which were fixed: tables cramped at 1280 px, the chart total not matching the shipment total, and the environment badge
  overlapping search on mobile.
- HTTP checks against `netlify dev`:
  - `GET /api/v1/health` returns 200 with a JSON `data` envelope, `no-store`, `nosniff` and `X-Request-Id`.
  - `POST` to the same path returns 405 with `Allow: GET`.
  - `/api/v1/nope` and `/api/other` return a JSON 404.
  - `/settings/roles` returns 200 HTML with all security headers.

## 5. Architecture established

- Modular monolith; module boundaries and dependency rules are documented in `ARCHITECTURE_OVERVIEW.md` and enforced
  by lint and tests.
- **Components:**
  - UI: `Button`, `IconButton`, `Badge`, `StatusBadge`, `PlannedTag`, `Alert`, `Panel`, `Container`, `DataTable`
    (semantic, focusable scroll region), `FormField`/`TextInput`/`Select`, `DropdownMenu` (APG menu button),
    `ConfirmDialog` (focus trap, Escape, focus restore), `EmptyState`/`LoadingState`/`ErrorState`.
  - Shared: `PageHeader` (sets document title), `MetricCard`, `FilterBar`, `SyntheticDataNotice`, `ApiStatusIndicator`.
- **Dashboard:** `DashboardDataSource` interface. The snapshot carries `provenance: 'synthetic' | 'live'`, and the
  banner is driven by provenance, so a live source removes it automatically. Pure selectors compute every metric from
  records. The fixture is deterministic (seeded PRNG), validated by the same Zod schema a live source must satisfy, uses
  `DEMO-` references and "(demo)" company names.
- **Server:** platform-neutral `handleApiRequest(Request, RequestContext)`, dependency-free router, error envelope,
  input validation, tenancy domain types, `requireTenant` guard (always rejects today), validated server config.

## 6. Netlify configuration

`netlify.toml`:

- **Build:** `npm run build` (type check + Vite build), publish `dist`, Node 24.
- **Functions:** directory `netlify/functions`, esbuild.
- **Dev:** `netlify dev` proxies Vite on 5173.
- **Deploy contexts:** production, deploy-preview and branch-deploy set the public `VITE_APP_ENVIRONMENT` value.
- **SPA fallback:** `/* → /index.html 200`. The API function's `/api/*` path takes precedence (verified).
- **Headers:** `nosniff`, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, COOP, and a report-only CSP.
- **Caching:** `/assets/*` is `immutable`. HTML keeps Netlify's default `max-age=0, must-revalidate`.

No settings were changed in the Netlify UI or API. Netlify Server, Async Workloads, Database, Identity, Forms and Blobs
were **not** enabled.

## 7. Database preparation status

📄 Documented only. No database client, schema, `drizzle.config.ts` or migrations were added. The reason is that the
Netlify Database adapter requires the `beta` Drizzle line, and installing the database package would provision a
database on first connection. Both need architect approval. A security test asserts that no migrations directory
exists. `server/infrastructure/database/README.md` marks the boundary.

## 8. Security implementation status

Implemented controls and future requirements are listed in `docs/security/SECURITY_BASELINE.md`.

- **CSP:** 🟡. The report-only header is delivered, but violation reports were **not** analysed. The headless browser run
  surfaced no report-only console messages, and that alone is not proof that no violations occur.
- **Not implemented** (by design): authentication, authorization, tenant isolation, rate limiting, audit logging.

## 9. Files created and modified

**Modified:** `README.md` (setup and documentation index).

**Created:**

- **Root config:** `package.json`, `package-lock.json`, `.gitignore`, `.nvmrc`, `.env.example`, `index.html`,
  `netlify.toml`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `eslint.config.js`, `tsconfig.json`,
  `tsconfig.base.json`, `tsconfig.app.json`, `tsconfig.server.json`, `tsconfig.node.json`, `tsconfig.test.json`,
  `public/favicon.svg`.
- **`src/app/`:** `App.tsx`, `navigation.ts`.
  - `layouts/`: `AppLayout`, `Sidebar`, `SidebarNav`, `MobileNav`, `Topbar`, `BrandMark`.
  - `providers/`: `AppProviders`, `ShellPreferencesProvider`, `shellPreferences`.
  - `routes/`: `routes`, `lazyPages`, `ModulePlaceholderPage`, `NotFoundPage`, `RouteErrorPage`.
- **`src/components/`:**
  - `ui/`: `Alert`, `Badge`, `Button`, `ConfirmDialog`, `Container`, `DataTable`, `DropdownMenu`, `FormField`,
    `IconButton`, `Panel`, `PlannedTag`, `States`, `StatusBadge`, `tone`.
  - `shared/`: `ApiStatusIndicator`, `FilterBar`, `MetricCard`, `PageHeader`, `SyntheticDataNotice`.
- **`src/lib/`:** `cn`, `api/client`, `api/errors`, `config/env`, `formatting/format`, `shared-types/apiContract`,
  `shared-types/result`, `validation/parse`.
- **`src/modules/`:**
  - `dashboard/`: `DashboardPage`, `components/*` (4 files), `fixtures/syntheticDashboard`,
    `model/{snapshot, selectors, shipmentFilter, useDashboardSnapshot}`.
  - `shipments/domain/shipmentStatus`, `bookings/domain/bookingStatus`.
- **`src/` other:** `main.tsx`, `styles/index.css`, `styles/theme.css`.
- **`server/`:**
  - `api/`: `app`, `http`, `router`, `validation`, `v1/index`, `v1/health`.
  - `application/`: `requestContext`, `authorization`.
  - `domain/tenancy`, `infrastructure/config/serverEnv`, `infrastructure/database/README.md`.
- **`netlify/functions/`:** `api.mts`.
- **`tests/`:**
  - `setup.ts`, `helpers/{renderApp.tsx, axe.ts}`.
  - `unit/`: `lib/{format, validation, apiClient}`, `dashboard/selectors`, `shell/shellPreferences`,
    `components/components`.
  - `integration/{routes, api}`, `security/baseline`, `e2e/shell.spec.ts`.
- **`docs/`:**
  - `product/PRODUCT_OVERVIEW.md`.
  - `architecture/{ARCHITECTURE_OVERVIEW, TECHNOLOGY_DECISIONS, DESIGN_SYSTEM}.md`.
  - `database/DATABASE_STRATEGY.md`, `security/SECURITY_BASELINE.md`.
  - `operations/{DEVELOPMENT_WORKFLOW, SPRINT_0_1_COMPLETION_REPORT}.md`.

## 10. Dependencies

No dependencies were removed or upgraded; there were none before.

**Runtime (7):**

- `react` / `react-dom` 19.3.1
- `react-router` 8.5.3
- `zod` 4.6.7
- `lucide-react` 1.84.0
- `@fontsource/ibm-plex-sans` and `@fontsource/ibm-plex-mono` 5.3.0

**Development:**

- **Build and language:** `typescript` ~6.0.3, `vite` 8.4, `@vitejs/plugin-react` 6.3, `tailwindcss` and
  `@tailwindcss/vite` 4.3.5.
- **Unit and component tests:** `vitest` 5.1, `jsdom` 31, `@testing-library/react`, `@testing-library/user-event`,
  `@testing-library/jest-dom`, `axe-core` 4.14.
- **Browser tests:** `@playwright/test` 1.65, `@axe-core/playwright`.
- **Lint:** `eslint` 9.39, `@eslint/js`, `typescript-eslint` 8.74, `eslint-plugin-react-hooks`,
  `eslint-plugin-react-refresh`, `eslint-plugin-jsx-a11y`, `globals`.
- **Types:** `@types/react`, `@types/react-dom`, `@types/node` 24, `@netlify/functions` 6.1.

**Version pins (deliberate):**

- TypeScript stays on 6.0, because `typescript-eslint` supports versions below 6.1.
- ESLint stays on 9, because `jsx-a11y` does not declare ESLint 10 support. npm shows a deprecation notice for ESLint 9.

**Audit:** `npm audit` reports **0 vulnerabilities**.

## 11. Tests executed and exact results

| Check | Command | Result |
|-------|---------|--------|
| TypeScript (4 projects) | `npm run typecheck` | ✅ 0 errors |
| Lint | `npm run lint` (`--max-warnings=0`) | ✅ 0 errors, 0 warnings |
| Unit + integration + security + axe (jsdom) | `npm test` | ✅ **9 files, 85 tests passed** |
| Browser smoke + axe incl. colour contrast | `PLAYWRIGHT_BASE_URL=http://localhost:8889 npx playwright test` | ✅ **44 passed**, 2 skipped by design (desktop-only test on mobile and vice versa) |
| Dependency audit | `npm audit` | ✅ 0 vulnerabilities |

**Required scenarios** (unit/integration tests in jsdom; browser tests in Chromium):

1. **Dashboard renders.**
   - Unit/integration: ✅ all six metrics, five sections, chart.
   - Browser: ✅ desktop and mobile.
2. **Navigation works.**
   - Unit/integration: ✅ sidebar link, `aria-current`.
   - Browser: ✅
3. **Every declared route renders its placeholder.**
   - Unit/integration: ✅ all 15 placeholder routes, title, document title.
   - Browser: ✅ all 16 routes by deep link, on both viewports.
4. **Unknown routes show the not-found page.**
   - Unit/integration: ✅
   - Browser: ✅
5. **Mobile navigation works.**
   - Unit/integration: ✅ opens, focuses close, navigates, closes on navigate and on Escape.
   - Browser: ✅ drawer on Pixel 7.
6. **Sidebar behaviour works.**
   - Unit/integration: ✅ collapse/expand, persistence, reset with confirmation.
   - Browser: ✅ collapse survives reload.
7. **Synthetic data is visibly identified.**
   - Unit/integration: ✅ banner and ≥ 5 "Synthetic" tags.
   - Browser: ✅
8. **No console errors in the main smoke test.**
   - Unit/integration: not applicable.
   - Browser: ✅ zero console errors or page errors.
9. **Application builds successfully.**
   - Not run by the agent. Covered by platform build validation; see §12.

**Additional coverage:**

- Formatting, validation, client config, API client (success, schema mismatch, error envelope, HTML fallback,
  network failure).
- Selectors, fixture determinism and window consistency, localStorage tampering.
- DropdownMenu keyboard model, ConfirmDialog focus trap.
- API 404/405/500 non-leakage, path params, 422 details, tenant guard, config error hygiene.
- Static security guards.

**Not performed:**

- Screen-reader testing (manual NVDA/VoiceOver).
- Cross-browser testing (Firefox/WebKit).
- Testing on real mobile devices.
- Load testing.
- Testing against a deploy preview.

## 12. Production build result

🟡 **Not executed by the agent.** The run instructions prohibit running build commands in this environment, because the
deployment pipeline validates the build automatically. Evidence the build should succeed:

- the build script's first step (`npm run typecheck`) passes;
- Vite transformed and served every module without error during the dev-server and browser runs.

The result of the platform build must be checked on the deploy preview before approval.

## 13. Accessibility findings

The browser axe scan (WCAG 2.0/2.1/2.2 A/AA) found two real issues. Both were **fixed** and the scan now passes:

1. *label-content-name-mismatch* (WCAG 2.5.3). The planned nav links had an `aria-label` that did not contain the visible
   "Planned" text. They now take their name from visible content, and an `aria-describedby` hint explains "Module not
   yet available".
2. *scrollable-region-focusable*. Wide tables were not keyboard-scrollable. `DataTable` now renders a labelled,
   focusable region.

**Other measures:**

- Skip link.
- Landmarks (`aside`, `nav`, `main`, `header`, `footer`).
- Labelled sections and per-route document titles.
- Visible focus rings.
- Status shown as text, never colour alone.
- Chart has a text summary and a table view.
- Reduced-motion support.
- Contrast computed for every token pair (DESIGN_SYSTEM.md).
- `jsx-a11y` strict lint.

**Remaining:** manual screen-reader verification has not been done. The chart's hover tooltip is pointer-only; the
table view is the keyboard and screen-reader equivalent.

## 14. Known defects

- None open from automated testing.
- The SPA fallback returns HTTP 200 for unknown front-end paths. The client renders a not-found page.
- In plain `npm run dev`, which has no Functions, the sidebar correctly shows "API v1 unreachable". Use `netlify dev`
  to see the API.

## 15. Deferred work

⏭ **Deferred by scope:** authentication, organization/tenancy, authorization, database schema and migrations, Drizzle
setup, real module functionality, enforced CSP, CI pipeline (GitHub Actions), rate limiting, audit logging, document
storage, background jobs, Netlify access protection for previews, i18n and per-organization locale or time zone.

## 16. Risks and technical limitations

- **Production deploys on merge.** `main` is the production branch, so merging this work publishes the shell to
  production. That is acceptable only because it has no data or authentication, and the shell says so on every page.
- **Deploy previews are public.** Netlify collaboration tooling injects scripts into previews. This is the reason the
  CSP is report-only.
- **Database risks.** Drizzle's Netlify adapter is beta-only. Migrations auto-apply to production on merge.
  Restricted-role support for RLS has not been verified.
- **Netlify Server is not used.** Netlify's current guidance prefers Netlify Server for APIs in new projects, but the
  brief excludes it. This is mitigated by platform-neutral handlers.
- **Tooling pins.** TypeScript is pinned to 6.0 and ESLint to 9 until the lint plugins catch up.
- **Runtime version.** The Functions Node runtime version has not been observed in a deployed environment yet.

## 17. Acceptance criteria checklist

**Repository**

- ✅ Existing repository inspected.
- ✅ Git status and branch documented.
- ✅ Existing functionality preserved. Only the README existed; its content was kept and extended.
- ✅ Approved application structure established.

**Frontend**

- ✅ The React/Vite application runs. Verified with the Vite dev server and `netlify dev`.
- ✅ Strict TypeScript enabled.
- ✅ Tailwind CSS v4 configured correctly.
- ✅ Design tokens established.
- ✅ Responsive application shell implemented.
- ✅ Navigation implemented.
- ✅ Dashboard implemented.
- ✅ Required placeholder routes implemented.
- ✅ Not-found page implemented.
- ✅ Accessible UI controls verified. Automated checks only; manual screen-reader testing not done.

**Architecture**

- ✅ Modular domain structure established.
- ✅ API conventions documented.
- ✅ Provider portability documented.
- ✅ Multi-tenancy requirements documented.
- ✅ Database strategy documented.
- ✅ Security baseline documented.

**Netlify**

- ✅ Netlify configuration inspected.
- 🟡 Build configuration verified. The config was verified locally; the platform build result is pending.
- ✅ Functions directory prepared.
- ✅ Preview and production separation documented.
- ✅ No production infrastructure modified.

**Quality**

- ✅ TypeScript checks pass.
- ✅ Linting passes.
- 🟡 Production build passes. Not run by the agent (§12).
- ✅ Applicable tests pass.
- ✅ Main routes verified.
- ✅ No critical console errors.
- ✅ Known failures documented. There are none.

**Safety**

- ✅ No production database migrations applied.
- ✅ No production secrets committed.
- ✅ No real customer data introduced.
- ✅ No paid infrastructure activated.
- ✅ No unapproved deployment performed.

**Sprint status:** every criterion is met except the production build confirmation, which depends on the platform build.
Mark the sprint complete only after the deploy preview build succeeds.

## 18. Git branch and commit

No commit was created by the agent; the platform stages and commits the changes. The working tree is on `main`, based
on `2f101e5`.

## 19. Confirmation of no unauthorized production changes

- No Netlify site settings, environment variables, DNS, domains, billing or deploys were changed.
- No database was provisioned or migrated.
- `netlify dev` started a local Postgres emulator inside the git-ignored `.netlify/` folder on the development machine.
  No schema or data was created and it is not part of the repository.
- No paid services were activated and no secrets were requested or stored.

## 20. Recommended next sprint (0.2, for approval)

**"Identity and Organization Foundation"**

1. **Architecture decisions to approve first:**
   - authentication provider (OIDC);
   - Drizzle beta vs. native driver;
   - verification of Netlify Database role support for a restricted runtime role and RLS;
   - Netlify Functions vs. Netlify Server for the API.
2. **First reviewed schema:** `organizations`, `users`, `memberships`, `branches`, `roles`, `role_permissions`, with
   `organization_id` conventions, a migration verified on a deploy preview database branch, and RLS if the role model
   allows it.
3. **Authentication integration:** a provider adapter, server-side token verification, session handling, and a
   sign-in route with route guards. The development `/` redirect is replaced.
4. **Tenant context:** resolution in the API adapter, plus a real organization switcher backed by server-validated
   memberships.
5. **Delivery:** a CI workflow (GitHub Actions) running `npm run check` and the Playwright tests against the deploy
   preview, and access protection for deploy previews.
6. **Security headers:** move the CSP from report-only to enforced after a preview review.
