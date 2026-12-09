/**
 * FETRET narrative layer, server side.
 *
 * The game engine stays in game code and stays deterministic. The model only
 * writes text (a character's voice, a chronicle paragraph) or maps a player's
 * free-text promise onto one of the promise types the engine offered. Whatever
 * comes back is validated again by the engine in the browser, so nothing the
 * model says can change the game state on its own.
 *
 * - The prompt is built here from a small fact sheet; the system prompt is
 *   fixed per request type and never contains client text.
 * - Player text travels in one bounded data field and is declared to be data.
 * - No key, kill switch, rate limit, timeout, provider error or unparseable
 *   output: the answer is `{ ok: false }` and the game uses its own templates.
 *
 * Providers and limits are shared with `npc-line.ts` (ANTHROPIC_API_KEY first,
 * then XAI_API_KEY; AI_MODEL, AI_DISABLED, AI_DAILY_LIMIT).
 */
import { anthropicBody, pickProvider, type AiEnv, type Provider, type RateLimiter } from "./npc-line.ts";
// The shared core is plain JS used by the browser engine too (single source for schemas and prompts).
import { ANLATI, SEMALAR, istemKur, istekSorunlari, jsonAyikla, semaSorunlari } from "../../../public/games/fetret/motor/anlati-istem.js";

export type AnlatiIstegi = { tur: string; olgular: Record<string, unknown>; oyuncuMetni?: string; dil?: string };

export type AnlatiSonucu =
  | { ok: true; cikti: Record<string, string | number | null>; kaynak: "yz" }
  | { ok: false; neden: "kapali" | "gecersiz" | "sinir" | "saglayici" };

type Istem = { sistem: string; kullanici: string; belirtec: number };
type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

export const FETRET_GOVDE_SINIRI: number = ANLATI.govdeSiniri + ANLATI.metinSiniri + 400;
const ZAMAN_ASIMI_MS = 9000;
const CIKTI_SINIRI = 4000;

/** Accepts only the four known fields (tur, olgular, oyuncuMetni, dil); anything else in the body is dropped. */
export function istegiAyikla(girdi: unknown): AnlatiIstegi | null {
  if (!girdi || typeof girdi !== "object" || Array.isArray(girdi)) return null;
  const ham = girdi as Record<string, unknown>;
  const istek: AnlatiIstegi = { tur: String(ham.tur ?? ""), olgular: ham.olgular as Record<string, unknown> };
  if (ham.oyuncuMetni !== undefined) istek.oyuncuMetni = ham.oyuncuMetni as string;
  if (ham.dil !== undefined) istek.dil = ham.dil as string;
  return (istekSorunlari(istek) as string[]).length === 0 ? istek : null;
}

/**
 * Keeps a flat object of short strings, finite numbers and nulls; anything else makes the output unusable.
 * With `tur`, the output must also match that request type's fixed schema (required keys, no extra keys,
 * lengths, enumerated values), so the endpoint cannot be used to relay arbitrary model output.
 */
export function ciktiyiSadelestir(ham: unknown, tur?: string): Record<string, string | number | null> | null {
  const nesne = jsonAyikla(ham) as Record<string, unknown> | null;
  if (!nesne) return null;
  const temiz: Record<string, string | number | null> = {};
  const anahtarlar = Object.keys(nesne);
  if (anahtarlar.length === 0 || anahtarlar.length > 6) return null;
  for (const k of anahtarlar) {
    const v = nesne[k];
    if (typeof v === "string") {
      if (v.length > CIKTI_SINIRI) return null;
      temiz[k] = v;
    } else if (typeof v === "number" && Number.isFinite(v)) temiz[k] = v;
    else if (v === null) temiz[k] = null;
    else return null;
  }
  if (tur !== undefined) {
    const sema = (SEMALAR as Record<string, object>)[tur];
    if (!sema || semaSorunlari(sema, temiz).length > 0) return null;
  }
  return temiz;
}

async function modeliCagir(saglayici: Provider, istem: Istem, fetchImpl: FetchLike): Promise<string> {
  const denetleyici = new AbortController();
  const sayac = setTimeout(() => denetleyici.abort(), ZAMAN_ASIMI_MS);
  try {
    if (saglayici.kind === "anthropic") {
      const yanit = await fetchImpl("https://api.anthropic.com/v1/messages", {
        method: "POST",
        signal: denetleyici.signal,
        headers: { "content-type": "application/json", "x-api-key": saglayici.key, "anthropic-version": "2023-06-01" },
        body: JSON.stringify(anthropicBody(saglayici, istem.sistem, istem.kullanici, istem.belirtec)),
      });
      if (!yanit.ok) throw new Error(`anthropic ${yanit.status}`);
      const veri = (await yanit.json()) as { content?: Array<{ type?: string; text?: string }> };
      return (veri.content || []).filter((c) => c.type === "text").map((c) => c.text || "").join("");
    }
    const yanit = await fetchImpl("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      signal: denetleyici.signal,
      headers: { "content-type": "application/json", authorization: `Bearer ${saglayici.key}` },
      body: JSON.stringify({
        model: saglayici.model,
        max_tokens: istem.belirtec,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: istem.sistem },
          { role: "user", content: istem.kullanici },
        ],
      }),
    });
    if (!yanit.ok) throw new Error(`xai ${yanit.status}`);
    const veri = (await yanit.json()) as { choices?: Array<{ message?: { content?: string } }> };
    return veri.choices?.[0]?.message?.content || "";
  } finally {
    clearTimeout(sayac);
  }
}

export type AnlatiBagimliliklari = {
  env: AiEnv;
  limiter: RateLimiter;
  clientId: string;
  fetchImpl?: FetchLike;
  log?: (message: string) => void;
};

/** Is a provider configured and not switched off? Used by the status endpoint; never calls a model. */
export function anlatiAcik(env: AiEnv): boolean {
  return pickProvider(env) !== null;
}

/** Full request flow. Never throws. */
export async function anlatiUret(girdi: unknown, deps: AnlatiBagimliliklari): Promise<AnlatiSonucu> {
  try {
    const saglayici = pickProvider(deps.env);
    if (!saglayici) return { ok: false, neden: "kapali" };
    const istek = istegiAyikla(girdi);
    if (!istek) return { ok: false, neden: "gecersiz" };
    const istem = istemKur(istek) as Istem | null;
    if (!istem) return { ok: false, neden: "gecersiz" };
    if (!deps.limiter.allow(deps.clientId)) return { ok: false, neden: "sinir" };
    const ham = await modeliCagir(saglayici, istem, deps.fetchImpl || fetch);
    const cikti = ciktiyiSadelestir(ham, istek.tur);
    if (!cikti) return { ok: false, neden: "saglayici" };
    return { ok: true, cikti, kaynak: "yz" };
  } catch (hata) {
    deps.log?.(`[fetret-anlati] provider failed: ${hata instanceof Error ? hata.message : String(hata)}`);
    return { ok: false, neden: "saglayici" };
  }
}
