/**
 * Provider-Agnostic Subdomain Agent Worker
 *
 * - Zero vendor SDKs: uses standard Web `fetch()` against any OpenAI-compatible
 *   `/chat/completions` endpoint (Local Ollama, OpenRouter, Groq, Workers AI, OpenAI, etc.).
 * - Secrets isolation: reads `env.LLM_API_KEY` strictly from Cloudflare Secrets.
 * - Wallet guardrails: enforces input size cap, output `max_tokens`, per-IP hourly limit,
 *   and a UTC daily circuit breaker (with optional KV persistence).
 * - Optional BYOK: accepts transient `X-User-API-Key` header without logging or storing it.
 */

export interface Env {
  ASSETS: Fetcher;
  AGENT_NAME: string;
  HUB_URL: string;
  LLM_BASE_URL: string;
  LLM_MODEL: string;
  LLM_API_KEY?: string;
  MAX_REQ_PER_IP_PER_HOUR: string;
  DAILY_GLOBAL_REQ_CAP: string;
  ALLOW_BYOK: string;
  /** Optional Cloudflare KV namespace binding for multi-isolate rate counters */
  USAGE_KV?: KVNamespace;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequestBody {
  messages?: ChatMessage[];
}

const SYSTEM_PROMPT = [
  'You are a focused, calm everyday utility agent created by Vimal Singh.',
  'Organize options clearly, surface assumptions explicitly, and remind the user to review recommendations before acting.',
  'Never provide medical diagnoses, fiduciary financial advice, or legal counsel.',
].join(' ');

const MAX_INPUT_CHARS = 4000;
const MAX_TURNS = 10;
const MAX_OUTPUT_TOKENS = 750;

// Isolate-level fallback counters when USAGE_KV is not bound
const ipBuckets = new Map<string, { count: number; resetAt: number }>();
let dailyCounter = { day: '', count: 0 };

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

async function checkAndIncrementLimits(
  ip: string,
  env: Env
): Promise<{ allowed: boolean; reason?: string }> {
  const maxPerIp = Number(env.MAX_REQ_PER_IP_PER_HOUR || '15');
  const dailyCap = Number(env.DAILY_GLOBAL_REQ_CAP || '250');
  const todayUtc = new Date().toISOString().slice(0, 10);
  const now = Date.now();

  // 1. Check global daily circuit breaker
  if (env.USAGE_KV) {
    const dayKey = `daily:${todayUtc}`;
    const currentDaily = Number((await env.USAGE_KV.get(dayKey)) || '0');
    if (currentDaily >= dailyCap) {
      return {
        allowed: false,
        reason:
          'Daily free usage cap reached for today. Try again tomorrow or add your own API key (BYOK) in Settings.',
      };
    }
    await env.USAGE_KV.put(dayKey, String(currentDaily + 1), { expirationTtl: 90000 });
  } else {
    if (dailyCounter.day !== todayUtc) {
      dailyCounter = { day: todayUtc, count: 0 };
    }
    if (dailyCounter.count >= dailyCap) {
      return {
        allowed: false,
        reason:
          'Daily free usage cap reached for today. Try again tomorrow or use Bring-Your-Own-Key (BYOK).',
      };
    }
    dailyCounter.count += 1;
  }

  // 2. Check per-IP hourly window
  const existing = ipBuckets.get(ip);
  if (!existing || now > existing.resetAt) {
    ipBuckets.set(ip, { count: 1, resetAt: now + 3600_000 });
    return { allowed: true };
  }
  if (existing.count >= maxPerIp) {
    return {
      allowed: false,
      reason: `Hourly rate limit (${maxPerIp} requests/hour) reached. Pause briefly or switch to BYOK in Settings.`,
    };
  }
  existing.count += 1;
  return { allowed: true };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint (compatible with future Hub live status badges)
    if (url.pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse({
        status: 'ok',
        agent: env.AGENT_NAME,
        model: env.LLM_MODEL,
        byokSupported: env.ALLOW_BYOK === 'true',
      });
    }

    if (url.pathname === '/api/chat' && request.method === 'POST') {
      const byokAllowed = env.ALLOW_BYOK === 'true';
      const userKey = byokAllowed
        ? request.headers.get('X-User-API-Key')?.trim() || ''
        : '';
      const userBaseUrl = byokAllowed
        ? request.headers.get('X-User-Base-Url')?.trim() || ''
        : '';
      const userModel = byokAllowed
        ? request.headers.get('X-User-Model')?.trim() || ''
        : '';

      // Enforce server budget guardrails whenever using the host's own key
      if (!userKey) {
        const clientIp = request.headers.get('CF-Connecting-IP') || 'local';
        const quota = await checkAndIncrementLimits(clientIp, env);
        if (!quota.allowed) {
          return jsonResponse({ error: quota.reason }, 429);
        }
      }

      let payload: ChatRequestBody;
      try {
        payload = (await request.json()) as ChatRequestBody;
      } catch {
        return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
      }

      const rawMessages = Array.isArray(payload.messages)
        ? payload.messages.slice(-MAX_TURNS)
        : [];
      if (rawMessages.length === 0) {
        return jsonResponse({ error: 'Provide at least one user message.' }, 400);
      }

      const sanitized = rawMessages
        .filter(
          (m) =>
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.content === 'string'
        )
        .map((m) => ({
          role: m.role,
          content: m.content.trim().slice(0, MAX_INPUT_CHARS),
        }));

      const totalChars = sanitized.reduce((acc, m) => acc + m.content.length, 0);
      if (totalChars > MAX_INPUT_CHARS * 2) {
        return jsonResponse(
          { error: `Input too long (limit ${MAX_INPUT_CHARS * 2} characters).` },
          413
        );
      }

      const targetBaseUrl = (userBaseUrl || env.LLM_BASE_URL).replace(/\/+$/, '');
      const targetModel = userModel || env.LLM_MODEL;
      const effectiveKey = userKey || env.LLM_API_KEY || '';

      const isLocalOllama =
        targetBaseUrl.includes('127.0.0.1:11434') ||
        targetBaseUrl.includes('localhost:11434');

      if (!effectiveKey && !isLocalOllama) {
        return jsonResponse(
          {
            error:
              'No server API key configured yet. Run `npx wrangler secret put LLM_API_KEY`, run local Ollama, or enter a BYOK key in Settings.',
          },
          503
        );
      }

      try {
        const upstream = await fetch(`${targetBaseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(effectiveKey ? { Authorization: `Bearer ${effectiveKey}` } : {}),
          },
          body: JSON.stringify({
            model: targetModel,
            max_tokens: MAX_OUTPUT_TOKENS,
            temperature: 0.3,
            messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...sanitized],
          }),
          signal: AbortSignal.timeout(25_000),
        });

        if (!upstream.ok) {
          return jsonResponse(
            { error: `Model upstream returned HTTP ${upstream.status}.` },
            502
          );
        }

        const data = (await upstream.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const reply =
          data.choices?.[0]?.message?.content?.trim() ||
          'No response returned by the model.';

        return jsonResponse({ reply, model: targetModel });
      } catch {
        return jsonResponse(
          {
            error:
              'Could not reach model endpoint. If testing locally, verify `ollama serve` is running.',
          },
          502
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};
