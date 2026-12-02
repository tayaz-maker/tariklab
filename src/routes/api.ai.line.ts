import { createFileRoute } from "@tanstack/react-router";
import { RateLimiter, dailyLimitFrom, generateLine, type AiEnv } from "@/lib/ai/npc-line";

/**
 * POST /api/ai/line — one short AI-written line for a game character.
 * Always answers JSON with `ok`; games fall back to their own lines on `ok: false`.
 */

let limiter: RateLimiter | null = null;

function readEnv(): AiEnv {
  const env = typeof process !== "undefined" ? process.env : {};
  return {
    ANTHROPIC_API_KEY: env.ANTHROPIC_API_KEY,
    XAI_API_KEY: env.XAI_API_KEY,
    AI_MODEL: env.AI_MODEL,
    AI_DISABLED: env.AI_DISABLED,
    AI_DAILY_LIMIT: env.AI_DAILY_LIMIT,
  };
}

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "no-store" } });

export const Route = createFileRoute("/api/ai/line")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        if (origin) {
          try {
            if (new URL(origin).host !== new URL(request.url).host) return json({ ok: false, reason: "invalid" }, 403);
          } catch {
            return json({ ok: false, reason: "invalid" }, 403);
          }
        }
        if (!(request.headers.get("content-type") || "").includes("application/json")) {
          return json({ ok: false, reason: "invalid" }, 415);
        }
        const text = await request.text();
        if (text.length > 4000) return json({ ok: false, reason: "invalid" }, 413);
        let input: unknown;
        try {
          input = JSON.parse(text);
        } catch {
          return json({ ok: false, reason: "invalid" }, 400);
        }
        const env = readEnv();
        limiter ||= new RateLimiter(8, dailyLimitFrom(env));
        const clientId =
          request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
        const result = await generateLine(input, { env, limiter, clientId, log: (m) => console.error(m) });
        return json(result);
      },
    },
  },
});
