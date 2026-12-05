# Vimal Singh — Personal AI Project Hub (`vimalsingh.com`)

A fast, warm-editorial, static portfolio and directory of independent AI agents and tools built by **Vimal Singh** (_"Product mind, builder's hands: AI projects made to be useful"_).

## Zero Lock-In Guarantee

- **100% static & self-contained:** `git clone` + `npm ci` + `npm run build` succeeds offline on any clean machine with **no accounts, no `.env` file, and no API keys**.
- **Zero AI runtime calls:** The hub never calls an LLM at build time or runtime.
- **100% permissive open source:** Every direct dependency is licensed under `MIT`, `Apache-2.0`, `ISC`, or `SIL OFL-1.1` (see [`LICENSES.md`](./LICENSES.md)).
- **100% self-hosted assets:** Variable fonts (`Fraunces`, `DM Sans`, `JetBrains Mono`), inline Lucide SVG icons, responsive `AVIF`/`WebP` images, build-time Open Graph `PNG` cards, and `Pagefind` client search all live inside your build—zero Google Fonts or third-party CDNs.
- **Plain files in Git:** Every project and lab note is a human-readable `.mdx` file validated at build time with Zod. See [`MAINTAIN-WITHOUT-AI.md`](./MAINTAIN-WITHOUT-AI.md) to edit everything with just a text editor, terminal, and Git.

---

## Prerequisites

- **Node.js `22+` (`26` Active LTS pinned in `.nvmrc`)** and `npm`
  - Check with `node -v`.
  - If your macOS terminal still points to an older Node version (such as Node 16), install the official Apple Silicon LTS binary from [nodejs.org](https://nodejs.org/) or use `fnm` / `nvm`:
    ```bash
    # Example with fnm or nvm:
    nvm install && nvm use
    ```
- **Git**

---

## Quick Start (Local Playground)

```bash
# 1. Install exact locked dependencies
npm ci

# 2. Start local dev server with hot reload at http://localhost:4321
npm run dev

# 3. Preview draft projects locally (hidden from production builds)
npm run dev:drafts

# 4. Run full production build (typecheck + Astro + Pagefind + verification)
npm run build

# 5. Serve the exact production dist/ folder locally
npm run preview
```

### All Available Scripts

| Command               | What it does                                                                                    |
| :-------------------- | :---------------------------------------------------------------------------------------------- |
| `npm run dev`         | Starts local dev server at `http://localhost:4321` (excludes drafts)                            |
| `npm run dev:drafts`  | Starts local dev server including `visibility: "draft"` entries                                 |
| `npm run build`       | Runs `astro check`, builds static `dist/`, runs `pagefind`, and runs `scripts/verify-build.mjs` |
| `npm run preview`     | Serves the built `dist/` folder locally to test what deploys                                    |
| `npm run check`       | Runs strict TypeScript/Astro checks, ESLint, and Prettier formatting check                      |
| `npm run format`      | Auto-formats code files with Prettier                                                           |
| `npm run test`        | Runs Vitest unit tests + Playwright E2E and `axe-core` WCAG 2.2 AA accessibility checks         |
| `npm run new:project` | Interactive/CLI generator creating a new `.mdx` file in `src/content/projects/`                 |
| `npm run new:note`    | Interactive/CLI generator creating a new dated `.mdx` file in `src/content/lab-notes/`          |
| `npm run licenses`    | Regenerates and audits [`LICENSES.md`](./LICENSES.md) from `node_modules`                       |

> **Hidden Living Styleguide:** Visit `http://localhost:4321/styleguide/` locally to inspect all color tokens, fluid typography, Honest-AI callouts, and all 14 design-system components in both Light and Dark themes (`noindex`, excluded from `sitemap.xml` and Pagefind).

---

## Folder Structure

```text
.
├── .nvmrc                      # Pinned Node LTS version (26)
├── astro.config.mjs            # Static Astro + MDX + Sitemap + Tailwind Vite config
├── wrangler.jsonc              # Cloudflare Workers Static Assets config (Option C)
├── public/                     # Static root files (_headers, _redirects, favicon, manifest, security.txt)
├── scripts/
│   ├── new-project.mjs         # CLI to scaffold a new project MDX entry
│   ├── new-note.mjs            # CLI to scaffold a new lab note MDX entry
│   ├── generate-covers.mjs     # Deterministic local cover & icon PNG generator
│   ├── generate-licenses.mjs   # Dependency license auditor -> LICENSES.md
│   └── verify-build.mjs        # Post-build check (no draft leaks, no external CDNs)
├── src/
│   ├── site.config.ts          # SINGLE SOURCE OF TRUTH: name, domain, bio, categories, disclaimers
│   ├── content.config.ts       # Strict Zod schemas for projects & labNotes
│   ├── assets/covers/          # Self-hosted raster cover & gallery illustrations
│   ├── components/
│   │   ├── layout/             # BaseLayout, Header, Footer, SeoHead, AgentSpecCard
│   │   └── ui/                 # All 14 design-system components + Emblem & CategoryIcon
│   ├── content/
│   │   ├── projects/           # Project MDX files + _TEMPLATE.mdx
│   │   └── lab-notes/          # Dated Lab Note MDX files + _TEMPLATE.mdx
│   ├── pages/                  # File-based routes (/, /projects/, /category/[slug]/, /og/..., /rss.xml)
│   ├── styles/tokens.css       # "Terracotta & Ink" light/dark tokens, print CSS, reduced-motion rules
│   └── utils/                  # Typed content queries & deterministic UTC date helpers
├── tests/                      # Vitest unit tests & Playwright + axe-core WCAG 2.2 AA tests
└── agent-starter/              # Standalone copy-paste Cloudflare Worker + UI starter for new agents
```

---

## Companion Guides

- **[`MAINTAIN-WITHOUT-AI.md`](./MAINTAIN-WITHOUT-AI.md):** Step-by-step manual instructions for adding projects, categories, lab notes, changing colors/fonts, privacy checks, and upgrading packages without any AI tool.
- **[`DEPLOY.md`](./DEPLOY.md):** Beginner-friendly, click-by-click Cloudflare deployment guide (Pages Git integration, Wrangler upload, and Workers Static Assets) + Free Tier limits and post-deploy checklist.
- **[`AGENT-HOSTING.md`](./AGENT-HOSTING.md):** How to host each AI agent on its own subdomain (`<name>.vimalsingh.com`) with Cloudflare secrets, rate limits, spend caps, local Ollama support, and BYOK.
- **[`LICENSES.md`](./LICENSES.md):** Complete open-source license inventory.

---

## Troubleshooting

- **`Unsupported engine` or syntax error on `npm run dev`:** Check `node -v`. Make sure you are running Node `22+` (`26` recommended via `.nvmrc`).
- **Build fails with a Zod validation error:** Read the terminal message—it names the exact `.mdx` file and field (for example, `summary` longer than 160 characters, missing image `alt` text, or fewer than 3 `capabilities` bullets).
- **Search modal in `npm run dev` vs `npm run preview`:** During `npm run dev`, search automatically uses `/search-index.json`. After `npm run build`, `npm run preview` uses the full compiled `/pagefind/` WASM index.
- **Playwright browser missing when running `npm test`:** Run `npx playwright install chromium` once to download the local headless Chromium binary.
