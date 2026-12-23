// Apartman · the intercom — one spoken line per resident per week.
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
      "Müsait değilim. Hayır, seni görmedim, sesinden tanıdım.",
      "Kapıyı açmıyorum ama dinliyorum. Kısa tut.",
      "Önce merdiven ışığı yansın, sonra konuşuruz.",
    ],
    mid: [
      "Bu diyafon cızırdıyor. Onu da listene yaz.",
      "Fena gitmiyorsun. Benden duyduğunu kimseye söyleme.",
      "Toplantıya geleceğim. Fikrimi orada değiştiriyorum.",
    ],
    high: [
      "Sana güveniyorum. Herkesin yanında söylemem ama güveniyorum.",
      "Bu bina gece bozuluyor, gündüz şikâyet ediyor. Gece turunu bırakma.",
      "Çay hazır. Zile basıp durma, kapı açık.",
    ],
    late: "Aidatı biliyorum, söyleme. Bu ay sıkışığım.",
    issue: (issue) => `‘${issue}’ kâğıdı hâlâ panoda. Her geçişimde bana bakıyor.`,
  },
  en: {
    low: [
      "I'm busy. No, I can't see you. I know your voice.",
      "I'm not opening the door, but I'm listening. Keep it short.",
      "Get the stair light working first, then we'll talk.",
    ],
    mid: [
      "This intercom crackles. Put that on your list too.",
      "You're not doing badly. You didn't hear it from me.",
      "I'll come to the meeting. That's where I change my mind.",
    ],
    high: [
      "I trust you. I won't say it in front of everybody, but I do.",
      "This building breaks at night and complains by day. Keep up the night rounds.",
      "The tea's ready. Stop ringing, the door's open.",
    ],
    late: "I know about the dues, don't say it. Money's tight this month.",
    issue: (issue) => `‘${issue}’ is still on the board. It looks at me every time I walk past.`,
  },
  pl: {
    low: [
      "Nie mam czasu. Nie, nic nie widzę, poznaję po głosie.",
      "Drzwi nie otwieram, ale słucham. Proszę krótko.",
      "Najpierw światło na klatce, potem rozmowa.",
    ],
    mid: [
      "Ten domofon trzeszczy. To też proszę dopisać do listy.",
      "Nie jest źle. Tylko nikomu ani słowa, że to ode mnie.",
      "Przyjdę na zebranie. Tam zmieniam zdanie.",
    ],
    high: [
      "Mam do ciebie zaufanie. Przy wszystkich tego nie powiem, ale mam.",
      "Ten budynek psuje się nocą, a narzeka za dnia. Nie odpuszczaj obchodów.",
      "Herbata gotowa. Nie dzwoń, otwarte.",
    ],
    late: "Wiem, opłaty. Nic nie mów. W tym miesiącu krucho z pieniędzmi.",
    issue: (issue) => `‘${issue}’ dalej wisi na tablicy. Patrzy na mnie za każdym razem.`,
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
  const book = FALLBACK[lang] || FALLBACK.en;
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
