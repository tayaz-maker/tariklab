/**
 * Live AI lines for game characters ("NPC lines").
 *
 * Design rules, so the feature can never break a game:
 * - The game rules stay in game code. The model only writes one short spoken
 *   line; it never changes cash, trust, saves or outcomes.
 * - The server builds the prompt from a small, validated fact sheet. Clients
 *   cannot send free-form prompts.
 * - With no API key, a kill switch, a rate limit, a timeout or any provider
 *   error, the answer is `{ ok: false }` and the game shows its own written
 *   fallback line.
 *
 * Providers: `ANTHROPIC_API_KEY` (Claude) is used first, then `XAI_API_KEY`
 * (Grok). `AI_MODEL` overrides the model, `AI_DISABLED=1` turns the feature
 * off, `AI_DAILY_LIMIT` caps calls per server instance per UTC day.
 */

export type Lang = "tr" | "en" | "pl";

export type ApartmanFacts = {
  game: "apartman";
  lang: Lang;
  name: string;
  personality: string;
  interest: string;
  trust: number;
  paysLate: boolean;
  memory: string;
  issue: string;
  week: number;
  buildingCondition: number;
};

export type SonKoyFacts = {
  game: "son-koy";
  lang: Lang;
  name: string;
  goal: string;
  voice: string;
  redLine: string;
  family: string;
  trust: number;
  loyalty: number;
  present: boolean;
  memory: string;
  village: string;
  stage: string;
  month: number;
  population: number;
  initialPopulation: number;
  budget: number;
  debt: number;
};

export type NpcFacts = ApartmanFacts | SonKoyFacts;

export type LineResult =
  | { ok: true; line: string; source: "ai" }
  | { ok: false; reason: "disabled" | "invalid" | "rate_limited" | "provider_error" };

export type AiEnv = {
  ANTHROPIC_API_KEY?: string;
  XAI_API_KEY?: string;
  AI_MODEL?: string;
  AI_DISABLED?: string;
  AI_DAILY_LIMIT?: string;
};

export type Provider = { kind: "anthropic" | "xai"; key: string; model: string };

const GAMES = new Set(["apartman", "son-koy"]);
const LANGS = new Set(["tr", "en", "pl"]);
export const MAX_LINE_CHARS = 280;
const TIMEOUT_MS = 9000;

/** Replaces ASCII control characters with spaces. */
function stripControl(value: string): string {
  let out = "";
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    out += code < 32 || code === 127 ? " " : ch;
  }
  return out;
}

/** Keeps a short, single-line, printable string. */
export function cleanText(value: unknown, max = 80): string {
  if (typeof value !== "string") return "";
  return stripControl(value)
    .replace(/[<>{}`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function clampInt(value: unknown, min: number, max: number): number | null {
  const n = typeof value === "number" ? value : Number.NaN;
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, Math.round(n)));
}

/** Validates the client fact sheet. Returns null for anything malformed. */
export function parseFacts(input: unknown): NpcFacts | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  if (typeof raw.game !== "string" || !GAMES.has(raw.game)) return null;
  const lang = typeof raw.lang === "string" && LANGS.has(raw.lang) ? (raw.lang as Lang) : "tr";
  const name = cleanText(raw.name, 40);
  if (!name) return null;
  const trust = clampInt(raw.trust, 0, 100);
  if (trust === null) return null;
  if (raw.game === "son-koy") {
    const loyalty = clampInt(raw.loyalty, 0, 100);
    const month = clampInt(raw.month, 1, 240);
    const population = clampInt(raw.population, 0, 1_000_000);
    const initialPopulation = clampInt(raw.initialPopulation, 1, 1_000_000);
    const budget = clampInt(raw.budget, -1_000_000_000, 1_000_000_000);
    const debt = clampInt(raw.debt, 0, 1_000_000_000);
    if ([loyalty, month, population, initialPopulation, budget, debt].some((v) => v === null)) return null;
    return {
      game: "son-koy",
      lang,
      name,
      goal: cleanText(raw.goal, 80),
      voice: cleanText(raw.voice, 120),
      redLine: cleanText(raw.redLine, 100),
      family: cleanText(raw.family, 100),
      trust,
      loyalty: loyalty as number,
      present: raw.present !== false,
      memory: cleanText(raw.memory, 120),
      village: cleanText(raw.village, 30),
      stage: cleanText(raw.stage, 60),
      month: month as number,
      population: population as number,
      initialPopulation: initialPopulation as number,
      budget: budget as number,
      debt: debt as number,
    };
  }
  const week = clampInt(raw.week, 1, 10000);
  const buildingCondition = clampInt(raw.buildingCondition, 0, 100);
  if (week === null || buildingCondition === null) return null;
  return {
    game: "apartman",
    lang,
    name,
    personality: cleanText(raw.personality, 40),
    interest: cleanText(raw.interest, 40),
    trust,
    paysLate: raw.paysLate === true,
    memory: cleanText(raw.memory, 80),
    issue: cleanText(raw.issue, 80),
    week,
    buildingCondition,
  };
}

const LANG_NAME: Record<Lang, string> = { tr: "Turkish", en: "English", pl: "Polish" };

function trustBand(trust: number): string {
  if (trust < 35) return "low: resentful, suspicious of the manager";
  if (trust < 65) return "middling: cautious, wants proof";
  return "high: friendly, on the manager's side";
}

function sharedRules(lang: Lang): string[] {
  return [
    `Rules:`,
    `- Write in ${LANG_NAME[lang]}. First person. One or two sentences, at most 35 words.`,
    `- Stay inside the facts given. Do not invent numbers, money amounts, events, deaths or new people.`,
    `- Blunt, warm, weary or sarcastic is fine; no slurs, no threats of violence, nothing sexual.`,
    `- Output only the line itself: no name label, no quotation marks, no stage directions, no emoji.`,
  ];
}

function apartmanPrompt(facts: ApartmanFacts): { system: string; user: string } {
  const system = [
    `You write one spoken line for a resident in "Apartman", a Turkish apartment-management game.`,
    `The player is the building manager on night watch. The resident speaks directly to the manager.`,
    ...sharedRules(facts.lang),
  ].join("\n");
  const lines = [
    `Resident: ${facts.name}`,
    facts.personality ? `Personality: ${facts.personality}` : "",
    facts.interest ? `Cares most about: ${facts.interest}` : "",
    `Trust in the manager: ${facts.trust}/100 (${trustBand(facts.trust)})`,
    facts.paysLate ? `Is behind on building dues and is touchy about it.` : `Pays dues on time.`,
    facts.memory ? `Remembers this earlier decision by the manager: ${facts.memory}` : "",
    facts.issue ? `Issue on the manager's desk tonight: ${facts.issue}` : "",
    `Building condition: ${facts.buildingCondition}/100. Week ${facts.week}.`,
    `Write the line now.`,
  ];
  return { system, user: lines.filter(Boolean).join("\n") };
}

function sonKoyPrompt(facts: SonKoyFacts): { system: string; user: string } {
  const system = [
    `You write one spoken line for a villager in "Son Köy Manager", a game about a dying Turkish village.`,
    `The player is the interim village administrator trying to stop everyone from leaving.`,
    facts.present
      ? `The villager speaks to the administrator face to face in the village.`
      : `The villager has already left the village and speaks to the administrator by phone from the city.`,
    ...sharedRules(facts.lang),
  ].join("\n");
  const shrink = facts.initialPopulation > 0 ? Math.round((1 - facts.population / facts.initialPopulation) * 100) : 0;
  const lines = [
    `Villager: ${facts.name}`,
    facts.goal ? `What they want: ${facts.goal}` : "",
    facts.voice ? `How they talk (example, do not repeat it): ${facts.voice}` : "",
    facts.redLine ? `Their red line: ${facts.redLine}` : "",
    facts.family ? `Family: ${facts.family}` : "",
    `Trust in the administrator: ${facts.trust}/100 (${trustBand(facts.trust)})`,
    `Attachment to the village: ${facts.loyalty}/100${facts.loyalty < 35 ? " (thinking of leaving)" : ""}`,
    facts.memory ? `Remembers this earlier decision by the administrator: ${facts.memory}` : "",
    `Village: ${facts.village || "the village"}${facts.stage ? `, ${facts.stage}` : ""}. Month ${facts.month} of 24.`,
    shrink > 0 ? `The village has lost about ${shrink}% of its people.` : `The village has not shrunk yet.`,
    facts.budget < 0 ? `The village treasury is in the red.` : facts.debt > facts.budget ? `Debt is larger than the cash in hand.` : "",
    `Write the line now.`,
  ];
  return { system, user: lines.filter(Boolean).join("\n") };
}

/** Builds the system and user prompt for one line. Pure; no I/O. */
export function buildPrompt(facts: NpcFacts): { system: string; user: string } {
  return facts.game === "son-koy" ? sonKoyPrompt(facts) : apartmanPrompt(facts);
}

/** Turns raw model text into one safe display line, or "" if unusable. */
export function sanitizeLine(raw: unknown, name = ""): string {
  if (typeof raw !== "string") return "";
  let line = stripControl(raw).replace(/\s+/g, " ").trim();
  line = line.replace(/[*_#`]/g, "");
  if (name) {
    const label = new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*[:\\-–—]\\s*`, "i");
    line = line.replace(label, "");
  }
  line = line.replace(/^["'“”«»„]+|["'“”«»„]+$/g, "").trim();
  if (line.length > MAX_LINE_CHARS) {
    const cut = line.slice(0, MAX_LINE_CHARS);
    const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
    line = end > 40 ? cut.slice(0, end + 1) : `${cut.slice(0, MAX_LINE_CHARS - 1).trimEnd()}…`;
  }
  return line.length >= 2 ? line : "";
}

export function pickProvider(env: AiEnv): Provider | null {
  if (env.AI_DISABLED === "1" || env.AI_DISABLED === "true") return null;
  const model = cleanText(env.AI_MODEL, 80);
  const anthropic = env.ANTHROPIC_API_KEY?.trim();
  if (anthropic) return { kind: "anthropic", key: anthropic, model: model || "claude-haiku-5-5" };
  const xai = env.XAI_API_KEY?.trim();
  if (xai) return { kind: "xai", key: xai, model: model || "grok-4.5" };
  return null;
}

/** Fixed-window limiter, per server instance. Cheap guard against bursts and runaway cost. */
export class RateLimiter {
  private perClient = new Map<string, { windowStart: number; count: number }>();
  private day = "";
  private dayCount = 0;
  private readonly perMinute: number;
  private readonly dailyCap: number;
  private readonly now: () => number;

  constructor(perMinute = 8, dailyCap = 1500, now: () => number = Date.now) {
    this.perMinute = perMinute;
    this.dailyCap = dailyCap;
    this.now = now;
  }

  allow(clientId: string): boolean {
    const t = this.now();
    const day = new Date(t).toISOString().slice(0, 10);
    if (day !== this.day) {
      this.day = day;
      this.dayCount = 0;
      this.perClient.clear();
    }
    if (this.dayCount >= this.dailyCap) return false;
    const entry = this.perClient.get(clientId);
    if (!entry || t - entry.windowStart >= 60_000) {
      if (this.perClient.size > 5000) this.perClient.clear();
      this.perClient.set(clientId, { windowStart: t, count: 1 });
    } else {
      if (entry.count >= this.perMinute) return false;
      entry.count += 1;
    }
    this.dayCount += 1;
    return true;
  }
}

type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

async function callProvider(provider: Provider, prompt: { system: string; user: string }, fetchImpl: FetchLike): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    if (provider.kind === "anthropic") {
      const res = await fetchImpl("https://api.anthropic.com/v1/messages", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "content-type": "application/json",
          "x-api-key": provider.key,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: provider.model,
          max_tokens: 150,
          system: prompt.system,
          messages: [{ role: "user", content: prompt.user }],
        }),
      });
      if (!res.ok) throw new Error(`anthropic ${res.status}`);
      const data = (await res.json()) as { content?: Array<{ type?: string; text?: string }> };
      return (data.content || []).filter((c) => c.type === "text").map((c) => c.text || "").join(" ");
    }
    const res = await fetchImpl("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: { "content-type": "application/json", authorization: `Bearer ${provider.key}` },
      body: JSON.stringify({
        model: provider.model,
        max_tokens: 150,
        messages: [
          { role: "system", content: prompt.system },
          { role: "user", content: prompt.user },
        ],
      }),
    });
    if (!res.ok) throw new Error(`xai ${res.status}`);
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    return data.choices?.[0]?.message?.content || "";
  } finally {
    clearTimeout(timer);
  }
}

export type LineDeps = {
  env: AiEnv;
  limiter: RateLimiter;
  clientId: string;
  fetchImpl?: FetchLike;
  log?: (message: string) => void;
};

/** Full request flow. Never throws. */
export async function generateLine(input: unknown, deps: LineDeps): Promise<LineResult> {
  try {
    const provider = pickProvider(deps.env);
    if (!provider) return { ok: false, reason: "disabled" };
    const facts = parseFacts(input);
    if (!facts) return { ok: false, reason: "invalid" };
    if (!deps.limiter.allow(deps.clientId)) return { ok: false, reason: "rate_limited" };
    const raw = await callProvider(provider, buildPrompt(facts), deps.fetchImpl || fetch);
    const line = sanitizeLine(raw, facts.name);
    if (!line) return { ok: false, reason: "provider_error" };
    return { ok: true, line, source: "ai" };
  } catch (error) {
    deps.log?.(`[ai-line] provider failed: ${error instanceof Error ? error.message : String(error)}`);
    return { ok: false, reason: "provider_error" };
  }
}

export function dailyLimitFrom(env: AiEnv): number {
  const n = Number(env.AI_DAILY_LIMIT);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1500;
}
