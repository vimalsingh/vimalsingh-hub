# Standalone Subdomain Agent Starter (`agent-starter/`)

Copy this folder into a **separate Git repository** whenever you want to launch a new AI agent on its own subdomain (such as `travel.vimalsingh.com`).

> **Zero Hub Coupling:** `vimalsingh.com` does not import or depend on this folder. Deleting or moving it has zero impact on the Hub build.

## Features Included

- **Provider-agnostic LLM calls:** Plain Web `fetch()` against any OpenAI-compatible `/chat/completions` URL—defaults to **Local Ollama (`http://127.0.0.1:11434/v1`)** for $0 offline development, and swaps to OpenRouter, Groq, Cloudflare Workers AI, OpenAI, or Anthropic via config.
- **Secrets safety:** Reads `LLM_API_KEY` strictly from Cloudflare encrypted secrets (`npx wrangler secret put LLM_API_KEY`)—never committed to Git or exposed in browser bundles.
- **Wallet protection:** Input character cap (`4,000` chars), output `max_tokens` cap (`750`), per-IP hourly limit, and a daily UTC request circuit breaker (auto-upgrades to Cloudflare KV if `USAGE_KV` is bound).
- **Bring-Your-Own-Key (BYOK):** Built-in browser `sessionStorage` settings drawer so visitors can supply their own key at $0 cost to you.
- **`GET /api/health`:** Ready if you ever enable live status checks on the Hub.

## 5-Minute Quick Start

```bash
# 1. Copy into a new standalone project folder
cp -R agent-starter ../my-new-agent
cd ../my-new-agent

# 2. Install Wrangler + TypeScript dev dependencies
npm install

# 3. Test locally against Ollama (`ollama serve` + `ollama pull qwen2.5:7b`)
npm run dev

# 4. When ready to deploy to Cloudflare Workers:
# Edit `name`, `AGENT_NAME`, `LLM_BASE_URL`, and `LLM_MODEL` in wrangler.jsonc, then:
npx wrangler secret put LLM_API_KEY
npm run deploy
```

Then bind `<your-subdomain>.vimalsingh.com` under **Workers & Pages → Settings → Domains & Routes → Custom Domain** (full instructions in [`../AGENT-HOSTING.md`](../AGENT-HOSTING.md)).
