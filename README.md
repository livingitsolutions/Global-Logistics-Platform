# Global-Logistics-Platform

This is for the Global logistics business project: **LMOS — Logistics Management Operating System**, a multi-tenant
logistics SaaS platform.

> **Current state (Sprint 0.1):** an application shell and a dashboard running on **synthetic demonstration data**.
> There is no authentication, tenancy, database or real business functionality yet.

## Quick start

```bash
npm ci
netlify dev --port 8889   # app + API + headers at http://localhost:8889
# or: npm run dev         # UI only at http://localhost:5173
```

## Quality checks

```bash
npm run check             # typecheck + lint + unit/integration/security tests
npx playwright install chromium && npm run test:e2e   # browser smoke tests (desktop + mobile)
```

## Stack

React 19 · Vite 8 · TypeScript (strict) · Tailwind CSS v4 · Zod · React Router · Netlify Functions (`/api/v1`).
PostgreSQL (Netlify Database) with Drizzle is planned and not yet connected.

## Documentation

- [Product overview](docs/product/PRODUCT_OVERVIEW.md)
- [Architecture overview](docs/architecture/ARCHITECTURE_OVERVIEW.md) · [Technology decisions](docs/architecture/TECHNOLOGY_DECISIONS.md) · [Design system](docs/architecture/DESIGN_SYSTEM.md)
- [Database strategy](docs/database/DATABASE_STRATEGY.md)
- [Security baseline](docs/security/SECURITY_BASELINE.md)
- [Development workflow](docs/operations/DEVELOPMENT_WORKFLOW.md)
- [Sprint 0.1 completion report](docs/operations/SPRINT_0_1_COMPLETION_REPORT.md)
