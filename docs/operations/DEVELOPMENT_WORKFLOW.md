# Development Workflow

## Git workflow

- `main` is the production branch. Netlify builds and publishes every push to `main` to production
  (`globallogisticsio.netlify.app`). Treat a merge to `main` as a production release.
- Work on short-lived branches (`feat/…`, `fix/…`, `docs/…`, `chore/…`) and open a pull request.
- Every pull request requires: green `npm run check`, a reviewed deploy preview, and at least one approving review.
  Changes to `netlify.toml`, `server/infrastructure/**`, `netlify/database/**`, authentication or authorization code
  require technical-architect approval.
- Commit messages: imperative, scoped (e.g. `feat(dashboard): add status distribution`).

## Local development

Requirements: Node 24 (see `.nvmrc`; `engines` allows ≥ 22.12), npm.

```bash
npm ci                 # install exact locked dependencies
npm run dev            # Vite only — UI at http://localhost:5173 (API calls show "unreachable")
netlify dev --port 8889  # Vite + Functions + redirects + headers at http://localhost:8889 (recommended)
```

Copy `.env.example` to `.env.local` only if you need to override public values. Never place secrets in `VITE_`
variables.

## Testing

| Command | What it runs |
|---------|--------------|
| `npm run typecheck` | TypeScript for browser app, server/functions, tooling and tests (four projects) |
| `npm run lint` | ESLint (strict type-checked, React hooks, jsx-a11y strict) with zero warnings allowed |
| `npm test` | Vitest: unit, integration (routes, API), security and axe accessibility tests |
| `npm run check` | All of the above |
| `npm run test:e2e` | Playwright desktop + mobile smoke tests and axe (incl. colour contrast). Starts Vite automatically; set `PLAYWRIGHT_BASE_URL=http://localhost:8889` to test against `netlify dev` (API + headers) or a deploy preview URL |
| `npx playwright install chromium` | One-time browser download for e2e tests |

`npm run build` runs the type check and then the Vite production build into `dist/`.

## Netlify deploy previews

- Every pull request gets a deploy preview at `deploy-preview-<n>--globallogisticsio.netlify.app`.
- Previews set `VITE_APP_ENVIRONMENT=preview` (from `netlify.toml`), shown in the top bar.
- Previews are publicly reachable unless access protection is enabled in the Netlify UI. Do not put real data or
  production credentials in preview contexts.
- Run the e2e suite against the preview URL before approving UI changes:
  `PLAYWRIGHT_BASE_URL=https://deploy-preview-<n>--globallogisticsio.netlify.app npm run test:e2e`.

## Environment separation

| Context | Trigger | `VITE_APP_ENVIRONMENT` | Server environment | Data |
|---------|---------|------------------------|--------------------|------|
| Local | `npm run dev` / `netlify dev` | `development` (default) | `development` | Synthetic fixtures only |
| Deploy preview | Pull request | `preview` | `preview` (derived from deploy context) | Synthetic; future: isolated database branch |
| Branch deploy | Not enabled (only `main` is an allowed branch) | `preview` | `preview` | — |
| Production | Push/merge to `main` | `production` | `production` | Synthetic today; real data only after security sprints |

Secrets are configured per context in the Netlify UI, never in the repository.

## Migration review

No migrations exist yet. When they do (see [Database Strategy](../database/DATABASE_STRATEGY.md)):

1. Change `db/schema.ts`, run `npx drizzle-kit generate --name <imperative_snake_case>`.
2. Commit schema and generated SQL together; never hand-edit generated migrations after they are applied anywhere.
3. Architect reviews the SQL in the PR; the deploy preview applies it to an isolated preview database branch.
4. Verify the preview; only then merge. **Merging applies the migration to production automatically.**
5. Never run `drizzle-kit push`/`migrate` or DDL against Netlify databases manually.

## Production approval requirements

A change may be merged to `main` (and therefore released) only when:

- `npm run check` passes and the deploy preview build succeeded.
- Browser smoke tests pass against the deploy preview.
- The product owner has approved user-visible changes; the technical architect has approved infrastructure, security,
  database and dependency changes.
- Documentation and the sprint report reflect the change accurately.
- No secrets, real customer data, paid services or DNS changes are introduced without explicit written approval.
