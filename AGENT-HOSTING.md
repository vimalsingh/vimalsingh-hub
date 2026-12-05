# Hosting Independent Subdomain Agents (`AGENT-HOSTING.md`)

In your **Hub + Agents** architecture:

- **`vimalsingh.com` (The Hub)** is a calm static directory—it never runs your agents or holds LLM API keys.
- **`<agent>.vimalsingh.com` (Each Agent)** lives in its **own Git repository** and deploys as its **own isolated Cloudflare Worker or Pages project** (or on an external host like Fly.io / Railway / Hugging Face Spaces).

If one experimental agent hits its daily rate cap or gets paused, `vimalsingh.com` and every other agent keep humming untouched.

---

## 1. End-to-End Workflow: Launching a New Subdomain Agent

Suppose you build a new agent called **Wayfinder** and want it live at **`https://travel.vimalsingh.com`**:

### Step 1 — Start from `agent-starter/` in a separate repo

Copy the standalone [`agent-starter/`](./agent-starter/) directory into a brand-new folder outside this repo:

```bash
cp -R agent-starter ../wayfinder-agent
cd ../wayfinder-agent
npm install
npm run dev
```

### Step 2 — Store your LLM API key ONLY in Cloudflare Secrets

**Never** put API keys in `wrangler.jsonc`, `.env` files tracked by Git, or client-side JavaScript.

```bash
# Prompts securely in your terminal; encrypted at rest on Cloudflare's edge
npx wrangler secret put LLM_API_KEY
```

For local testing on your Mac, put development keys in `.dev.vars` (which Wrangler reads locally and `.gitignore` blocks from Git)—or use **local Ollama** with no API key at all!

### Step 3 — Deploy the Agent Worker

```bash
npx wrangler deploy
```

### Step 4 — Bind `travel.vimalsingh.com` in Cloudflare (Zero Manual DNS Guesswork)

1. Open [dash.cloudflare.com](https://dash.cloudflare.com/) → **Compute (Workers & Pages)** → select your deployed `wayfinder-agent` Worker.
2. Go to **Settings** → **Domains & Routes** → click **+ Add** → select **Custom Domain**.
3. Type **`travel.vimalsingh.com`** and click **Add Custom Domain**.
   - Cloudflare automatically creates the proxied DNS record inside your `vimalsingh.com` zone and provisions an SSL certificate in ~30 seconds!
   - _(Tip: Once your subdomain works, you can disable the default `*.workers.dev` URL under **Domains & Routes** so all traffic uses `travel.vimalsingh.com`.)_

_(Hosting externally instead—e.g., on Fly.io or Render? Go to Cloudflare Dashboard → Websites → `vimalsingh.com` → **DNS** → **Records** → **Add record** → Type `CNAME`, Name `travel`, Target `<your-external-host>`, and follow that host's SSL instructions.)_

### Step 5 — Link it from the Hub

Back in this Hub repository:

1. Run `npm run new:project` (or edit `src/content/projects/wayfinder-travel.mdx`).
2. Set `links.appUrl: "https://travel.vimalsingh.com"`, `status: "live"`, and `visibility: "public"`.
3. Run `npm run build` and `git push`. Your Hub now showcases the full case study at `vimalsingh.com/projects/wayfinder-travel/` with an **"Open agent ↗"** button launching `travel.vimalsingh.com` in a new tab!

---

## 2. Provider-Agnostic Model Design (No LLM Lock-In)

Never couple your agents to a single vendor's proprietary SDK when standard HTTP `fetch()` against an **OpenAI-compatible `/v1/chat/completions` endpoint** works across almost the entire ecosystem!

By reading just three variables (`LLM_BASE_URL`, `LLM_MODEL`, `LLM_API_KEY`), the exact same Worker code swaps providers in 10 seconds:

| Provider / Mode            | `LLM_BASE_URL`                                             | Example `LLM_MODEL`                        | Cost                          |
| :------------------------- | :--------------------------------------------------------- | :----------------------------------------- | :---------------------------- |
| **Local Ollama (Mac dev)** | `http://127.0.0.1:11434/v1`                                | `qwen2.5:7b` or `llama3.2`                 | **$0 (100% offline)**         |
| **Cloudflare Workers AI**  | `https://api.cloudflare.com/client/v4/accounts/<ID>/ai/v1` | `@cf/meta/llama-3.3-70b-instruct-fp8-fast` | Free daily neurons tier       |
| **OpenRouter (Free/Paid)** | `https://openrouter.ai/api/v1`                             | `meta-llama/llama-3.3-70b-instruct:free`   | $0 free models or prepaid cap |
| **Groq**                   | `https://api.groq.com/openai/v1`                           | `llama-3.3-70b-versatile`                  | Free dev tier / low cost      |
| **OpenAI**                 | `https://api.openai.com/v1`                                | `gpt-4o-mini`                              | Prepaid credit cap            |
| **Anthropic**              | `https://api.anthropic.com/v1`                             | `claude-3-5-haiku-latest`                  | Prepaid credit cap            |

---

## 3. Four Layers of Wallet Protection (Zero Surprise Bills)

Whenever you publish a public agent URL on the open internet, assume bots or a sudden Hacker News spike could hit it. Combine all four layers:

1. **Prepaid Provider Cap (Hard Ceiling at the Source):**
   - Use providers where **auto-recharge is OFF** and set a strict monthly hard spend limit (for example, **$5/month** on OpenRouter/OpenAI/Anthropic). Even if every other check failed, your bill literally cannot exceed $5.
2. **Input & Output Token Caps in Code:**
   - Reject request bodies larger than e.g. `4,000` characters (`HTTP 413`) and always pass `max_tokens: 800` to the model API.
3. **Per-IP Rate Limiting + Daily Circuit Breaker in the Worker:**
   - Limit each IP (e.g., `10 requests / hour`) and enforce a **global daily request counter** (e.g., `200 requests / UTC day` via Cloudflare Workers Rate Limiting binding or KV counter). Once hit, return a friendly `429` message inviting the visitor to try again tomorrow or use Bring-Your-Own-Key!
4. **Cloudflare WAF Bot Fight Mode (Free):**
   - In Cloudflare Dashboard → `vimalsingh.com` → **Security** → **Bots**, turn on **Bot Fight Mode** (free) to block automated scrapers at the edge before your Worker even wakes up.

---

## 4. Bring-Your-Own-Key (BYOK) Pattern ($0 Hosting Forever)

For power-user tools (like `SpecCritique` or `Fee Translator`), supporting **BYOK** means visitors can use your live agent unlimited times at **$0 API cost to you**:

1. **How it works safely:**
   - The visitor pastes their own API key (or selects `http://localhost:11434/v1` for local Ollama) in a small settings drawer in the browser.
   - Store the key in **`sessionStorage`** (cleared automatically when they close the browser tab—less persistent exposure than `localStorage`).
   - Either call the provider's CORS-enabled endpoint directly from the browser (`OpenRouter` and local `Ollama` support browser CORS natively!) or pass it via an `X-User-API-Key` header to your stateless Worker, which forwards it in memory and **never logs or stores it**.
2. **Label it clearly on the Hub:**
   - Set `agentInfo.costToUse: "bring-your-own-key"` in the project's `.mdx` file so your Hub displays a clear **`BYOK`** badge upfront.
