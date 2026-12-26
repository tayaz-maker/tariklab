// TC SIM ile Daramcık paketi arasındaki bağ. TC SIM haftalık bir oyundur: paket "saatsiz" çalışır,
// hafta içi geçen dakikaları kendisi sayar ve hafta kapanırken bedenin, hukukun, kışın ve
// alışkanlıkların haftasını işler. Paket durumu state.flags.daramcik altında yaşar ve oyuncu
// mahalleye ilk kez çıktığında açılır.
import {
  DAY,
  HELD_TEXT,
  coldNight,
  contagious,
  createPack,
  dative,
  elapse,
  isHeld,
  packTry,
  packMenu,
  validatePack,
} from "./daramcik-pack.js?v=10";
import { DARAMCIK_LOCALE, DARAMCIK_MESSAGES } from "./daramcik-locale.js?v=10";
import { createLocalizer } from "./daramcik-i18n.js?v=10";
import { ITEMS, LINES, NAME_ROWS, RESIDENTS } from "./daramcik-lines.js?v=10";
import {
  addMemory,
  adjustHealth,
  getWeeklyActivityLimit,
  nextRandom,
  transact,
} from "./state.js?v=10";
import { applyRelationshipDelta, getPerson } from "./social.js?v=10";
import { isDetained, normalizeRisk } from "./risk-layer.js?v=10";
import { economyYear, formatPeriodMoney } from "./period-economy.js?v=10";

const WEEK = 7 * DAY;
// 2017 net asgari ücreti (1.404,06 TL) oyunun 9.000 birimine denk gelir.
const PER_2017_TL = 9000 / 1404.06;
const STOVE_HOMES = new Set(["shared"]);
const WEEK_ID = "daramcik:hafta";
const JOB_OFFERS = [
  ["Tam üstüne geldin. Şu {what} {to} götürür müsün? {n} TL veririm; {where} taraflarında olması lazım.", "You came at the right moment. Would you take {what} to {to}? I'll give you {n} TL; it should be somewhere around {where}.", "W samą porę. Zaniesiesz {what}? Odbiorca: {to}. Dam {n} TL; szukaj w okolicy: {where}."],
  ["Var var; {what} {to} bırak, {n} TL senin. En son {where} taraflarındaydı.", "There is; leave {what} with {to} and {n} TL is yours. Last seen around {where}.", "Jest, jest; zanieś {what}, odbiorca: {to}, i {n} TL jest twoje. Ostatnio w okolicy: {where}."],
  ["Elim ayağım dolu; {what} {to} ulaştırırsan {n} TL veririm. {where} taraflarına bak.", "My hands are full; get {what} to {to} and I'll give you {n} TL. Look around {where}.", "Mam pełne ręce; zanieś {what}, odbiorca: {to}, a dam {n} TL. Szukaj w okolicy: {where}."],
];
/** What the shopkeepers say over the counter; the pack keeps its spoken lines in Turkish only. */
const COUNTER_TALK = [
  // A parcel's name has two words, so each parcel gets its own sentence and the receiver's name stays whole.
  ...Object.values(LINES.PARCEL).flatMap((parcel) => {
    const [tr, en, pl] = DARAMCIK_MESSAGES.concat(DARAMCIK_LOCALE).find(([key]) => key === parcel) ?? [parcel, parcel, parcel];
    return JOB_OFFERS.map((row) => [tr, en, pl].map((what, i) => row[i].replace("{what}", what)));
  }),
  ["Tazeymiş, eline sağlık. Al bakalım {n} TL.", "Nice and fresh, well done. Here you are, {n} TL.", "Świeżutkie, dobra robota. Proszę, {n} TL."],
  ["İstavrit bugün iyi gidiyor. {n} TL eder.", "Horse mackerel sells well today. That makes {n} TL.", "Ostrobok dobrze dziś idzie. To będzie {n} TL."],
  ["Rastgele! {n} TL, kuruşu kuruşuna.", "Good catch! {n} TL, to the last kuruş.", "Udany połów! {n} TL, co do kurusza."],
  ["Ooo, eline sağlık! {from} sağ olsun, sen de sağ ol.", "Oh, well done! Thanks to {from}, and thank you too.", "Ooo, dobra robota! Dziękuję, {from}, i tobie też dziękuję."],
  ["Tam vaktinde. Çok teşekkür ederim {p}.", "Right on time. Thank you so much, {p}.", "W samą porę. Bardzo dziękuję, {p}."],
  ["Zahmet oldu {p}, Allah razı olsun.", "Sorry for the trouble, {p}, God bless you.", "Przepraszam za kłopot, {p}, niech Bóg wynagrodzi."],
  ["Vay, zahmet ettin {p}! Sağ ol.", "Oh, you shouldn't have, {p}! Thank you.", "Och, nie trzeba było, {p}! Dziękuję."],
  ["Çayın hatırı kırk yıl; unutmam bunu {p}.", "A tea is remembered for forty years; I won't forget this, {p}.", "Herbatę pamięta się czterdzieści lat; nie zapomnę tego, {p}."],
  ["Eksik olma {p}. Bir dahakine benden.", "Bless you, {p}. The next one is on me.", "Dzięki, {p}. Następna na mój koszt."],
  ["Bugün bir tane ısmarladın ya, yeter; sağ ol.", "You already bought me one today, that will do; thank you.", "Jedna herbata od ciebie dziś wystarczy; dziękuję."],
  ["Sağ ol {p}, bardağım daha dolu.", "Thank you, {p}, my glass is still full.", "Dziękuję, {p}, mam jeszcze pełną szklankę."],
  ["Afiyet olsun.", "Enjoy it.", "Smacznego."],
  ["Buyur, taze taze.", "Here you are, nice and fresh.", "Proszę, świeżutkie."],
  ["Güle güle kullan.", "Use it in good health.", "Niech dobrze służy."],
  ["Hayırlı olsun.", "May it bring you luck.", "Niech przyniesie szczęście."],
  ["Bu sefer olmadı; cebin dolunca bekleriz.", "Not this time; come back when your pocket is full.", "Tym razem nic z tego; zapraszamy z pełniejszą kieszenią."],
  ["Şimdilik yok, sağ ol. Sonra yine uğra.", "Nothing for now, thank you. Drop by again later.", "Na razie nic, dziękuję. Zajrzyj później."],
  ["Bugünlük işler tamam; yarın gel.", "The work is done for today; come tomorrow.", "Na dziś wszystko zrobione; przyjdź jutro."],
  ["Şu an gönderecek bir şey yok.", "There is nothing to send right now.", "Teraz nie mam nic do wysłania."],
  ["Önce elindeki işi bitir, sonra konuşuruz.", "Finish the job in your hands first, then we'll talk.", "Najpierw dokończ to, co masz, potem pogadamy."],
  ["Elin dolu zaten; onu teslim et, gel.", "Your hands are full already; deliver that and come back.", "Masz już pełne ręce; oddaj to i wróć."],
  ["Bugün yeterince koşturdun; yarın yine bakarız.", "You've run enough today; we'll see again tomorrow.", "Dość już dziś biegania; jutro zobaczymy."],
  ["Bugünlük bu kadar. Yarın sabah gel.", "That's all for today. Come tomorrow morning.", "Na dziś tyle. Przyjdź jutro rano."],
  ["{name} hastalığı senden kaptı. Tahlili masaya koydu; sorusu kısa, cevabın uzun oldu.", "{name} caught the illness from you, and put the test on the table: a short question, a long answer.", "{name}: choroba od ciebie. Wynik badania leży na stole; krótkie pytanie, długa odpowiedź."],
  ["{name}: “{said}”", "{name}: “{said}”", "{name}: „{said}”"],
  // A parcel goes to someone: "Ozan'a" is "Ozan" where the language needs no ending.
  ...RESIDENTS.map((r) => { const [, en, pl] = NAME_ROWS.find(([tr]) => tr === r.title) ?? [r.title, r.title, r.title]; return [dative(r.title), en, pl]; }),
  ["çarşı", "the market street", "ulica targowa"],
  ["komşu", "neighbour", "sąsiedzie"],
];
const read = createLocalizer([...DARAMCIK_LOCALE, ...DARAMCIK_MESSAGES, ...COUNTER_TALK, ...NAME_ROWS]);
/** The rows know sums as "{n} TL"; the mark of the old lira steps aside while a line is read and comes back in its language. */
export function localize(text, lang) {
  const line = String(text ?? "");
  if ((lang !== "en" && lang !== "pl") || !line.includes(" TL (eski)")) return read(text, lang);
  return read(line.replaceAll(" TL (eski)", " TL"), lang).replace(/ TL(?!\p{L})/gu, lang === "pl" ? " TL (stare)" : " TL (old)");
}
/** The neighbourhood counts in fractions of a point; the life keeps whole ones. */
function wholePoints(state) {
  for (const key of ["energy", "stress", "health"]) if (Number.isFinite(state.health[key])) state.health[key] = Math.round(state.health[key]);
}
const NEIGHBOURHOOD = { RESIDENTS, ITEMS, LINES };

const packOf = (state) => (validatePack(state.flags?.daramcik) ? state.flags.daramcik : null);
const weekStart = (state) => state.time.absoluteWeek * WEEK;
function minutesIn(state, pk) {
  return pk && pk.done.wk === state.time.absoluteWeek ? (pk.done.wkMin ?? 0) : 0;
}

/** Oyuncunun sevgilisi ya da eşi; yoksa null. */
function loverOf(state) {
  const id = state.social?.currentPartnerNpcId;
  return id ? (getPerson(state, id) ?? null) : null;
}

/**
 * Tedavi edilmemiş bir hastalıkla yakınlık: korunmasızsa geçer, prezervatif çoğunu durdurur.
 * Daha önce açıkça konuşulduysa karşı taraf tedbirlidir. Dönen metin olay cümlesine eklenir.
 */
export function shareIllness(state, protectedSex) {
  const pk = packOf(state);
  if (!pk || !contagious(pk) || pk.done.stiTold) return "";
  const h = tcHost(state);
  if (h.rand() >= (protectedSex ? 0.12 : 0.75)) return "";
  pk.done.stiTold = 1;
  pk.body.sti.known = true;
  h.loverHears(false);
  const text = `${h.lover()} hastalığı senden kaptı. Tahlili masaya koydu; sorusu kısa, cevabın uzun oldu.`;
  addMemory(state, text);
  return text;
}

export function tcHost(state, { view = false } = {}) {
  const pk = packOf(state);
  const change = (key, d) => {
    if (!view && Number.isFinite(d) && d) adjustHealth(state, { [key]: d });
  };
  return {
    timeless: true,
    now: () => weekStart(state) + minutesIn(state, pk),
    tod: () => 22 * 60,
    dow: () => 1,
    date: () => ({
      y: state.time.year,
      mo: state.time.month,
      d: Math.min(28, 1 + ((state.time.weekOfMonth || 1) - 1) * 7),
    }),
    rand: () => (view ? 0.5 : nextRandom(state)),
    px: (base) => Math.max(1, Math.round(base * PER_2017_TL)),
    fmt: (n) => formatPeriodMoney(n, economyYear(state), state.time.date),
    cash: () => Math.max(0, state.finances.balance),
    pay: (n, label) => {
      n = Math.max(0, Math.round(n));
      if (view || n > state.finances.balance) return false;
      transact(state, -n, label, "daramcik");
      return true;
    },
    gain: (n, label) => {
      n = Math.max(0, Math.round(n));
      if (!view && n) transact(state, n, label, "daramcik");
    },
    mood: (d) => change("stress", -d),
    health: (d) => change("health", d),
    energy: (d) => change("energy", d),
    appetite: () => {},
    healthValue: () => state.health.health,
    energyValue: () => state.health.energy,
    age: () => state.player.age || 0,
    lover: () => loverOf(state)?.name ?? "",
    loverHears: (told) => {
      const lover = !view && loverOf(state);
      if (lover) applyRelationshipDelta(state, lover.id, told ? { trust: -5, tension: 6 } : { closeness: -12, trust: -22, tension: 24 });
    },
    hold: (why, minutes) => {
      if (view) return;
      // Birkaç günden uzun kalışlar TC SIM'in kendi gözaltı haftalarına işlenir: iş ve kararlar durur.
      if (["nezaret", "tutuklu", "cezaevi"].includes(why) && minutes >= 3 * DAY) {
        const book = normalizeRisk(state);
        const until = state.time.absoluteWeek + Math.max(1, Math.round(minutes / WEEK));
        book.detainedUntil = Math.max(book.detainedUntil ?? 0, until);
      }
    },
    die: (text) => {
      if (view) return;
      // TC SIM'in yaşam sistemi ileri yaştan önce ölüm üretmez; aşırı doz yoğun bakım ve uzun toparlanmadır.
      adjustHealth(state, { health: -100, stress: 25, energy: -60 });
      adjustHealth(state, { health: 3 });
      const pkNow = state.flags.daramcik;
      pkNow.held = { why: "hastane", until: weekStart(state) + 3 * WEEK };
      pkNow.done.dead = 0;
      addMemory(state, `${text} Ambulans yetişti; yoğun bakımda haftalar geçti.`, "important");
    },
    news: () => {},
    crowd: () => (view ? 2 : Math.floor(nextRandom(state) * 5)),
    patrol: () => !view && nextRandom(state) < 0.1,
    outdoors: () => true,
    atHome: () => true,
    stove: () => STOVE_HOMES.has(state.household?.homeId),
    snowy: () =>
      (state.time.month === 1 || state.time.month === 2) && state.time.absoluteWeek % 2 === 0,
    investments: false,
    lines: NEIGHBOURHOOD,
    playerName: () => state.player.name,
  };
}

/** Bu hafta mahalleye çıkıldı mı; çıkılmadıysa bir zaman birimi gerekir. */
export function daramcikWeekOpen(state) {
  return state.weekly.selectedIds.includes(WEEK_ID);
}
export function daramcikWeekAvailability(state) {
  if (state.lifetime?.death) return { ok: false, reason: "Yaşam tamamlandı." };
  if (state.events.active) return { ok: false, reason: "Önce açık olayı bitir." };
  if (isDetained(state)) return { ok: false, reason: "İçeridesin; bekle." };
  if (daramcikWeekOpen(state)) return { ok: true };
  if (state.weekly.used >= getWeeklyActivityLimit(state))
    return { ok: false, reason: "Bu hafta zaman kalmadı." };
  return { ok: true };
}

export function daramcikMenu(state) {
  const pk = packOf(state) ?? createPack();
  return packMenu(pk, tcHost(state, { view: true }));
}

export function daramcikAct(state, id) {
  const available = daramcikWeekAvailability(state);
  if (!available.ok) return available;
  if (state.flags.daramcik !== undefined && !packOf(state))
    return { ok: false, reason: "Mahalle kaydı okunamadı." };
  const pk = (state.flags.daramcik ??= createPack());
  if (!pk.last) pk.last = weekStart(state);
  if (pk.done.wk !== state.time.absoluteWeek) {
    pk.done.wk = state.time.absoluteWeek;
    pk.done.wkMin = 0;
  }
  const h = tcHost(state);
  if (isHeld(pk, h.now())) {
    if (id !== "bekle")
      return { ok: false, reason: HELD_TEXT[pk.held.why] || "İçeridesin; bekle." };
    const before = h.now();
    pk.done.wkMin = Math.min(WEEK - 1, pk.held.until - weekStart(state));
    const notes = elapse(pk, h, Math.max(pk.last, before), h.now());
    wholePoints(state);
    if (pk.held && h.now() >= pk.held.until) pk.held = null;
    return {
      ok: true,
      message: [
        isHeld(pk, h.now())
          ? "Hafta içeride geçiyor; çıkış haftayı değerlendirdikten sonra."
          : "Çıktın; hafta devam ediyor.",
        ...notes,
      ].join(" "),
    };
  }
  const section = packMenu(pk, h).find((s) => s.actions.some((a) => a.id === id));
  const action = section?.actions.find((a) => a.id === id);
  if (!action) return { ok: false, reason: "Bu işlem şu anda yok." };
  if (action.off) return { ok: false, reason: action.off };
  const minutes = Math.max(0, Math.round(action.minutes || 0));
  if (pk.done.wkMin + minutes >= WEEK)
    return { ok: false, reason: "Bu haftanın saatleri doldu; haftayı değerlendir." };
  const opens = !daramcikWeekOpen(state);
  if (opens) {
    state.weekly.used += 1;
    state.weekly.selectedIds.push(WEEK_ID);
  }
  const before = h.now();
  const { message, refused } = packTry(pk, h, id);
  // Geri çevrilen iş ne saat ne haftalık hak harcar.
  if (refused) {
    if (opens) {
      state.weekly.used -= 1;
      state.weekly.selectedIds.pop();
    }
    return { ok: false, reason: message };
  }
  pk.done.wkMin += minutes;
  const notes = elapse(pk, h, Math.max(pk.last, before), h.now());
  wholePoints(state);
  return { ok: true, message: [message, ...notes].filter(Boolean).join(" ") };
}

/** Hafta kapanınca: bedenin, hukukun, kışın, alışkanlığın ve piyasanın haftası. */
export function processDaramcikWeek(state) {
  const pk = packOf(state);
  if (!pk || state.lifetime?.death) return "";
  const h = tcHost(state);
  const to = weekStart(state);
  const notes = pk.last < to ? elapse(pk, h, pk.last, to) : [];
  const nights = pk.done.coldDue ?? 0;
  let cold = "";
  for (let i = 0; i < nights; i++) cold = coldNight(pk, h) || cold;
  if (cold) notes.push(cold);
  wholePoints(state);
  pk.done.wk = state.time.absoluteWeek;
  pk.done.wkMin = 0;
  const text = [...new Set(notes)].join(" ");
  if (text && notes.some((n) => /Mahkeme|gözaltı|Polis|nezaret|içeride/i.test(n)))
    addMemory(state, text.slice(0, 400), "important");
  return text;
}

const ORDER = [
  ["icerisi"],
  [
    "canta",
    "komsu",
    "carsi",
    "rihtim",
    "tekel",
    "eczane",
    "pazar",
    "hamam",
    "saha",
    "kedi",
    "tramvay",
    "soba",
  ],
  ["kumar", "gece", "torbaci", "silah", "suc", "ganyan", "av"],
  ["karakol", "avukat", "muhtar", "daire", "ibadet"],
];
const GROUPS = ["İçerisi", "Mahalle hayatı", "Gece ve yeraltı · 18+", "Kurumlar ve hukuk"];
// Açılan kartlar yeniden çizimde açık kalır.
const OPEN = new Set(["icerisi", "canta", "komsu", "suc"]);
if (typeof globalThis.document?.addEventListener === "function")
  globalThis.document.addEventListener(
    "toggle",
    (event) => {
      const card = event.target;
      if (!card?.classList?.contains("daramcik-card")) return;
      if (card.open) OPEN.add(card.dataset.section);
      else OPEN.delete(card.dataset.section);
    },
    true,
  );

/** `only` prints just those counters under the line about the week; `without` leaves counters to another screen. */
/** What the police desk of the quarter has written about the player. */
export const daramcikSicili = (state) => packOf(state)?.law?.sabika || 0;

export function renderDaramcikShelf(state, { escapeText, lang = "tr", only = null, without = [] }) {
  const L = (text) => escapeText(localize(String(text ?? ""), lang));
  const pk = packOf(state);
  const sections = new Map(daramcikMenu(state).map((s) => [s.id, s]));
  const week = daramcikWeekAvailability(state);
  const opened = daramcikWeekOpen(state);
  const used = minutesIn(state, pk);
  const weekLine = `<p class="context-note">${opened ? L(`Bu hafta mahalledesin · ${Math.floor(used / 60)} saat geçti.`) : week.ok ? L("Mahalleye çıkmak bu haftadan 1 zaman birimi kullanır; aynı hafta içinde istediğin kadar iş yapabilirsin.") : L(week.reason)}</p>`;
  const head = `<section class="panel daramcik-intro"><div class="panel-head"><div><p class="eyebrow">DARAMCIK</p><h2>${L("Mahalle & Gece")}</h2></div></div><p class="context-note">${L("Tekel, eczane, pazar, hamam, halı saha, tramvay; gece Keten Sokak'ın arka kapısı.")} ${L("Her şeyin bir saati, bir bedeli ve bir izi var.")}</p>${weekLine}</section>`;
  const card = (s) => {
    const lines = s.lines?.length
      ? `<dl class="daramcik-lines">${s.lines.map(([k, v]) => `<div><dt>${L(k)}</dt><dd>${L(v)}</dd></div>`).join("")}</dl>`
      : "";
    const actions = s.actions.map((a) =>
      a.id === "bekle" ? { ...a, label: "Çıkışı bekle", minutes: 0 } : a,
    );
    const buttons = actions.length
      ? `<div class="daramcik-actions">${actions
          .map((a) => {
            const why = a.off || (!week.ok ? week.reason : "");
            return `<button class="button button-quiet daramcik-act" data-daramcik="${escapeText(a.id)}" ${why ? "disabled" : ""} title="${L(why || "")}"><strong>${L(a.label)}</strong>${why ? `<small>${L(why)}</small>` : a.note ? `<small>${L(a.note)}</small>` : ""}</button>`;
          })
          .join("")}</div>`
      : "";
    return `<details class="panel daramcik-card" data-section="${escapeText(s.id)}" ${OPEN.has(s.id) ? "open" : ""}><summary><strong>${L(s.title)}</strong>${s.closed ? ` <small>${L(s.closed)}</small>` : ""}</summary><p class="context-note">${L(s.sub)}</p>${s.note ? `<p class="context-note">${L(s.note)}</p>` : ""}${lines}${buttons}</details>`;
  };
  if (only) return `<div class="daramcik-shelf" data-i18n-skip>${weekLine}${only.map((id) => sections.get(id)).filter(Boolean).map(card).join("")}</div>`;
  const groups = ORDER.map((ids, i) => {
    const cards = ids.filter((id) => !without.includes(id)).map((id) => sections.get(id)).filter(Boolean);
    return cards.length
      ? `<section class="daramcik-group"><h3>${L(GROUPS[i])}</h3>${cards.map(card).join("")}</section>`
      : "";
  }).join("");
  const feed = pk?.feed?.length
    ? `<section class="panel daramcik-group"><h3>${L("Mahallede konuşulanlar")}</h3><ul class="daramcik-feed">${pk.feed
        .slice(-8)
        .reverse()
        .map((x) => `<li>${L(x.text)}</li>`)
        .join("")}</ul></section>`
    : "";
  return `<div class="daramcik-shelf" data-i18n-skip>${head}${groups}${feed}</div>`;
}

export { HELD_TEXT, isHeld };
