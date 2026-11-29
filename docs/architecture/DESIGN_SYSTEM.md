# Design System

All tokens live in `src/styles/theme.css` (Tailwind CSS v4 `@theme`). Tailwind's default colour palette is removed
(`--color-*: initial`), so components can only use LMOS tokens. Arbitrary values (`bg-[#…]`) are not used; add a token
instead.

## Direction

A dense, structured operations interface: navy navigation chrome, light neutral work surfaces, teal for primary
actions, subtle borders, restrained shadows. Typography is IBM Plex Sans/Mono, self-hosted via `@fontsource` (no
third-party font CDN, CSP-friendly). Monospace is used for references (shipment/booking numbers).

## Tokens

| Group | Tokens | Notes |
|-------|--------|-------|
| Foundation | `navy-950…600`, `navy-300/400` | Sidebar and drawer |
| Neutral | `neutral-0…900` | Surfaces, borders, text. `neutral-400` is decorative only (2.9:1) |
| Brand | `brand-50…800` | `brand-600` primary buttons/links |
| Semantic | `success/warning/danger/info` × `50, 200, 600, 700` | Tinted surface, border, solid, text |
| Typography | `font-sans`, `font-mono`, `text-2xs` | Tabular numerals via `.tabular` |
| Radii | `radius-xs…lg` (2–8px) | |
| Shadows | `shadow-xs/sm/md/lg`, `shadow-nav-active` | |
| Layout | `spacing-sidebar` (15rem), `spacing-sidebar-collapsed` (4rem), `spacing-topbar` (3.5rem) | |
| Focus | `focus-ring`, `focus-ring-inverse` utilities; global `:focus-visible` outline | 2px brand outline, 2px offset |

## Verified contrast (WCAG 2.2 AA, computed)

| Foreground / background | Ratio |
|---|---|
| `neutral-900` on `neutral-50` (body) | 15.1:1 |
| `neutral-500` on white (muted text) | 5.4:1 |
| white on `brand-600` (primary button) | 5.1:1 |
| `navy-300` on `navy-900` (nav text) | 8.6:1 |
| `navy-400` on `navy-900` (secondary nav text) | 5.1:1 |
| `brand-400` on `navy-900` (accent) | 7.3:1 |
| `success-600` on `success-50` | 4.9:1 |
| `warning-600` on `warning-50` | 5.2:1 |
| `danger-600` on `danger-50` | 5.6:1 |
| `info-600` on `info-50` | 5.5:1 |

The axe-core colour-contrast rule also passes in Chromium for the dashboard and a placeholder page.

## Status indicators

Statuses use `StatusBadge`: tinted surface + dot + **text label** (never colour alone). Status → tone mapping lives
with the domain enum (`SHIPMENT_STATUS_META`, `BOOKING_STATUS_META`).

## Charts

No charting dependency. The activity chart is a single-series HTML/CSS column chart (one hue, title names the series,
recessive grid, rounded data-ends, CSS hover tooltip) with a "View as table" toggle as the accessible equivalent. The
status distribution uses single-hue magnitude bars with labelled badges.

## Availability markers

- `PlannedTag` (dashed "Planned" tag) marks modules that only have a placeholder.
- `Preview` badge marks screens that run on synthetic data.
- Unavailable controls are either `disabled` with an explanatory label, or menu items with `aria-disabled` and a
  "Not yet available" description.
