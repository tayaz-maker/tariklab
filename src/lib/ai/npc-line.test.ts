import assert from "node:assert/strict";
import test from "node:test";
import {
  ANTHROPIC_THINKING_HEADROOM,
  RateLimiter,
  anthropicBody,
  buildPrompt,
  dailyLimitFrom,
  generateLine,
  parseFacts,
  pickProvider,
  sanitizeLine,
  type ApartmanFacts,
} from "./npc-line.ts";

const facts = {
  game: "apartman",
  lang: "tr",
  name: "Nesrin Hanım",
  personality: "temkinli",
  interest: "mülk değeri",
  trust: 28,
  paysLate: true,
  memory: "Ucuz yama",
  issue: "Asansör arızası",
  week: 4,
  buildingCondition: 52,
};

const okResponse = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });

test("parseFacts accepts a clean fact sheet and rejects malformed ones", () => {
  assert.equal(parseFacts(facts)?.name, "Nesrin Hanım");
  assert.equal(parseFacts({ ...facts, game: "satranc" }), null);
  assert.equal(parseFacts({ ...facts, name: "" }), null);
  assert.equal(parseFacts({ ...facts, trust: "high" }), null);
  assert.equal(parseFacts(null), null);
  assert.equal(parseFacts({ ...facts, lang: "de" })?.lang, "tr");
  assert.equal((parseFacts({ ...facts, trust: 500 }) as ApartmanFacts | null)?.trust, 100);
  assert.equal(parseFacts({ ...facts, name: "A<script>b".padEnd(200, "x") })?.name.length, 40);
  assert.ok(!parseFacts({ ...facts, name: "A<b>c" })?.name.includes("<"));
});

test("buildPrompt carries the facts and the language rule", () => {
  const { system, user } = buildPrompt(parseFacts(facts)!);
  assert.match(system, /Write in Turkish/);
  assert.match(system, /Do not invent numbers/);
  assert.match(user, /Nesrin Hanım/);
  assert.match(user, /28\/100/);
  assert.match(user, /behind on building dues/);
  assert.match(user, /Asansör arızası/);
  assert.match(buildPrompt(parseFacts({ ...facts, lang: "en" })!).system, /Write in English/);
});

test("sanitizeLine strips labels, quotes, markdown and length", () => {
  assert.equal(sanitizeLine('Nesrin Hanım: "Asansör yine mi bozuk?"', "Nesrin Hanım"), "Asansör yine mi bozuk?");
  assert.equal(sanitizeLine("**Yeter artık.**"), "Yeter artık.");
  assert.equal(sanitizeLine(""), "");
  assert.equal(sanitizeLine(42), "");
  const long = sanitizeLine("Bu çok uzun bir cümle. ".repeat(40));
  assert.ok(long.length <= 280);
  assert.ok(long.endsWith("."));
});

test("pickProvider prefers Claude, then Grok, and honours the kill switch", () => {
  assert.equal(pickProvider({}), null);
  assert.equal(pickProvider({ XAI_API_KEY: "x" })?.kind, "xai");
  assert.equal(pickProvider({ XAI_API_KEY: "x", ANTHROPIC_API_KEY: "a" })?.kind, "anthropic");
  assert.equal(pickProvider({ ANTHROPIC_API_KEY: "a", AI_DISABLED: "1" }), null);
  assert.equal(pickProvider({ ANTHROPIC_API_KEY: "a", AI_MODEL: "custom" })?.model, "custom");
  assert.equal(pickProvider({ ANTHROPIC_API_KEY: "  " }), null);
});

test("RateLimiter caps bursts per client and per day", () => {
  let now = Date.UTC(2026, 11, 1, 10);
  const limiter = new RateLimiter(2, 3, () => now);
  assert.equal(limiter.allow("a"), true);
  assert.equal(limiter.allow("a"), true);
  assert.equal(limiter.allow("a"), false);
  now += 61_000;
  assert.equal(limiter.allow("a"), true);
  assert.equal(limiter.allow("b"), false, "daily cap of 3 reached");
  now += 24 * 3600_000;
  assert.equal(limiter.allow("b"), true, "new UTC day resets the cap");
  assert.equal(dailyLimitFrom({ AI_DAILY_LIMIT: "50" }), 50);
  assert.equal(dailyLimitFrom({ AI_DAILY_LIMIT: "nope" }), 1500);
});

test("generateLine returns the AI line from Claude", async () => {
  let seen: { url: string; body: Record<string, unknown> } | null = null;
  const result = await generateLine(facts, {
    env: { ANTHROPIC_API_KEY: "k" },
    limiter: new RateLimiter(),
    clientId: "t",
    fetchImpl: async (url, init) => {
      seen = { url, body: JSON.parse(String(init.body)) };
      return okResponse({ content: [{ type: "text", text: "Nesrin Hanım: Asansörü ne zaman yaptıracaksın?" }] });
    },
  });
  assert.deepEqual(result, { ok: true, line: "Asansörü ne zaman yaptıracaksın?", source: "ai" });
  assert.equal(seen!.url, "https://api.anthropic.com/v1/messages");
  assert.equal(seen!.body.model, "claude-haiku-5-5");
  // Room to think on top of the line itself, and low effort so the thinking stays short.
  assert.equal(seen!.body.max_tokens, 150 + ANTHROPIC_THINKING_HEADROOM);
  assert.deepEqual(seen!.body.output_config, { effort: "low" });
});

test("a response that is all thinking and no text falls back instead of showing an empty line", async () => {
  const result = await generateLine(facts, {
    env: { ANTHROPIC_API_KEY: "k" },
    limiter: new RateLimiter(),
    clientId: "t",
    fetchImpl: async () => okResponse({ stop_reason: "max_tokens", content: [{ type: "thinking", thinking: "", signature: "s" }] }),
  });
  assert.deepEqual(result, { ok: false, reason: "provider_error" });
});

test("anthropicBody sends effort only with the default model", () => {
  const custom = anthropicBody({ kind: "anthropic", key: "k", model: "some-other-model" }, "s", "u", 150);
  assert.equal(custom.output_config, undefined);
  assert.equal(custom.max_tokens, 150 + ANTHROPIC_THINKING_HEADROOM);
  assert.deepEqual(custom.messages, [{ role: "user", content: "u" }]);
});

test("generateLine returns the AI line from Grok", async () => {
  const result = await generateLine(facts, {
    env: { XAI_API_KEY: "k" },
    limiter: new RateLimiter(),
    clientId: "t",
    fetchImpl: async (url) => {
      assert.equal(url, "https://api.x.ai/v1/chat/completions");
      return okResponse({ choices: [{ message: { content: "Bu ay da mı aidat?" } }] });
    },
  });
  assert.deepEqual(result, { ok: true, line: "Bu ay da mı aidat?", source: "ai" });
});

test("generateLine never throws and reports why it fell back", async () => {
  const base = { limiter: new RateLimiter(), clientId: "t" };
  assert.deepEqual(await generateLine(facts, { ...base, env: {} }), { ok: false, reason: "disabled" });
  assert.deepEqual(await generateLine({ game: "x" }, { ...base, env: { ANTHROPIC_API_KEY: "k" } }), { ok: false, reason: "invalid" });
  const failing = await generateLine(facts, {
    ...base,
    env: { ANTHROPIC_API_KEY: "k" },
    fetchImpl: async () => new Response("nope", { status: 529 }),
  });
  assert.deepEqual(failing, { ok: false, reason: "provider_error" });
  const throwing = await generateLine(facts, {
    ...base,
    env: { ANTHROPIC_API_KEY: "k" },
    fetchImpl: async () => {
      throw new Error("network down");
    },
  });
  assert.deepEqual(throwing, { ok: false, reason: "provider_error" });
  const empty = await generateLine(facts, {
    ...base,
    env: { ANTHROPIC_API_KEY: "k" },
    fetchImpl: async () => okResponse({ content: [] }),
  });
  assert.deepEqual(empty, { ok: false, reason: "provider_error" });
  const limited = new RateLimiter(1, 10);
  await generateLine(facts, { limiter: limited, clientId: "z", env: { ANTHROPIC_API_KEY: "k" }, fetchImpl: async () => okResponse({ content: [{ type: "text", text: "Tamam." }] }) });
  assert.deepEqual(
    await generateLine(facts, { limiter: limited, clientId: "z", env: { ANTHROPIC_API_KEY: "k" }, fetchImpl: async () => okResponse({}) }),
    { ok: false, reason: "rate_limited" },
  );
});

const sonKoy = {
  game: "son-koy",
  lang: "tr",
  name: "Eczacı Nermin",
  goal: "İlaç borcunu kapatmak",
  voice: "İlaç adı kısadır. Borç uzun.",
  redLine: "Veresiye defteri silinmez.",
  family: "Kız kardeşi ilçede hemşire.",
  trust: 30,
  loyalty: 20,
  present: true,
  memory: "Sağlık ocağını erteledin.",
  village: "Dalıyarak",
  stage: "Acil muhtarlık",
  month: 5,
  population: 700,
  initialPopulation: 900,
  budget: 20000,
  debt: 60000,
};

test("Son Köy facts are validated and become a village prompt", () => {
  const facts = parseFacts(sonKoy);
  assert.equal(facts?.game, "son-koy");
  assert.equal(parseFacts({ ...sonKoy, loyalty: "x" }), null);
  assert.equal(parseFacts({ ...sonKoy, month: undefined }), null);
  const { system, user } = buildPrompt(facts!);
  assert.match(system, /Son Köy Manager/);
  assert.match(system, /face to face/);
  assert.match(user, /Eczacı Nermin/);
  assert.match(user, /thinking of leaving/);
  assert.match(user, /lost about 22% of its people/);
  assert.match(user, /Debt is larger than the cash in hand/);
  assert.match(user, /do not repeat it/);
  const gone = buildPrompt(parseFacts({ ...sonKoy, present: false })!);
  assert.match(gone.system, /already left the village/);
  const fresh = buildPrompt(parseFacts({ ...sonKoy, population: 900, budget: 100, debt: 0 })!);
  assert.match(fresh.user, /has not shrunk yet/);
  assert.doesNotMatch(fresh.user, /Debt is larger/);
});

test("generateLine works for Son Köy", async () => {
  const result = await generateLine(sonKoy, {
    env: { ANTHROPIC_API_KEY: "k" },
    limiter: new RateLimiter(),
    clientId: "t",
    fetchImpl: async (_url, init) => {
      assert.match(JSON.parse(String(init.body)).system, /dying Turkish village/);
      return okResponse({ content: [{ type: "text", text: "Defter hâlâ açık, sen ne zaman kapatacaksın?" }] });
    },
  });
  assert.deepEqual(result, { ok: true, line: "Defter hâlâ açık, sen ne zaman kapatacaksın?", source: "ai" });
});

const racon = {
  game: "racon",
  lang: "tr",
  name: "Kısa Hasan",
  role: "ayakçı",
  trust: 35,
  fatigue: 70,
  form: 50,
  status: "hapis",
  sulking: true,
  tie: "karakol kuzeni",
  grievances: "yevmiye geç kaldı; işten haber verilmedi",
  week: 6,
  fear: 20,
  respect: 30,
};

test("Racon facts are validated and become a crew prompt", () => {
  const facts = parseFacts(racon);
  assert.equal(facts?.game, "racon");
  assert.equal(parseFacts({ ...racon, status: "olu" }), null, "dead men do not speak");
  assert.equal(parseFacts({ ...racon, status: "bilinmez" }), null);
  assert.equal(parseFacts({ ...racon, week: "x" }), null);
  const { system, user } = buildPrompt(facts!);
  assert.match(system, /Racon Manager/);
  assert.match(system, /in prison/);
  assert.match(system, /Never describe how to commit a crime/);
  assert.match(user, /Kısa Hasan, ayakçı/);
  assert.match(user, /35\/100 \(unhappy, may walk\)/);
  assert.match(user, /sulking/);
  assert.match(user, /yevmiye geç kaldı/);
  assert.match(user, /karakol kuzeni/);
  const loyal = buildPrompt(parseFacts({ ...racon, trust: 90, sulking: false, status: "hazir", grievances: "" })!);
  assert.match(loyal.user, /\(loyal\)/);
  assert.match(loyal.system, /coffeehouse/);
  assert.doesNotMatch(loyal.user, /sulking/);
});

test("Çete rival facts are validated and become a rival prompt", () => {
  const cete = { game: "cete", lang: "tr", name: "Kel Mahmut", title: "Semt Ağası", hood: "Eyüp", level: 5, playerLevel: 3, health: 30, richer: true, revenge: true, bounty: true, clinic: false };
  const facts = parseFacts(cete);
  assert.equal(facts?.game, "cete");
  assert.equal(parseFacts({ ...cete, level: "x" }), null);
  const { system, user } = buildPrompt(facts!);
  assert.match(system, /Çete Savaşları/);
  assert.match(system, /no explicit threats to kill or maim/);
  assert.doesNotMatch(system, /no threats of violence/);
  assert.match(user, /outranks the player/);
  assert.match(user, /badly hurt/);
  assert.match(user, /out for revenge/);
  assert.match(user, /bounty on his head/);
  assert.match(buildPrompt(parseFacts({ ...cete, clinic: true })!).system, /clinic bed/);
  assert.match(buildPrompt(parseFacts({ ...cete, level: 2 })!).user, /player outranks him/);
});

test("an echoed brief is cut away and only the spoken line is shown", () => {
  const leaked =
    "Hasan sulking, morale 35, complaints: daily pay late, not told about jobs. Write in Turkish, one or two sentences, max 35 words, no quotes or labels. Abi, yevmiyem yine geç geldi, üstelik bir iş olacağını bile bana haber vermeden öğrendim.";
  assert.equal(
    sanitizeLine(leaked, "Kısa Hasan"),
    "Abi, yevmiyem yine geç geldi, üstelik bir iş olacağını bile bana haber vermeden öğrendim.",
  );
  assert.equal(sanitizeLine("Write in Turkish, at most 35 words: \"Kira yine gecikti.\""), "Kira yine gecikti.");
  assert.equal(sanitizeLine("I should write in Turkish, max 35 words, no quotes."), "", "nothing spoken follows: fall back to the written line");
  assert.equal(sanitizeLine("Sana bir şey yazdım, okudun mu? Yarın konuşuruz."), "Sana bir şey yazdım, okudun mu? Yarın konuşuruz.");
  assert.equal(sanitizeLine("I will write in the morning, when the lift is fixed."), "I will write in the morning, when the lift is fixed.");
  assert.equal(sanitizeLine("You never write back. I waited a week for the plumber."), "You never write back. I waited a week for the plumber.");
});
