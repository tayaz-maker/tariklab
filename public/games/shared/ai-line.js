// Shared client for /api/ai/line: one short AI-written line for a game character.
//
// `requestLine` never throws and never rejects. On any failure (no key on the
// site, offline, rate limit, timeout, bad answer) it resolves to the written
// fallback line the game passes in, so a "listen"/"talk" button always answers.
// Nothing here touches a save: lines live only in page memory.

const TIMEOUT_MS = 12000;
const MAX_LINE = 280;

function usableLine(value) {
  if (typeof value !== "string") return "";
  const line = value.replace(/\s+/g, " ").trim();
  return line.length >= 2 && line.length <= MAX_LINE + 1 ? line : "";
}

/** Resolves to `{ line, source: "ai" | "fallback" }`. */
export async function requestLine(facts, fallback, fetchImpl = globalThis.fetch) {
  if (typeof fetchImpl !== "function") return { line: fallback, source: "fallback" };
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), TIMEOUT_MS) : null;
  try {
    const res = await fetchImpl("/api/ai/line", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(facts),
      signal: controller?.signal,
    });
    if (!res || !res.ok) return { line: fallback, source: "fallback" };
    const data = await res.json();
    const line = data && data.ok === true ? usableLine(data.line) : "";
    return line ? { line, source: "ai" } : { line: fallback, source: "fallback" };
  } catch {
    return { line: fallback, source: "fallback" };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** In-page cache: one entry per character per game turn (week, month…). */
export function createLineCache() {
  const entries = new Map();
  const key = (turn, id) => `${turn}:${id}`;
  return {
    get: (turn, id) => entries.get(key(turn, id)) || null,
    set: (turn, id, value) => {
      if (entries.size > 300) entries.clear();
      entries.set(key(turn, id), value);
    },
  };
}

/** Small stable hash, for picking a fallback line deterministically. */
export function stableHash(text) {
  let h = 2166136261;
  for (const ch of String(text)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
