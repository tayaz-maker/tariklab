import { createFileRoute } from "@tanstack/react-router";
import { RateLimiter, dailyLimitFrom, type AiEnv } from "@/lib/ai/npc-line";
import { FETRET_GOVDE_SINIRI, anlatiAcik, anlatiUret } from "@/lib/ai/fetret-anlati";

/**
 * /api/ai/fetret — narrative text for the FETRET game.
 * GET answers whether a provider is configured (no model call).
 * POST answers JSON with `ok`; the game falls back to its own templates on `ok: false`.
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

export const Route = createFileRoute("/api/ai/fetret")({
  server: {
    handlers: {
      GET: async () => json({ ok: true, acik: anlatiAcik(readEnv()) }),
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        if (origin) {
          try {
            if (new URL(origin).host !== new URL(request.url).host) return json({ ok: false, neden: "gecersiz" }, 403);
          } catch {
            return json({ ok: false, neden: "gecersiz" }, 403);
          }
        }
        if (!(request.headers.get("content-type") || "").includes("application/json")) {
          return json({ ok: false, neden: "gecersiz" }, 415);
        }
        const text = await request.text();
        if (text.length > FETRET_GOVDE_SINIRI) return json({ ok: false, neden: "gecersiz" }, 413);
        let input: unknown;
        try {
          input = JSON.parse(text);
        } catch {
          return json({ ok: false, neden: "gecersiz" }, 400);
        }
        const env = readEnv();
        // A FETRET season may ask up to three times and a player ends seasons quickly: 20 a minute per client.
        limiter ||= new RateLimiter(20, dailyLimitFrom(env));
        const clientId =
          request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
        const result = await anlatiUret(input, { env, limiter, clientId, log: (m) => console.error(m) });
        return json(result);
      },
    },
  },
});
