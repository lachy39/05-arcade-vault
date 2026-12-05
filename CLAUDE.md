# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Arcade Vault: an online game platform where players compete for the highest score. The README says it follows a spec-driven workflow (`/spec` and `/spec-impl`, skills from `Klerith/fernando-skills`, installed with `npx skills@latest add Klerith/fernando-skills`). Specs live in `specs/NN-slug.md` (workflow settings in `specs/.spec-config.yml`); UI text is in Spanish.

## Current state

- **SPEC 01 (implemented):** MVP with 5 screens, mock data, simulated session and scores in `localStorage`. There is no backend, real auth or playable game yet.
- **SPEC 02 (implemented):** `/` is the landing page from `references/templates/home-about` and the library moved to `/biblioteca`.
- **SPEC 03 (implemented):** `/acerca` is the About page from `references/templates/home-about` (`about.jsx`): "Acerca de" with 3 highlights, a pixel divider and a contact form. The form is simulated: no email is sent and nothing is saved; real sending is not implemented.
- Known, from SPEC 01: in `next dev`, `/juegos/[id]` and `/juegos/[id]/jugar` log a `params accessed outside of <Suspense>` error (`instant-shell-url-data`) in the browser console. `npm run build` is clean.
- `references/templates/home-about` is a design reference (React + Babel prototype with `home.jsx`, `about.jsx`, `nav.jsx`, `styles.css`), not production code. It is excluded from lint.

## Routes

| Route | Behavior |
| ----- | -------- |
| `/` | Landing (`components/home.tsx`, server component): hero with floating silhouettes, `// 01` features, `// 02` six mini game cards, stats band, `// 03` live activity (mock), `// 04` pricing + FAQ, final CTA. Sections with `.reveal` get `.in` from `RevealObserver`. |
| `/biblioteca` | Library: search box, category chips (`TODOS`, `ARCADE`, `PUZZLE`, `SHOOTER`, `VERSUS`), grid of 8 game cards (`components/library.tsx`). |
| `/juegos/[id]` | Game detail with a 10-row ranking. Static (`generateStaticParams`); unknown id calls `notFound()`. |
| `/juegos/[id]/jugar` | Player with a simulated game: score rises by itself, pause, `FIN`, game-over modal, save score. Level is derived from the score (`floor(score / 2500) + 1`); lives are decorative. |
| `/auth` | Fake login/sign-up tabs plus "play as guest". Social buttons do nothing. No validation. |
| `/salon` | Hall of fame: tab per game, podium, 12-row table, "your best score" row when signed in. |
| `/acerca` | About (`components/about.tsx`, server component): `▸ ACERCA DE` hero with 3 highlights, divider, `▸ CONTACTO` with `ContactForm`. Empty fields shake the form; with all 3 filled it shows the `VAULT-OS // TERMINAL` success screen and discards the data (no network, no `localStorage`). Sections with `.reveal` use `RevealObserver`. |

`app/layout.tsx` wraps everything in `AuthProvider` with `Nav` (4 links: `Inicio`, `Biblioteca`, `Salón de la Fama`, `Acerca de`; mobile side panel; active link via `usePathname`, `Biblioteca` also active on `/juegos/*`) and `Footer`. Login redirects to `/`. Fonts (Press Start 2P, JetBrains Mono, Courier Prime) load through `next/font`.

## Code layout

- `lib/games.ts`: `GAMES` (8 games, with `id` used as URL slug) and `CATS`.
- `lib/scores.ts`: `seededScores` (deterministic rankings, no `Math.random()`) and `mergeRankings` (seeded rows plus saved scores).
- `lib/storage.ts`: safe `localStorage` access. Missing, corrupt or blocked storage is treated as "no data" and never throws.
- `lib/use-saved-scores.ts`: client hook for saved scores.
- `lib/home-data.ts`: static mock for the landing (`LATEST_SCORES`, `TOP_PLAYERS`). Game names come from `GAMES` by `gameId`; "hace 2 min" texts are fixed.
- `components/`: `auth-provider`, `auth-form`, `nav`, `footer`, `library`, `game-card`, `leaderboard`, `game-player`, `hall-of-fame`, `home`, `floating-silhouettes`, `feature-icon`, `reveal-observer` (the only client component of the landing, also mounted on `/acerca`), `about`, `highlight-icon`, `contact-form` (client component, simulated sending).
- `app/globals.css`: all styles as plain CSS classes (neon theme, covers, player, salon). Tailwind is imported, but the UI uses these classes. Reuse them; if a prototype class is missing, copy it from `references/templates/*/styles.css`.

## Persistence

Only `localStorage`, with versioned keys:

- `av:v1:user`: `{ "name": string }` (max 10 chars, uppercase; empty becomes `PLAYER1`). Absent for guests.
- `av:v1:scores`: `SavedScore[]` (`game`, `name`, `score`, `at`). Saving dispatches the `av:storage` event so the current tab updates.

Client components read storage with `useSyncExternalStore` and a server snapshot of `null`/`[]` to avoid hydration errors. Do not read `localStorage` during render.

## Skills

Usa siempre /frontend-design para diseñar interfaz de usuario.

## Next.js specifics

- Next.js 16.5 with React 19 — it differs from older versions. `AGENTS.md` requires reading the relevant guide in `node_modules/next/dist/docs/` (start at `index.md`; App Router docs under `app/`) before writing Next.js code, and heeding deprecation notices.
- `next.config.ts` enables `cacheComponents`, `partialPrefetching` and `experimental.agentFeedback`. With Cache Components, uncached dynamic data access (e.g. `cookies()`, `Date.now()`, `Math.random()`, uncached fetches) outside `<Suspense>` triggers blocking-prerender errors; see `node_modules/next/dist/docs/messages/blocking-prerender-*.md`.
- Tailwind CSS v4 is wired through a Turbopack rule (`@tailwindcss/turbopack` loader for `*.css`) in `next.config.ts`, not through PostCSS.
- Path alias: `@/*` maps to the repo root (e.g. `@/app/...`).
- `AGENTS.md` is rewritten by `next dev`; keep it committed rather than deleting it.
