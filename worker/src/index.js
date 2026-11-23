/**
 * Cloudflare Worker "sisyfuz-counter": the press-button counter of sisyfuz.com.
 *
 * The site cannot write to Sanity itself (that would expose the write token),
 * so it asks this worker, and the worker adds 1 to the counter in Sanity.
 *
 * Route:   POST /   adds 1 and answers { count }. Only for requests coming
 *                   from the site (see ALLOWED_ORIGINS), max 15 per 10 s per IP.
 * Secret:  SANITY_WRITE_TOKEN (a Sanity token with Editor rights).
 *          Set it once with: cd worker && npx wrangler secret put SANITY_WRITE_TOKEN
 * Deploy:  cd worker && npx wrangler deploy
 *          (or run the "Deploy Cloudflare Worker" workflow on GitHub by hand)
 * Tests:   node --test test/worker.test.js
 */

const ALLOWED_ORIGINS = [
  "https://sisyfuz.com",
  "http://localhost:5173", // npm run dev
  "http://localhost:4173", // npm run preview
];

const SANITY_MUTATE_URL = "https://gt7prmxg.api.sanity.io/v2026-04-17/data/mutate/production";
const COUNTER_ID = "site-button-counter";

const RATE_LIMIT = 15;
const RATE_WINDOW_MS = 10_000;

/** Thrown when Sanity fails; the visitor only sees a generic 502. */
class UpstreamError extends Error {}

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "600",
    Vary: "Origin",
  };
}

function json(data, status, origin, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders(origin), "Content-Type": "application/json", ...extraHeaders },
  });
}

// Fallback limiter, used only when the RATE_LIMITER binding from wrangler.toml
// is missing (local tests). It remembers recent request times per IP.
const recentRequests = new Map();

function overMemoryLimit(ip) {
  const now = Date.now();
  const times = (recentRequests.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  const over = times.length >= RATE_LIMIT;
  if (!over) times.push(now);
  recentRequests.set(ip, times);
  if (recentRequests.size > 2000) {
    for (const [key, value] of recentRequests) {
      if (value.every((t) => now - t >= RATE_WINDOW_MS)) recentRequests.delete(key);
    }
  }
  return over;
}

async function isRateLimited(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  if (env.RATE_LIMITER && typeof env.RATE_LIMITER.limit === "function") {
    try {
      const { success } = await env.RATE_LIMITER.limit({ key: ip });
      return !success;
    } catch (err) {
      console.error("Rate limiter binding failed, using in-memory fallback:", err);
    }
  }
  return overMemoryLimit(ip);
}

async function incrementCounter(request, env, origin) {
  // Only the site itself may press the button (blocks bots and other sites).
  if (!ALLOWED_ORIGINS.includes(origin)) {
    return json({ error: "Forbidden origin" }, 403, origin);
  }
  if (await isRateLimited(request, env)) {
    return json({ error: "Too many requests. Please slow down." }, 429, origin);
  }
  if (!env.SANITY_WRITE_TOKEN) {
    console.error("Counter rejected: SANITY_WRITE_TOKEN is not configured");
    return json({ error: "Service unavailable" }, 503, origin);
  }

  // One transaction: make sure the counter document exists, then add 1.
  const res = await fetch(`${SANITY_MUTATE_URL}?returnDocuments=true`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.SANITY_WRITE_TOKEN}`,
    },
    body: JSON.stringify({
      mutations: [
        { createIfNotExists: { _id: COUNTER_ID, _type: "buttonCounter", count: 0 } },
        { patch: { id: COUNTER_ID, inc: { count: 1 } } },
      ],
    }),
  });
  if (!res.ok) {
    console.error(`Sanity mutate failed (${res.status}):`, await res.text().catch(() => ""));
    throw new UpstreamError("Sanity mutate failed");
  }

  // Sanity answers with one result per mutation; the last one has the new count.
  const data = await res.json();
  const results = Array.isArray(data && data.results) ? data.results : [];
  const count = results.at(-1)?.document?.count;
  if (typeof count !== "number") {
    console.error("Sanity mutate response did not include the counter document");
    throw new UpstreamError("Missing counter in Sanity response");
  }
  return json({ count }, 200, origin);
}

async function handle(request, env, origin) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  if (new URL(request.url).pathname !== "/") {
    return json({ error: "Not found" }, 404, origin);
  }
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405, origin, { Allow: "POST, OPTIONS" });
  }
  return incrementCounter(request, env, origin);
}

export default {
  async fetch(request, env = {}) {
    const origin = request.headers.get("Origin") || "";
    try {
      return await handle(request, env, origin);
    } catch (err) {
      if (!(err instanceof UpstreamError)) console.error("Unhandled worker error:", err);
      return json({ error: "Upstream service error" }, 502, origin);
    }
  },
};
