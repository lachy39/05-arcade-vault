# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Arcade Vault: an online game platform where players compete for the highest score. The README says it follows a spec-driven workflow (`/spec` and `/spec-impl`, skills from `Klerith/fernando-skills`, installed with `npx skills@latest add Klerith/fernando-skills`). The codebase is currently a fresh Create Next App scaffold (only `app/layout.tsx`, `app/page.tsx`, `app/globals.css`).

## Skills

Usa siempre /frontend-design para diseñar interfaz de usuario.

## Next.js specifics

- Next.js 16.5 with React 19 — it differs from older versions. `AGENTS.md` requires reading the relevant guide in `node_modules/next/dist/docs/` (start at `index.md`; App Router docs under `app/`) before writing Next.js code, and heeding deprecation notices.
- `next.config.ts` enables `cacheComponents`, `partialPrefetching` and `experimental.agentFeedback`. With Cache Components, uncached dynamic data access (e.g. `cookies()`, `Date.now()`, `Math.random()`, uncached fetches) outside `<Suspense>` triggers blocking-prerender errors; see `node_modules/next/dist/docs/messages/blocking-prerender-*.md`.
- Tailwind CSS v4 is wired through a Turbopack rule (`@tailwindcss/turbopack` loader for `*.css`) in `next.config.ts`, not through PostCSS.
- Path alias: `@/*` maps to the repo root (e.g. `@/app/...`).
- `AGENTS.md` is rewritten by `next dev`; keep it committed rather than deleting it.
