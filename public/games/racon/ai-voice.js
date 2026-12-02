// Racon Manager · "Dinle" (listen) — one line from the selected crew member per week.
//
// Flavour only: it never changes the game state, gönül, money or saves. The
// page's render() hands a read-only context to `window.RaconAI.decorate(ctx)`
// after every draw; this module adds a "Dinle" button to the selected man's
// file on the crew screen. The line comes from /api/ai/line when the site has
// an AI key; otherwise a written line chosen from the man's own numbers.

import { createLineCache, requestLine, stableHash } from "../shared/ai-line.js";

const LIVE_STATUS = ["hazir", "yorgun", "yarali", "hapis", "izinli", "asker"];

const LINES = {
  tr: {
    hazir: ["Hazırım abi, sen yeter ki işi doğru ver.", "Kahve soğumadan söyle abi, ne yapıyoruz?", "Sokak sakin görünüyor ama ben pek güvenmem."],
    yorgun: ["Abi biraz nefes lazım, ayakta uyuyorum.", "Gece de iş, gündüz de iş. Bir gün ver bana."],
    yarali: ["Dikişler tutuyor abi, merak etme. Çabuk dönerim.", "Geldin ya abi, o yeter. Yara geçer."],
    hapis: ["İçerisi uzun abi. Dışarıda beni unutmayın yeter.", "Ses etmedim abi, etmem de. Sen de beni unutma."],
    izinli: ["İzindeyim ama telefon açık abi, bir şey olursa ararsın.", "Annemin yanındayım abi, döner dönmez gelirim."],
    asker: ["Burada saatler geçmiyor abi. Mahalleye selam söyle.", "Teskerem gelince ilk kahve senden abi."],
    low: ["Abi açık konuşayım, son zamanlarda kendimi kenarda hissediyorum.", "Yevmiye bir şey değil abi, adam yerine konmak lazım."],
    sulk: ["Küsüm abi, biliyorsun. Bir çay içip konuşmadan geçmez bu.", "Bana bir şey sormadan karar verdin abi, o koydu."],
  },
  en: {
    hazir: ["I'm ready, boss. Just give me the right job.", "Tell me before the coffee goes cold, boss. What's the plan?", "The street looks quiet, but I don't trust it."],
    yorgun: ["Boss, I need a breather. I'm sleeping on my feet.", "Work at night, work by day. Give me one day."],
    yarali: ["The stitches are holding, boss. I'll be back soon.", "You came, boss. That's enough. The wound will heal."],
    hapis: ["It's long in here, boss. Just don't forget me out there.", "I didn't talk, boss, and I won't. Don't forget me."],
    izinli: ["I'm on leave but my phone's on, boss. Call if anything happens.", "I'm with my mother, boss. I'll come straight back."],
    asker: ["Hours don't pass here, boss. Say hi to the neighbourhood.", "When I'm discharged, the first coffee's on you, boss."],
    low: ["Let me be straight, boss: lately I feel pushed to the side.", "It's not the wage, boss. A man needs to be respected."],
    sulk: ["I'm sulking, boss, you know it. This needs a tea and a talk.", "You decided without asking me, boss. That stung."],
  },
};

const lineLang = (lang) => (lang === "tr" ? "tr" : "en");

export function manDisplayName(man) {
  if (!man) return "";
  return man.lakap ? `${man.lakap} ${man.ad}` : String(man.ad || "");
}

/** A written line chosen from the man's own state. Stable for a given week. */
export function fallbackLine(man, { lang = "tr", week = 1 } = {}) {
  const book = LINES[lineLang(lang)];
  const seed = stableHash(`${man?.id || ""}:${week}`);
  const status = LIVE_STATUS.includes(man?.durum) ? man.durum : "hazir";
  let pool = book[status];
  if (status === "hazir" || status === "yorgun") {
    if (man?.kus) pool = book.sulk;
    else if (Number(man?.gonul) <= 40) pool = book.low;
  }
  return pool[seed % pool.length];
}

/** Builds the plain fact sheet the server turns into a prompt. */
export function factsFor(S, man, { lang = "tr", roleName = (r) => r } = {}) {
  const n = (value, fallback = 0) => (Number.isFinite(Number(value)) ? Math.round(Number(value)) : fallback);
  const clamp = (value, max) => Math.max(0, Math.min(max, value));
  return {
    game: "racon",
    lang: lang === "en" || lang === "pl" ? lang : "tr",
    name: manDisplayName(man).slice(0, 40),
    role: String(roleName(man?.rol) || "").slice(0, 30),
    // The server reads the morale (gönül) from `trust`.
    trust: clamp(n(man?.gonul, 60), 100),
    fatigue: clamp(n(man?.yorgunluk), 100),
    form: clamp(n(man?.form, 55), 100),
    status: LIVE_STATUS.includes(man?.durum) ? man.durum : "hazir",
    sulking: !!man?.kus,
    tie: String(man?.bag || "").slice(0, 60),
    grievances: Array.isArray(man?.gonulNeden) ? man.gonulNeden.slice(-3).map(String).join("; ").slice(0, 200) : "",
    week: Math.max(1, n(S?.week, 1)),
    fear: clamp(n(S?.rep?.korku), 1000),
    respect: clamp(n(S?.rep?.saygi), 1000),
  };
}

const lines = createLineCache();
let lastCtx = null;

const esc = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

function currentLang() {
  const lang = globalThis.tlabI18n?.getLang?.();
  return lang === "en" || lang === "pl" ? lang : "tr";
}

const label = (tr, en) => (currentLang() === "tr" ? tr : en);

function selectedMan(ctx) {
  const S = ctx?.S;
  if (!S || S.screen !== "adamlar" || !Array.isArray(S.men)) return null;
  if (ctx.UI?.cmp?.length === 2 && ctx.UI?.showCmp) return null;
  const man = S.men.find((m) => m.id === ctx.UI?.manId) || S.men[0];
  return man && LIVE_STATUS.includes(man.durum) ? man : null;
}

/** Adds the "Dinle" block to the selected man's file. Safe to call after every render. */
export function decorate(ctx) {
  lastCtx = ctx;
  if (typeof document === "undefined") return;
  document.querySelectorAll(".rm-ai-listen").forEach((el) => el.remove());
  const man = selectedMan(ctx);
  const sheet = document.querySelector("#stage .sheet");
  if (!man || !sheet) return;
  const said = lines.get(ctx.S.week, man.id);
  const text = said?.status === "loading" ? label("Dinleniyor…", "Listening…") : label("Dinle", "Listen");
  const quote = said?.status === "done" ? `<p class="rm-ai-line" data-source="${esc(said.source)}" style="margin:8px 0 0;font-style:italic;line-height:1.5">“${esc(said.line)}”</p>` : "";
  const block = document.createElement("div");
  block.className = "card rm-ai-listen";
  block.innerHTML = `<div class="acts"><button type="button" class="btn" data-ai-listen="${esc(man.id)}" ${said ? "disabled" : ""}>${text}</button></div>${quote}`;
  const file = sheet.firstElementChild;
  if (file) file.after(block);
  else sheet.appendChild(block);
  block.querySelector("[data-ai-listen]").addEventListener("click", (event) => {
    event.stopPropagation();
    listen(man.id);
  });
}

async function listen(id) {
  const ctx = lastCtx;
  const S = ctx?.S;
  const man = S?.men?.find((m) => m.id === id);
  if (!S || !man || lines.get(S.week, id)) return;
  const week = S.week;
  const lang = currentLang();
  lines.set(week, id, { status: "loading" });
  decorate(ctx);
  const result = await requestLine(factsFor(S, man, { lang, roleName: ctx.roleName }), fallbackLine(man, { lang, week }));
  lines.set(week, id, { status: "done", line: result.line, source: result.source });
  if (lastCtx?.S === S && S.week === week) decorate(lastCtx);
}

if (typeof window !== "undefined") {
  window.RaconAI = { decorate };
  if (window.RaconAIPending) {
    const pending = window.RaconAIPending;
    window.RaconAIPending = null;
    decorate(pending);
  }
}
