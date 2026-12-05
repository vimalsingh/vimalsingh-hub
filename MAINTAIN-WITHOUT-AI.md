# Maintaining This Site Without Any AI Tool (`MAINTAIN-WITHOUT-AI.md`)

Everything on `vimalsingh.com` is plain text, Markdown, CSS variables, and TypeScript stored in Git. You only ever need **three free tools**:

1. Any text editor (VS Code, Zed, Vim, TextEdit in plain-text mode, etc.)
2. Your macOS Terminal
3. Git

---

## 1. Edit Your Bio, Tagline, Email, or Social Links

Open **[`src/site.config.ts`](./src/site.config.ts)** and look for `SITE_CONFIG`:

```ts
export const SITE_CONFIG = {
  name: 'Vimal Singh',
  domain: 'vimalsingh.com',
  siteUrl: 'https://vimalsingh.com',
  tagline: "Product mind, builder's hands: AI projects made to be useful",
  bio: "I'm a product person who loves technology and builds AI tools to make everyday life easier. These are my projects, shared in the hope they help you too.",
  email: 'hello@vimalsingh.com',
  socials: [
    // Add links whenever you are ready, e.g.:
    // { label: 'GitHub', url: 'https://github.com/vimalsingh' },
    // { label: 'LinkedIn', url: 'https://www.linkedin.com/in/vimalsingh' },
  ],
  ...
```

Save the file, run `npm run build` to verify, and commit.

---

## 2. Add a New Project (Two Ways)

### Way A: Using the built-in CLI helper (fastest)

In your terminal at the repo root:

```bash
npm run new:project
```

Answer the prompts (or pass flags directly):

```bash
npm run new:project -- --title "Habit Compass" --category fitness --type agent --status building --visibility public
```

This creates `src/content/projects/habit-compass.mdx` with valid frontmatter.

### Way B: Copy `_TEMPLATE.mdx` manually in Finder or Terminal

```bash
cp src/content/projects/_TEMPLATE.mdx src/content/projects/my-new-agent.mdx
```

Open `src/content/projects/my-new-agent.mdx` in your text editor and fill in the top YAML block:

- `title`: Display name (`2–80` characters).
- `slug`: URL slug matching the filename (`my-new-agent` → `/projects/my-new-agent/`).
- `summary`: One crisp sentence, **maximum 160 characters**.
- `category`: Must match one slug in `src/site.config.ts` (`tech`, `finance`, `health`, `fitness`, `spirituality`, `learning`, `everyday-life`, `creative`).
- `type`: One of `agent`, `app`, `tool`, `experiment`, `dataset`, `write-up`.
- `status`: One of `idea`, `building`, `beta`, `live`, `paused`, `archived`.
- `isSample`: Set to `false` for your real projects! (To remove the starter sample projects, simply delete any `.mdx` files with `isSample: true` in `src/content/projects/`.)
- `cover`: Place a `.png`, `.jpg`, or `.webp` image in `src/assets/covers/` and set `src: "../../assets/covers/your-image.png"` plus descriptive `alt` text (at least 10 characters).
- `capabilities`: **3 to 5** short bullet strings.
- `links`: Add `appUrl: "https://your-agent.vimalsingh.com"` when deployed, or leave `links: {}` while building.
- `disclaimerLevel`: Use `"health"`, `"finance"`, `"spiritual"`, `"general"`, or `"none"`.
- `visibility`: Keep `"draft"` while writing (preview locally with `npm run dev:drafts`), then change to `"public"` when ready to publish.

Always test before pushing:

```bash
npm run build
```

---

## 3. Privacy & Safety Checklist Before Publishing Any Project

Before changing `visibility: "draft"` to `visibility: "public"` or running `git push`, check all six items:

- [ ] **No secrets or keys:** Confirm zero API keys, tokens, webhook URLs, or passwords appear in Markdown, screenshots, or code (`git diff` before committing).
- [ ] **No personal health, financial, or family data:** Ensure screenshots and sample prompts use **synthetic/placeholder numbers and names**—never real lab panels, bank rows, account numbers, home addresses, or private travel dates.
- [ ] **Image EXIF & browser chrome:** Crop screenshots so bookmarks bars, personal email tabs, and private URLs are not visible.
- [ ] **Honest-AI disclaimer level:** Confirm `disclaimerLevel` is set to `"health"` (for Health/Fitness), `"finance"` (for Finance), or `"spiritual"` (for Spirituality).
- [ ] **Subdomain spend guardrails:** If `links.appUrl` points to a live LLM-backed app, confirm rate limiting and a daily spend cap are active on that Worker (see [`AGENT-HOSTING.md`](./AGENT-HOSTING.md)).
- [ ] **Build verification passes:** `npm run build` prints `Build verification PASSED`.

---

## 4. Add a Dated Lab Note (Appears on `/lab-notes/`, RSS & Project Timeline)

```bash
npm run new:note
```

Or copy `src/content/lab-notes/_TEMPLATE.mdx` to `src/content/lab-notes/2026-12-15-short-slug.mdx`.

- Set `projectSlug: "wayfinder-travel"` (matching any project's `slug`) to make the note appear **automatically** inside that project's **Project Update Timeline**!

---

## 5. Add a New Category

1. Open **[`src/site.config.ts`](./src/site.config.ts)** and add one object to the `CATEGORIES` array (give it a lowercase `slug`, `label`, `shortDescription`, `intro`, `icon`, light/dark hex colors, and `defaultDisclaimer`).
2. Open **[`src/styles/tokens.css`](./src/styles/tokens.css)** and add two CSS variables under `:root` and `[data-theme="dark"]`, plus one `[data-category="your-slug"]` mapping line (~4 lines total).
3. Run `npm run build`—the new `/category/your-slug/` landing page, Open Graph image, footer link, and filter dropdown option are created automatically.

---

## 6. Change Colors or Fonts

### Changing colors

Open **[`src/styles/tokens.css`](./src/styles/tokens.css)**:

- Light-mode paper, ink, and terracotta brand tokens live at the top under `:root { ... }`.
- Dark-mode warm charcoal and sunlit terracotta tokens live under `[data-theme="dark"] { ... }`.
- Preview your changes across every component at `http://localhost:4321/styleguide/` and run `npm test` so `axe-core` verifies your new colors still meet WCAG 2.2 AA contrast (`>= 4.5:1`).

### Changing fonts (staying 100% self-hosted)

1. Browse permissive open-license (`SIL OFL-1.1`) packages at [fontsource.org](https://fontsource.org/).
2. Install the package: e.g. `npm install @fontsource-variable/newsreader`.
3. Replace the `@import` line and `--font-serif` / `--font-sans` / `--font-mono` variable in [`src/styles/tokens.css`](./src/styles/tokens.css), and update the `<link rel="preload">` import in [`src/components/layout/SeoHead.astro`](./src/components/layout/SeoHead.astro).

---

## 7. Upgrade Dependencies Safely

Every few months:

```bash
# 1. See outdated packages
npm outdated

# 2. Update safe minor/patch releases
npm update

# 3. Regenerate and verify open-source licenses
npm run licenses

# 4. Run full typecheck, lint, build, and accessibility tests
npm run check
npm run build
npm test
```

If any command fails, `git checkout -- package.json package-lock.json && npm ci` rolls you right back cleanly.

---

## 8. Publish Changes to Your Live Website

```bash
git status
git add .
git commit -m "Add new project: Habit Compass"
git push origin main
```

If connected via Cloudflare Pages / Workers Git integration (Option A in [`DEPLOY.md`](./DEPLOY.md)), pushing to `main` builds and deploys automatically in ~60 seconds. Or deploy directly from your terminal anytime with `npm run build && npx wrangler pages deploy dist --project-name=vimal-personal-ai-hub`.
