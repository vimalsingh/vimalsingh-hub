# Repository Guide (`AGENTS.md`)

This file provides vendor-neutral technical context for contributors and any automated coding assistant. **This repository has zero dependency on any AI tool—see `MAINTAIN-WITHOUT-AI.md` for complete manual instructions using only a text editor, terminal, and Git.**

## Core Invariants (Must Never Be Broken)

1. **Zero Lock-In & Offline Clean Build:** `git clone` + `npm ci` + `npm run build` must succeed with no `.env` file, no external accounts, and no API keys. Never call an LLM or external network API during build or Hub runtime.
2. **Permissive Licenses Only:** Only add dependencies licensed under `MIT`, `Apache-2.0`, `ISC`, or `SIL OFL-1.1` (fonts). Run `npm run licenses` after changing `package.json`.
3. **100% Self-Hosted Assets:** Fonts (`@fontsource*`), icons (`@lucide/astro` inline SVGs), search (`pagefind`), and images (`src/assets/`) are bundled locally. Never introduce external CDNs (`fonts.googleapis.com`, `unpkg`, `jsdelivr`, etc.) or tracking scripts.
4. **Single Source of Truth:** Personal identity, domain (`vimalsingh.com`), categories, lifecycle statuses, and Honest-AI disclaimers live in `src/site.config.ts`.
5. **Strict Content Validation & Draft Safety:** All projects (`src/content/projects/*.mdx`) and lab notes (`src/content/lab-notes/*.mdx`) validate through `src/content.config.ts` (Zod). Entries with `visibility: "draft"` must never leak into production HTML, `sitemap-0.xml`, `rss.xml`, Open Graph images, or Pagefind indexes (`scripts/verify-build.mjs` enforces this automatically).
6. **Honest-AI UX:** Projects in `health`, `finance`, `fitness`, and `spirituality` must carry appropriate `disclaimerLevel` notices on cards and detail pages.

## Key Commands

- `npm run dev` — Local development server (`http://localhost:4321`)
- `npm run dev:drafts` — Local development server showing `visibility: "draft"` entries
- `npm run check` — Astro/TypeScript strict check + ESLint + Prettier check
- `npm run build` — Full production check, static Astro build, Pagefind indexing, and `verify-build.mjs` audit
- `npm run test` — Vitest unit tests + Playwright E2E and `axe-core` WCAG 2.2 AA checks
- `npm run new:project` — Scaffold a new project MDX file
- `npm run new:note` — Scaffold a new dated lab note MDX file
