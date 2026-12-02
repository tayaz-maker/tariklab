// Çete Savaşları · rival voice ("Laf at"): one line from a rival boss per game day.
//
// Flavour only. It never changes the store, money, health or saves. The line
// comes from /api/ai/line when the site has an AI key; otherwise a written line
// chosen from the rival's own state.

import type { Rival } from "./types";

export type VoiceLang = "tr" | "en" | "pl";

type Pool = "revenge" | "bounty" | "clinic" | "above" | "below" | "even";

const LINES: Record<"tr" | "en", Record<Pool, string[]>> = {
  tr: {
    revenge: ["Hesabımız kapanmadı. Sokak unutmaz, ben hiç unutmam.", "Sırtını kolla derim, sonra dersin kimse uyarmadı."],
    bounty: ["Başıma ödül koymuşlar, duydum. Ucuz bulmuşlar beni.", "Ödül peşinde misin? Önce kendi cebine bak."],
    clinic: ["Yatıyorum diye bitti sanma. Bu yatak geçici, semt kalıcı.", "Geçmiş olsun demeye geldiysen sağ ol. Başka bir şeye geldiysen yanlış kapı."],
    above: ["Sen daha çırak sayılırsın. Bu semtin raconu benden sorulur.", "Bu sokakta adımı duymadan yürümezsin evlat."],
    below: ["Büyüdün diye bana ders verme. Bu semtte kök benim.", "Kıdemin yüksek olabilir, burası yine de benim mahallem."],
    even: ["Aynı terazideyiz. Bakalım kefe hangi tarafa düşecek.", "Sana bir çay ısmarlarım, ama masaya sırtını dönme."],
  },
  en: {
    revenge: ["Our account isn't settled. The street doesn't forget, and I never do.", "Watch your back. Don't say nobody warned you."],
    bounty: ["I hear there's a price on my head. They sold me cheap.", "Hunting bounties now? Check your own pockets first."],
    clinic: ["Don't think I'm finished because I'm lying down. The bed is temporary, the district isn't.", "If you came to wish me well, thanks. If not, wrong door."],
    above: ["You're still an apprentice. In this district, the rules go through me.", "Nobody walks this street without hearing my name, kid."],
    below: ["Don't lecture me because you grew. My roots are in this district.", "You may outrank me, but this is still my neighbourhood."],
    even: ["Same weight on the scale. Let's see which way it tips.", "I'll buy you a tea, but don't turn your back to the table."],
  },
};

function hash(text: string): number {
  let h = 2166136261;
  for (const ch of text) {
    h ^= ch.codePointAt(0) ?? 0;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function poolFor(rival: Pick<Rival, "level" | "revengeTicks" | "bounty" | "hospitalTicks">, playerLevel: number): Pool {
  if (rival.hospitalTicks > 0) return "clinic";
  if (rival.revengeTicks > 0) return "revenge";
  if (rival.bounty > 0) return "bounty";
  if (rival.level > playerLevel) return "above";
  if (rival.level < playerLevel) return "below";
  return "even";
}

/** A written line chosen from the rival's own state. Stable for a given day. */
export function rivalFallbackLine(
  rival: Pick<Rival, "id" | "level" | "revengeTicks" | "bounty" | "hospitalTicks">,
  playerLevel: number,
  lang: VoiceLang,
  day: number,
): string {
  const pool = LINES[lang === "tr" ? "tr" : "en"][poolFor(rival, playerLevel)];
  return pool[hash(`${rival.id}:${day}`) % pool.length];
}

/** The plain fact sheet the server turns into a prompt. */
export function rivalFacts(
  rival: Pick<Rival, "name" | "title" | "level" | "health" | "cash" | "revengeTicks" | "bounty" | "hospitalTicks">,
  player: { level: number; cash: number },
  lang: VoiceLang,
  hoodName: string,
) {
  const n = (v: number, min: number, max: number) => Math.max(min, Math.min(max, Math.round(Number.isFinite(v) ? v : min)));
  return {
    game: "cete" as const,
    lang,
    name: String(rival.name).slice(0, 40),
    title: String(rival.title || "").slice(0, 40),
    hood: String(hoodName || "").slice(0, 30),
    level: n(rival.level, 1, 100),
    playerLevel: n(player.level, 1, 100),
    health: n(rival.health, 0, 100),
    richer: Number(rival.cash) > Number(player.cash),
    revenge: rival.revengeTicks > 0,
    bounty: rival.bounty > 0,
    clinic: rival.hospitalTicks > 0,
  };
}

const MAX_LINE = 280;

/** Asks the server for a line. Never throws: resolves to the fallback on any failure. */
export async function requestRivalLine(
  facts: ReturnType<typeof rivalFacts>,
  fallback: string,
  fetchImpl: typeof fetch | undefined = globalThis.fetch,
): Promise<{ line: string; source: "ai" | "fallback" }> {
  if (typeof fetchImpl !== "function") return { line: fallback, source: "fallback" };
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 12000) : null;
  try {
    const res = await fetchImpl("/api/ai/line", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(facts),
      signal: controller?.signal,
    });
    if (!res || !res.ok) return { line: fallback, source: "fallback" };
    const data = (await res.json()) as { ok?: boolean; line?: unknown };
    const line = data && data.ok === true && typeof data.line === "string" ? data.line.replace(/\s+/g, " ").trim() : "";
    return line.length >= 2 && line.length <= MAX_LINE + 1 ? { line, source: "ai" } : { line: fallback, source: "fallback" };
  } catch {
    return { line: fallback, source: "fallback" };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
