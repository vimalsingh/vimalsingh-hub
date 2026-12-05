# Deploying `vimalsingh.com` to Cloudflare (`DEPLOY.md`)

Your domain (`vimalsingh.com`) is already registered on Cloudflare, which makes hosting this static hub **$0/month with unlimited static bandwidth**, automatic global edge caching, and free managed SSL/TLS certificates.

> **Official Cloudflare Documentation Verification Note (Verified against `developers.cloudflare.com`):**
>
> - Both **Cloudflare Pages** and **Cloudflare Workers with Static Assets** remain fully supported on the Free plan with **free, unlimited requests and bandwidth for static assets**.
> - **What changed in Cloudflare's current dashboard & docs:**
>   1. In the Cloudflare Dashboard sidebar, both live under **Compute (Workers & Pages)** → **Create**.
>   2. Cloudflare now highlights **Workers with Static Assets** (`wrangler.jsonc` with `assets.directory: "./dist"`) as its primary forward-looking platform for new apps, while **Pages** remains the simplest click-by-click Git workflow with zero-config branch preview URLs and native `public/_headers` + `public/_redirects`.
>   3. Cloudflare's current build image preinstalls modern Node LTS (`24`) and automatically reads this repo's **`.nvmrc` (`26`)**—though setting `NODE_VERSION = 26` in Dashboard Environment Variables is still recommended so both match explicitly.
> - This repository is pre-configured so **all three options below work out of the box**.

---

## Option A (Recommended): Git-Connected Cloudflare Pages

Every `git push` to `main` automatically builds and publishes to `vimalsingh.com`, and every pull request / feature branch gets its own private preview URL.

### Step 1 — Push this repository to GitHub

1. Create a new repository on GitHub (public or private—Cloudflare Pages Free supports private repos at $0).
2. In your terminal inside this folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Vimal Singh Personal AI Project Hub"
   git branch -M main
   git remote add origin git@github.com:<your-github-username>/vimalsingh-hub.git
   git push -u origin main
   ```

### Step 2 — Connect GitHub to Cloudflare Pages

1. Sign in to [dash.cloudflare.com](https://dash.cloudflare.com/).
2. In the left sidebar, click **Compute (Workers & Pages)** (or **Workers & Pages**).
3. Click the blue **Create** button in the top right.
4. Select the **Pages** tab at the top, then click **Import an existing Git repository** (or **Connect to Git**).
5. Authorize GitHub if prompted, choose your `vimalsingh-hub` repository, and click **Begin setup**.
6. Enter these exact build settings:
   - **Project name:** `vimalsingh-hub` (gives you `vimalsingh-hub.pages.dev` as a backup URL)
   - **Production branch:** `main`
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
7. Expand **Environment variables (advanced)** → click **Add variable**:
   - **Variable name:** `NODE_VERSION`
   - **Value:** `26` _(matches `.nvmrc`)_
8. Click **Save and Deploy**. Wait ~60 seconds for the first build to turn green.

### Step 3 — Connect `vimalsingh.com` and `www.vimalsingh.com`

1. Inside your new Pages project in Cloudflare, click the **Custom domains** tab.
2. Click **Set up a custom domain** → type `vimalsingh.com` → click **Continue** → click **Activate domain** (Cloudflare automatically adds the proxied DNS record).
3. Click **Set up a custom domain** again → type `www.vimalsingh.com` → click **Activate domain**.

### Step 4 — Redirect `www.vimalsingh.com` → `https://vimalsingh.com`

1. In the left sidebar of the Cloudflare Dashboard, go to **Websites** → select **`vimalsingh.com`**.
2. Go to **Rules** → **Overview** (or **Redirect Rules**) → click **Create rule** → choose the **Redirect from WWW to root** template (or set):
   - **When incoming requests match:** Hostname equals `www.vimalsingh.com`
   - **Then:** Dynamic redirect → Expression: `concat("https://vimalsingh.com", http.request.uri.path)` → Status code: `301` (Preserve query string: **checked**).
3. Click **Deploy**.

### Step 5 — Enforce Strict HTTPS

1. Still inside your `vimalsingh.com` zone in Cloudflare Dashboard, open **SSL/TLS** → **Overview**.
2. Set encryption mode to **Full (strict)**.
3. Open **SSL/TLS** → **Edge Certificates** and verify **Always Use HTTPS** is **On**.

---

## Option B: Direct Upload From Your Laptop via Wrangler (No GitHub Needed)

If you ever want to deploy straight from your terminal without pushing to GitHub:

```bash
# 1. Build the static site + Pagefind index locally
npm run build

# 2. Deploy ./dist directly to Cloudflare Pages (opens browser login on first run)
npx wrangler pages deploy dist --project-name=vimalsingh-hub
```

---

## Option C: Cloudflare Workers with Static Assets (`wrangler.jsonc`)

This repo already includes **[`wrangler.jsonc`](./wrangler.jsonc)** configured with `"assets": { "directory": "./dist", "not_found_handling": "404-page" }`.

### When to prefer Option C over Option A

- Choose **Option A (Pages)** while the Hub is purely static and you love zero-config Git branch previews + `public/_headers`.
- Choose **Option C (Workers with Static Assets)** if you later want server-side endpoints **on the same `vimalsingh.com` domain** (for example, a live `/api/agent-status` health checker, Cloudflare KV/D1 bindings, or Cron Triggers) inside one unified Worker configuration.

### How to deploy Option C

```bash
npm run build
npx wrangler deploy
```

Then in Cloudflare Dashboard → **Workers & Pages** → `vimal-personal-ai-hub` → **Settings** → **Domains & Routes** → **Add** → **Custom Domain** → `vimalsingh.com`.

---

## Free Tier Explained ($0/Month Boundaries)

The Hub is engineered so it **never** requires a paid Cloudflare feature:

| Resource                            | Cloudflare Pages (Free)           | Cloudflare Workers + Static Assets (Free) | This Hub's Usage                |
| :---------------------------------- | :-------------------------------- | :---------------------------------------- | :------------------------------ |
| **Static Bandwidth & Requests**     | **Unlimited & $0**                | **Unlimited & $0**                        | ~100% static HTML/CSS/AVIF/WASM |
| **Max Files per Deployment**        | `20,000` files                    | `20,000` files                            | ~260 files (1.3% of limit)      |
| **Max Single File Size**            | `25 MiB`                          | `25 MiB`                                  | Largest asset < `150 KB`        |
| **CI Builds per Month**             | `500` builds/month (1 concurrent) | `3,000` build mins/month                  | Typically 5–30 builds/month     |
| **Dynamic Function / Worker Calls** | `100,000` req/day (`10ms` CPU)    | `100,000` req/day (`10ms` CPU)            | **`0` req/day** (pure static!)  |
| **Custom Domains & SSL**            | Free (up to 100 domains/project)  | Free                                      | 2 (`vimalsingh.com` + `www`)    |

---

## Optional Free, Cookieless Analytics (Off by Default)

By default, zero analytics scripts run on `vimalsingh.com`. If you later want aggregate pageview counts without cookies or banners:

1. Go to Cloudflare Dashboard → **Analytics & Logs** → **Web Analytics**.
2. Add `vimalsingh.com` with **Automatic setup** (Cloudflare injects its tiny cookieless beacon at the edge for proxied domains).
3. If you enable it, update `public/_headers` `Content-Security-Policy` to append `https://static.cloudflareinsights.com` to `script-src` and `https://cloudflareinsights.com` to `connect-src`, and add a 1-sentence note on `/privacy/`.

---

## Post-Deploy Verification & Rollback Checklist

Run through these 8 checks right after your first live deployment:

1. **HTTPS & Apex Redirect:** Visit `http://vimalsingh.com` and `https://www.vimalsingh.com` — confirm both `301` redirect cleanly to `https://vimalsingh.com/`.
2. **Sitemap & Robots:** Open `https://vimalsingh.com/robots.txt` and `https://vimalsingh.com/sitemap-index.xml` — confirm `/styleguide/` and draft projects are absent.
3. **RSS Feed:** Open `https://vimalsingh.com/rss.xml` — confirm Lab Notes XML renders cleanly.
4. **Security Headers:** Run `curl -I https://vimalsingh.com/` — confirm `content-security-policy`, `strict-transport-security`, `x-content-type-options: nosniff`, and `referrer-policy` are present.
5. **Client Search (`Cmd/Ctrl+K`):** Press `Cmd+K` on the live site and type `Wayfinder` — confirm Pagefind results appear immediately.
6. **Open Graph Social Card:** Paste `https://vimalsingh.com/` and a project URL (`https://vimalsingh.com/projects/wayfinder-travel/`) into a link previewer (or Slack/iMessage) — confirm the `1200×630` PNG card renders.
7. **Live Lighthouse Audit:** Run Chrome DevTools → **Lighthouse** (Mobile, Incognito window) on `https://vimalsingh.com/` — confirm 95+ across Performance, Accessibility, Best Practices, and SEO.
8. **Instant Rollback Test:** Know where rollback lives: Cloudflare Dashboard → **Workers & Pages** → your project → **Deployments** → click `⋯` next to any previous green deployment → **Rollback to this deployment** (takes < 5 seconds).
