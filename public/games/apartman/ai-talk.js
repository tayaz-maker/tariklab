// Apartman · "Konuş" (talk) — one spoken line per resident per week.
//
// The line comes from /api/ai/line when the site has an AI key. On any failure
// (no key, offline, rate limit, timeout, bad answer) a written fallback line is
// shown instead, so the button always works. Nothing here touches the save:
// lines live only in memory for the current page.

const TIMEOUT_MS = 12000;
const MAX_LINE = 280;

const FALLBACK = {
  tr: {
    low: [
      "Bu binada söz çok, iş yok. Önce yaptığını göster, sonra konuşuruz.",
      "Toplantılarda güzel konuşuyorsun ama merdiven ışığı hâlâ yanmıyor.",
      "Benden aidat istemeden önce bir de şu dosyalara bak bence.",
    ],
    mid: [
      "Niyetin iyi olabilir ama ben sonucu görmeden ikna olmam.",
      "Bir şey diyeceğim ama önce şu meseleyi nasıl çözeceğini görelim.",
      "Kötü gitmiyor, ama bu bina bir kararla düzelmez, bilesin.",
    ],
    high: [
      "Sana güveniyorum, ama arkanda herkesin durduğunu sanma.",
      "Gece nöbetini bırakma. Bu bina gece bozuluyor, gündüz şikâyet ediliyor.",
      "Toplantıda yanındayım, yeter ki dosyayı sağlam hazırla.",
    ],
    late: "Aidatı biliyorum, söyleme. Bu ay sıkışığım, anlayış bekliyorum.",
    issue: (issue) => `Şu ${issue} meselesi ne olacak? Herkes sana bakıyor.`,
  },
  en: {
    low: [
      "Lots of talk in this building, little work. Show me first, then we'll talk.",
      "You speak well at meetings, but the stair light still doesn't work.",
      "Before you ask me for dues, take another look at those files.",
    ],
    mid: [
      "You may mean well, but I won't be convinced until I see results.",
      "I'd say something, but first let's see how you handle this matter.",
      "It's not going badly, but one decision won't fix this building.",
    ],
    high: [
      "I trust you, but don't assume everyone is behind you.",
      "Keep the night watch. This building breaks at night and complains by day.",
      "I'm with you at the meeting, just prepare the file properly.",
    ],
    late: "I know about the dues, don't say it. Money's tight this month.",
    issue: (issue) => `What's happening with the ${issue} matter? Everyone's watching you.`,
  },
};

function hash(text) {
  let h = 2166136261;
  for (const ch of String(text)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** A written line chosen from the resident's own numbers. Deterministic per resident and week. */
export function fallbackLine(resident, { lang = "tr", week = 1, issue = "" } = {}) {
  const book = lang === "tr" ? FALLBACK.tr : FALLBACK.en;
  const seed = hash(`${resident?.id || resident?.name || ""}:${week}`);
  if (resident?.pays === false && seed % 3 === 0) return book.late;
  if (issue && seed % 4 === 1) return book.issue(issue);
  const trust = Number(resident?.trust ?? 50);
  const band = trust < 35 ? book.low : trust < 65 ? book.mid : book.high;
  return band[seed % band.length];
}

/** Builds the fact sheet the server turns into a prompt. Only plain values. */
export function factsFor(state, resident, { lang = "tr", issue = "", memory = "" } = {}) {
  return {
    game: "apartman",
    lang: lang === "en" || lang === "pl" ? lang : "tr",
    name: String(resident?.name || "").slice(0, 40),
    personality: String(resident?.personality || "").slice(0, 40),
    interest: String(resident?.interest || "").slice(0, 40),
    trust: Math.max(0, Math.min(100, Math.round(Number(resident?.trust ?? 50)))),
    paysLate: resident?.pays === false,
    memory: String(memory || "").slice(0, 80),
    issue: String(issue || "").slice(0, 80),
    week: Math.max(1, Math.round(Number(state?.week) || 1)),
    buildingCondition: Math.max(0, Math.min(100, Math.round(Number(state?.building?.condition) || 0))),
  };
}

function usableLine(value) {
  if (typeof value !== "string") return "";
  const line = value.replace(/\s+/g, " ").trim();
  return line.length >= 2 && line.length <= MAX_LINE + 1 ? line : "";
}

/**
 * Asks the server for a line. Never throws and never rejects:
 * resolves to `{ line, source: "ai" | "fallback" }`.
 */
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

/** In-page cache: one line per resident per week. */
export function createTalkCache() {
  const entries = new Map();
  const key = (week, id) => `${week}:${id}`;
  return {
    get: (week, id) => entries.get(key(week, id)) || null,
    set: (week, id, value) => {
      if (entries.size > 300) entries.clear();
      entries.set(key(week, id), value);
    },
  };
}
