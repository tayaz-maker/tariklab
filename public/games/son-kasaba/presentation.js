import { HELP_SECTIONS } from "./help.js";
import {
  BUILDINGS,
  COHORTS,
  GROUPS,
  NPCS,
  INVESTORS,
  EVENTS,
  IDENTITIES,
  ENDINGS,
  ROLE_TEXT,
} from "./data.js";
import {
  population,
  endingFor,
  LIRA,
  youngPopulation,
  indicators,
  economy,
  actionInfo,
  CIVIC_ACTIONS,
  TOWN_STAGES,
  INSTITUTION_NAMES,
  investorTerms,
  signingEffects,
  triage,
  maintenanceForecast,
  FULL_REPAIR_RELIEF,
  PATCHES,
  BACKLOG_BREAKDOWN,
  BACKLOG_FREE,
  nextCapacity,
  capacityLimit,
  BASE_CAPACITY,
  STRETCH_MAX,
  RESERVE_AT,
  RESERVE_BONUS,
} from "./sim.js";
import { escapeHtml as h, helpPanel, language, text as t } from "../next-wave/shared/runtime.js";
import { homesFor, readPage } from "./village/album.js";
import { HOME_OF, HOST_AT, face } from "./village/faces.js";
import { HOUSE, PART_ICONS, PLACE_ICONS } from "./village/icons.js";
import { askerOf, placeOf } from "./village/where.js";
export { askerOf };
import { LIT_EVENTS, LIT_PEOPLE, LIT_PLACE } from "./komsular.js";
import { wordOf } from "./village/voices.js";
import { count, filmTitle, monthName, pageNews, reader, say } from "./village/words.js";

/** New sentences carry their Polish with them; older ones are looked up by the site. */
export const T = (turkish, english, polish) => say([turkish, english, polish]);
/** Names and sentences of the data files, in the language of the reader. */
export const tr = (p) => (reader() === "pl" ? window.tlabPlBody?.translate?.(p[1]) || p[1] : t(p[0], p[1]));
export const number = (n) =>
  Math.round(n).toLocaleString({ tr: "tr-TR", en: "en-GB", pl: "pl-PL" }[reader()] || (language() === "en" ? "en-GB" : "tr-TR"));
const signed = (n) => `${n > 0 ? "+" : n < 0 ? "−" : "±"}${number(Math.abs(n))}`;
/** Money is counted in units and written in lira (see LIRA in sim.js). */
export const lira = (n) => number(n * LIRA);
const signedLira = (n) => signed(n * LIRA);

export const NAV = [
  ["center", "Köy", "Village", "Wieś"],
  ["agenda", "Talepler", "Requests", "Prośby"],
  ["services", "Hizmetler", "Services", "Usługi"],
  ["business", "İşletmeler", "Businesses", "Firmy"],
  ["population", "Göç", "Migration", "Migracja"],
  ["groups", "Gruplar", "Groups", "Grupy"],
  ["investors", "Yatırım", "Investment", "Inwestycje"],
  ["files", "Kurumlar", "Institutions", "Urzędy"],
];
export function navButtons(s) {
  const open = s.events.filter((e) => e.status === "open").length,
    offers = s.investors.filter((o) => o.status === "offered").length;
  return NAV.map(([id, ...name]) => {
    const n = id === "agenda" ? open : id === "investors" ? offers : 0;
    return `<button type="button" data-screen="${id}" title="${h(say(name))}" class="${s.ui.screen === id ? "is-active" : ""}">${PART_ICONS[id]}<span>${h(say(name))}</span>${n && !s.ended ? `<b class="nav-count">${n}</b>` : ""}</button>`;
  }).join("");
}

export const LABELS = {
  budget: ["Bütçe", "Budget"],
  debt: ["Borç", "Debt"],
  road: ["Yol", "Road"],
  supply: ["Stok", "Supply"],
  prices: ["Fiyat endeksi", "Price index"],
  rent: ["Kira baskısı", "Rent pressure"],
  water: ["Su", "Water"],
  energy: ["Enerji altyapısı", "Power network"],
  jobs: ["İş imkânı", "Jobs"],
  trust: ["Halk güveni", "Public trust"],
  health: ["Sağlık hizmeti", "Healthcare"],
  school: ["Eğitim hizmeti", "Education"],
  services: ["Hizmet kalitesi", "Service quality"],
  social: ["Sosyal hayat", "Social life"],
  pollution: ["Kirlilik", "Pollution"],
  reputation: ["İtibar", "Reputation"],
  localIdentity: ["Yerel kimlik", "Local identity"],
  inequality: ["Eşitsizlik", "Inequality"],
  company: ["Şirket kontrolü", "Company control"],
  production: ["Üretim", "Production"],
  agriculture: ["Tarım", "Agriculture"],
  tourism: ["Turizm", "Tourism"],
  enterprise: ["Girişim", "Enterprise"],
};
/** More of these is worse. */
const LESS_IS_BETTER = new Set(["debt", "prices", "rent", "pollution", "inequality", "company"]);
const CHAIN_LABELS = {
  "road-supply": ["Yol ve stok", "Road and supply", "Droga i zapasy"],
  "school-families": ["Okul ve aileler", "School and families", "Szkoła i rodziny"],
  "investor-dependency": ["Yatırımcı bağımlılığı", "Investor dependency", "Zależność od inwestorów"],
  "town-charter": ["Köy şartı", "Village charter", "Karta wsi"],
  "maintenance-debt": ["Bakım borcu", "Maintenance backlog", "Zaległości w naprawach"],
};
const CHAIN_STAGES = {
  signal: ["sinyal", "signal", "sygnał"],
  risk: ["risk", "at risk", "ryzyko"],
  crisis: ["kriz", "in crisis", "kryzys"],
  stable: ["dengede", "stable", "w równowadze"],
  "teacher-left": ["öğretmen ayrıldı", "teacher left", "nauczycielka wyjechała"],
  dependency: ["bağımlılık", "dependency", "zależność"],
  bargained: ["pazarlıklı", "bargained", "wynegocjowane"],
  available: ["erişilebilir", "available", "w zasięgu"],
};
const INSTITUTION_WORK = {
  council: ["Grup baskısını dengeler: her ay halk güveni +1.", "Balances the groups: public trust +1 every month.", "Równoważy grupy: zaufanie +1 co miesiąc."],
  "service-board": ["Ocak ve okul sırasını düzenler: sağlık, eğitim ve hizmet +4.", "Keeps the clinic and school queue in order: health, education and services +4.", "Porządkuje kolejki w przychodni i szkole: zdrowie, edukacja i usługi +4."],
  "market-desk": ["Tezgâhları takip eder: yerel işletme geliri %5 artar.", "Looks after the stalls: local business income +5%.", "Pilnuje straganów: dochód lokalnych firm +5%."],
  "planning-office": ["Sahayı planlar: bakım ve altyapı gideri %7 azalır.", "Plans the field work: maintenance and infrastructure cost 7% less.", "Planuje prace: utrzymanie i infrastruktura tańsze o 7%."],
  "social-council": ["Göç masasını kurar: bütün hanelerde gitme isteği azalır.", "Runs the migration desk: every household is less inclined to leave.", "Prowadzi biuro migracji: wszyscy mniej chętnie wyjeżdżają."],
  "town-charter": ["Mühürlü söz: şirket kontrolü her ay 1 azalır, yerel kimlik korunur.", "A sealed promise: company control falls by 1 a month and local identity is protected.", "Zapieczętowana obietnica: kontrola firmy maleje o 1 miesięcznie, tożsamość jest chroniona."],
};

/* ---- small pieces ---- */
const band = (v, inverse = false) =>
  inverse
    ? v > 70
      ? T("Çok yüksek", "Very high", "Bardzo wysoko")
      : v > 50
        ? T("Yüksek", "High", "Wysoko")
        : v > 30
          ? T("Orta", "Moderate", "Średnio")
          : T("Düşük", "Low", "Nisko")
    : v < 30
      ? T("Kritik", "Critical", "Krytycznie")
      : v < 50
        ? T("Kırılgan", "Fragile", "Krucho")
        : v < 70
          ? T("İdare ediyor", "Holding up", "Jako tako")
          : T("Güçlü", "Strong", "Mocno");
const toneOf = (v, inverse = false) => {
  const n = inverse ? 100 - v : v;
  return n < 30 ? "bad" : n < 50 ? "weak" : n < 70 ? "fair" : "good";
};
const bar = (value, tone, label) =>
  `<span class="bar is-${tone}" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(value)}" aria-label="${h(label)}"><i style="width:${Math.max(2, Math.min(100, value)).toFixed(0)}%"></i></span>`;
function meter(label, value, inverse = false) {
  return `<div class="town-meter"><span>${h(label)}</span><strong>${number(value)} <em>${band(value, inverse)}</em></strong>${bar(value, toneOf(value, inverse), label)}</div>`;
}
export const effects = (e) =>
  `<ul class="effects">${Object.entries(e)
    .filter(([, v]) => v)
    .map(([k, v]) => {
      const good = v > 0 !== LESS_IS_BETTER.has(k);
      return `<li class="${good ? "is-good" : "is-bad"}">${h(tr(LABELS[k] || [k, k]))} <b>${["budget", "debt"].includes(k) ? `${signedLira(v)} TL` : signed(v)}</b></li>`;
    })
    .join("")}</ul>`;
/** Where on the map a piece of work is done. */
const DONE_AT = { road: "bus", water: "farms", energy: "factory", cleanup: "factory", support: "market", festival: "cafe", housing: "hall" };
/**
 * What a decision has just done, for the map: the building, the mood and up to three short
 * lines such as "Yol +22". Read from the village before and after, so it can never promise more.
 */
export function deedOf(command, before, after) {
  const [kind, id, choice] = command.split("@")[0].split(":"),
    lines = [],
    add = (name, v, good = v > 0) => v && lines.push({ text: `${name} ${signed(v)}`, good });
  const place =
    kind === "repair" || kind === "toggle"
      ? id
      : kind === "event"
        ? placeOf(EVENTS.find((d) => d.id === id))
        : kind === "investor"
          ? INVESTORS.find((d) => d.id === id)?.building
          : kind === "talk"
            ? HOME_OF[id]
            : after.ui.screen === "place" && WORK_AT[after.ui.place]?.includes(id)
              ? after.ui.place
              : DONE_AT[id] || "hall";
  for (const b of after.buildings) {
    const old = before.buildings.find((x) => x.id === b.id);
    if (b.id !== place) continue;
    if (b.open !== old.open) lines.push({ text: openWord(b), good: b.open });
    add(t("Fiziksel durum", "Condition"), Math.round(b.condition - old.condition));
  }
  if (kind === "talk") {
    const [now, old] = [after, before].map((s) => s.npcs.find((n) => n.id === id));
    add(T("Güven", "Trust", "Zaufanie"), Math.round(now.trust - old.trust));
  }
  Object.keys(after.metrics)
    .map((k) => [k, Math.round(after.metrics[k]) - Math.round(before.metrics[k])])
    .filter(([k, v]) => v && LABELS[k])
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .forEach(([k, v]) => add(tr(LABELS[k]), v, v > 0 !== LESS_IS_BETTER.has(k)));
  const refused = choice === "reject" || choice === "decline" || (kind === "toggle" && !after.buildings.find((b) => b.id === id)?.open),
    mood = refused ? "quiet" : kind === "talk" || kind === "coalition" || choice === "negotiate" || id === "loan" || id === "repay" ? "word" : ["repair", "patch", "toggle"].includes(kind) || ["road", "water", "energy", "cleanup"].includes(id) ? "work" : "good";
  return { place: place || "hall", mood, lines: lines.slice(0, 3) };
}
const facts = (rows) =>
  `<dl class="facts">${rows.map(([name, value, note = "", tone = ""]) => `<div${tone ? ` class="is-${tone}"` : ""}><dt>${h(name)}</dt><dd>${value}${note ? ` <small>${h(note)}</small>` : ""}</dd></div>`).join("")}</dl>`;

/** The month's field capacity as cells: used, free, and the stretch zone. */
export function capacityCells(s) {
  const max = s.capacityMax || BASE_CAPACITY,
    used = s.capacityUsed || 0;
  const cells = Array.from({ length: capacityLimit(s) }, (_, k) =>
    `<i class="${k < used ? (k >= max ? "is-stretch" : "is-used") : k >= max ? "is-zone" : ""}"></i>`,
  ).join("");
  return `<span class="cap-cells" role="img" aria-label="${h(T(`Kapasite ${used}/${max}, ${STRETCH_MAX} zorlama payı`, `Capacity ${used}/${max}, ${STRETCH_MAX} stretch points`, `Punkty pracy ${used}/${max}, nadgodziny: ${STRETCH_MAX}`))}">${cells}</span>`;
}
export function button(s, cmd, label) {
  const a = actionInfo(s, cmd);
  const stretch = !a.reason && a.stretch ? `<span class="stretch">${h(T(`${a.stretch} zorlama`, `${a.stretch} stretch`, `nadgodziny: ${a.stretch}`))}</span>` : "";
  const price = a.cost ? `${lira(a.cost)} TL` : T("bedelsiz", "no cost", "bez kosztów");
  return `<button type="button" data-command="${h(cmd)}" ${a.reason ? "disabled" : ""} class="act${stretch ? " is-stretching" : ""}"><strong>${h(label || tr(a.label))}</strong><small><span class="act-effort">${h(T(`${a.effort} kapasite`, `${a.effort} capacity`, `${a.effort} pkt pracy`))}</span><span class="act-price">${h(price)}</span>${stretch}${a.reason ? `<em>${h(tr(a.reason))}</em>` : ""}</small></button>`;
}
/** One line tying crisis, investment and upkeep together: the maintenance backlog. */
function backlogLine(s) {
  const f = maintenanceForecast(s);
  const move = signed(f.growth);
  const tone = f.risk === "low" ? "" : f.risk === "near" ? "is-invest" : "is-urgent";
  const text = T(
    `Bakım borcu ${f.backlog}/100. Ay kapanınca ${move}. ${f.cost ? `Aylık ${lira(f.cost)} TL tutuyor` : `${BACKLOG_FREE} puana kadar bedelsiz`}; ${BACKLOG_BREAKDOWN} puanda arıza başlar.`,
    `Maintenance backlog ${f.backlog}/100. ${move} at month close. ${f.cost ? `It costs ${lira(f.cost)} TL a month` : `Free up to ${BACKLOG_FREE}`}; breakdowns start at ${BACKLOG_BREAKDOWN}.`,
    `Zaległości w naprawach ${f.backlog}/100. Na koniec miesiąca ${move}. ${f.cost ? `Kosztują ${lira(f.cost)} TL miesięcznie` : `Do ${BACKLOG_FREE} bez kosztów`}; awarie od ${BACKLOG_BREAKDOWN}.`,
  );
  const back = f.returning.length
    ? ` <span>${h(T("Bu ay geri dönen yama:", "Patches coming back this month:", "Łaty wracające w tym miesiącu:"))} ${f.returning.map((r) => `${h(tr(LABELS[r.id]))} ${signed(r.amount)}`).join(", ")}</span>`
    : "";
  return `<p class="month-plan__backlog ${tone}">${bar(f.backlog, toneOf(f.backlog, true), t("Bakım borcu", "Maintenance backlog"))}<span>${h(text)}</span>${back}</p>`;
}
const PATCH_LABELS = {
  road: ["Yolu yamala", "Patch the road", "Załataj drogę"],
  water: ["Su hattını yamala", "Patch the water line", "Załataj wodociąg"],
  energy: ["Elektrik hattını yamala", "Patch the power line", "Załataj sieć energetyczną"],
};
/** Quick patches: relief now, a return later and a bigger backlog. */
function patches(s) {
  return `<h3>${t("Hızlı yama ya da tam onarım", "Quick patch or full repair")}</h3><p class="hint">${t("Yama ucuzdur ve bugünü kurtarır; birkaç ay sonra geri döner ve bakım borcunu büyütür. Tam onarım pahalıdır ama borcu eritir.", "A patch is cheap and saves today; it comes back a few months later and grows the backlog. A full repair costs more but works the backlog down.")}</p><div class="town-actions">${Object.entries(PATCHES)
    .map(
      ([id, p]) =>
        `<article>${button(s, `patch:${id}`, PATCH_LABELS[id] && say(PATCH_LABELS[id]))}<p class="effect-preview">${h(T(`Şimdi ${signed(p.now)}, ${p.after} ay sonra ${signed(p.back)}. Bakım borcu ${signed(p.backlog)}.`, `${signed(p.now)} now, ${signed(p.back)} after ${p.after} months. Backlog ${signed(p.backlog)}.`, `Teraz ${signed(p.now)}, po ${p.after} miesiącach ${signed(p.back)}. Zaległości ${signed(p.backlog)}.`))}</p></article>`,
    )
    .join("")}</div>`;
}
/** This month's plan: what the capacity buys, what is urgent, what can wait. */
function monthPlan(s) {
  const max = s.capacityMax || BASE_CAPACITY,
    used = s.capacityUsed || 0,
    next = nextCapacity(s),
    q = triage(s);
  const status =
    used > max
      ? T(`Ekip zorlanıyor: gelecek ay kapasite ${next}.`, `The team is stretched: next month's capacity is ${next}.`, `Ekipa jest przeciążona: w przyszłym miesiącu punktów pracy będzie ${next}.`)
      : max - used >= RESERVE_AT
        ? T(`${max - used} boş: böyle kapatırsan gelecek ay +${RESERVE_BONUS} kapasite.`, `${max - used} free: close like this and next month gains +${RESERVE_BONUS}.`, `Wolne: ${max - used}. Zamknij tak miesiąc, a w następnym dostaniesz +${RESERVE_BONUS}.`)
        : T(`${max - used} kapasite kaldı. ${STRETCH_MAX} puana kadar zorlayabilirsin; her puan gelecek aydan düşer.`, `${max - used} capacity left. You can stretch up to ${STRETCH_MAX}; each point comes off next month.`, `Zostało: ${max - used}. Możesz dołożyć do ${STRETCH_MAX} nadgodzin; każda obciąży przyszły miesiąc.`);
  const row = (x, tone) => {
    const place = x.kind === "building" ? x.id : null;
    return `<li><button type="button" class="plan-item ${tone}" ${place ? `data-place-card="${place}"` : `data-screen="${x.screen}"`}><strong>${h(tr(x.label))}</strong><small>${h(tr(x.reason))}</small></button></li>`;
  };
  return `<section class="month-plan" aria-label="${t("Bu ayın planı", "This month's plan")}"><div class="month-plan__head"><p class="month-plan__cap"><strong>${used}/${max}</strong> ${T("saha kapasitesi", "field capacity", "punktów pracy")}</p>${capacityCells(s)}</div><p class="month-plan__status">${h(status)}</p>${backlogLine(s)}<div class="month-plan__lists"><div><h3 class="is-urgent">${t("Acil", "Urgent")}</h3>${q.urgent.length ? `<ul>${q.urgent.map((x) => row(x, "is-urgent")).join("")}</ul>` : `<p class="empty">${t("Bu ay düşecek dosya ya da çöken altyapı yok.", "Nothing lapses this month and no infrastructure is failing.")}</p>`}</div><div><h3 class="is-invest">${T("Bekleyebilir", "Can wait", "Może poczekać")}</h3>${q.invest.length ? `<ul>${q.invest.map((x) => row(x, "is-invest")).join("")}</ul>` : `<p class="empty">${t("Açık fırsat yok.", "No open opportunity.")}</p>`}</div></div></section>`;
}
export function civic(s, ids) {
  return `<div class="town-actions">${CIVIC_ACTIONS.filter((a) => ids.includes(a.id))
    .map(
      (a) =>
        `<article>${button(s, `civic:${a.id}`)}${effects(a.effects)}${FULL_REPAIR_RELIEF[a.id] ? `<p class="effect-preview">${h(T(`bakım borcu −${FULL_REPAIR_RELIEF[a.id]}`, `backlog −${FULL_REPAIR_RELIEF[a.id]}`, `zaległości −${FULL_REPAIR_RELIEF[a.id]}`))}</p>` : ""}</article>`,
    )
    .join("")}</div>`;
}

/* ---- requests ---- */
const npcOf = (s, id) => s.npcs.find((n) => n.id === id);
/** Somebody from the village, with their mood on their face. */
export function portrait(s, id) {
  const n = npcOf(s, id);
  return face(id, n?.trust ?? 50, { away: n ? !n.present : false });
}
export function requestCard(s, e) {
  const d = EVENTS.find((d) => d.id === e.id),
    who = askerOf(d),
    person = NPCS.find((n) => n.id === who),
    place = BUILDINGS.find((b) => b.id === placeOf(d));
  return `<article class="request" data-request="${h(e.id)}"><header>${portrait(s, who)}<div><p class="asker"><b>${h(tr(person.name))}</b> <button type="button" class="link" data-place-card="${place.id}">${h(tr(place.name))}</button></p><h3>${h(tr(d.title))}</h3><span class="due${e.expires <= s.month ? " is-last" : ""}">${h(T(`Son yanıt: ay ${e.expires}`, `Reply by month ${e.expires}`, `Do miesiąca ${e.expires}`))}</span></div></header><p class="said">${h(tr(d.text))}</p><div class="choices">${d.choices
    .map(
      (c) =>
        `<div>${button(s, `event:${e.id}:${c.id}`, tr(c.label))}${effects(c.effects)}${c.delay ? `<p class="effect-preview">${t("Takip dosyası açılır; sonuç sonraki aylarda gelir.", "Opens a follow-up file; consequences arrive in later months.")}</p>` : ""}</div>`,
    )
    .join("")}</div></article>`;
}
export const openRequests = (s) => s.events.filter((e) => e.status === "open");
function agenda(s) {
  return `<h2>${T("Kapına gelenler", "At your door", "Kto puka do drzwi")}</h2>${
    openRequests(s)
      .map((e) => requestCard(s, e))
      .join("") ||
    `<p class="empty">${t("Şu an açık talep yok. Hizmetlere ve gelecek ayın bütçesine bakabilirsin.", "No open requests. You can review services and next month's budget.")}</p>`
  }`;
}

/* ---- buildings ---- */
function buildingActions(s, d, b) {
  return `<div class="town-actions">${button(s, `repair:${d.id}`, T("Onar (durum +30)", "Repair (condition +30)", "Napraw (stan +30)"))}${button(s, `toggle:${d.id}`, b.open ? t("Geçici kapat", "Temporarily close") : t("Yeniden aç", "Reopen"))}</div>`;
}
const openWord = (b) => (b.open ? T("Açık", "Open", "Otwarte") : T("Kapalı", "Closed", "Zamknięte"));
const buildingState = (b) =>
  `<span class="stamp ${b.open ? "" : "is-closed"}">${openWord(b)}</span>`;
const upkeepLine = (d, b) => {
  const cost = lira(d.upkeep * (b.open ? 1 : 0.15));
  return T(`Aylık bakım: ${cost} TL`, `Monthly upkeep: ${cost} TL`, `Miesięczne utrzymanie: ${cost} TL`);
};
const closedNote = () =>
  `<p class="hint">${t("Kapalı bina hizmet/gelir vermez; koruma gideri %15 sürer.", "Closed buildings provide no services or income; 15% preservation costs remain.")}</p>`;
function buildingCards(s, ids) {
  return `${closedNote()}<div class="town-grid">${BUILDINGS.filter((d) => ids.includes(d.id))
    .map((d) => {
      const b = s.buildings.find((b) => b.id === d.id);
      return `<article class="building"><div class="card-title"><button type="button" class="link" data-place-card="${d.id}">${PLACE_ICONS[d.id]}<h3>${h(tr(d.name))}</h3></button>${buildingState(b)}</div><p class="hint">${h(tr(ROLE_TEXT[d.role]))}</p>${meter(t("Fiziksel durum", "Condition"), b.condition)}<p class="hint">${upkeepLine(d, b)}</p>${buildingActions(s, d, b)}</article>`;
    })
    .join("")}</div>`;
}
/** Municipal work that starts at this door. */
const WORK_AT = {
  hall: ["loan", "repay", "housing"],
  market: ["support"],
  fuel: ["road"],
  workshop: ["support"],
  cafe: ["festival"],
  factory: ["energy", "cleanup"],
  farms: ["water"],
  heritage: ["festival"],
  bus: ["road"],
};
/** One building seen up close: its state, its people, whatever is asked for there. */
function placeCard(s) {
  const id = BUILDINGS.some((b) => b.id === s.ui.place) ? s.ui.place : "hall",
    d = BUILDINGS.find((b) => b.id === id),
    b = s.buildings.find((b) => b.id === id),
    host = NPCS.find((n) => n.id === HOST_AT[id]),
    here = openRequests(s).filter((e) => placeOf(EVENTS.find((d) => d.id === e.id)) === id),
    offer = INVESTORS.filter((i) => i.building === id && ["offered", "accepted"].includes(s.investors.find((o) => o.id === i.id).status));
  return `<section class="place" data-place-open="${id}"><div class="card-title"><span class="place-icon">${PLACE_ICONS[id]}</span><h2>${h(tr(d.name))}</h2>${buildingState(b)}</div><p>${h(tr(ROLE_TEXT[d.role]))}</p>${meter(t("Fiziksel durum", "Condition"), b.condition)}<p class="hint">${upkeepLine(d, b)}</p>${buildingActions(s, d, b)}${closedNote()}</section>${host ? personCard(s, host, true) : ""}${here.length ? `<h3>${T("Burada seni bekleyen", "Waiting for you here", "Tu czekają na ciebie")}</h3>${here.map((e) => requestCard(s, e)).join("")}` : ""}${WORK_AT[id] ? `<h3>${t("Doğrudan muhtarlık işleri", "Direct village work")}</h3>${civic(s, WORK_AT[id])}` : ""}${offer.length ? `<h3>${T("Buraya göz dikenler", "Who wants this place", "Kto chce to miejsce")}</h3><ul class="plain">${offer.map((i) => `<li><button type="button" class="link" data-screen="investors">${h(tr(i.name))}</button></li>`).join("")}</ul>` : ""}<p><button type="button" data-screen="center">${T("Köye dön", "Back to the village", "Wróć do wsi")}</button></p>`;
}

/* ---- people ---- */
const fact = (name, text) => `<li><span>${h(name)}:</span> <span>${h(text)}</span></li>`;
export function personCard(s, d, short = false) {
  const n = npcOf(s, d.id);
  return `<article class="person${n.present ? "" : " is-away"}"><header>${portrait(s, d.id)}<div><h3>${h(tr(d.name))}</h3><p>${n.present ? h(tr(d.goal)) : T("Köyden ayrıldı", "Left the village", "Wyjazd ze wsi")}</p></div></header>${d.voice ? `<p class="npc-voice">${h(tr(d.voice))}</p>` : ""}<div class="pair">${meter(t("Sana güveni", "Trust in you"), n.trust)}${meter(t("Köye bağlılık", "Village loyalty"), n.loyalty)}</div>${
    short
      ? ""
      : `<ul class="about">${fact(T("Yakını", "Close to", "Blisko z"), tr(NPCS.find((p) => p.id === d.relation).name))}${d.redLine ? fact(T("Kırmızı çizgisi", "Red line", "Granica"), tr(d.redLine)) : ""}${d.family ? fact(T("Ailesi", "Family", "Rodzina"), tr(d.family)) : ""}${n.memory.length ? fact(T("Aklında kalan", "Remembers", "Pamięta"), tr(n.memory.at(-1).text)) : ""}</ul>`
  }<div class="talks">${button(s, `talk:${d.id}`, T("Görüş", "Talk", "Porozmawiaj"))}</div></article>`;
}

/* ---- the literary neighbours: cards read from the save, with nothing of their own to keep ---- */
const litEvent = (id) => LIT_EVENTS.find((e) => e.id === id);
/** Where a neighbour stands with you; null as long as they have not come. */
function standing(s, p) {
  const id = `lit-${p.id}`,
    arcs = s.flags?.townArcs || {},
    at = (x) => s.events.find((e) => e.id === x)?.status;
  if (arcs[id] === "declined") return { mood: 18, line: T("Sana kırgın", "Hurt by you", "Ma do ciebie żal"), said: litEvent(id).choices[1] };
  if (arcs[id]) {
    const way = arcs[`${id}-yol`],
      ways = LIT_EVENTS.filter((e) => e.exclusive === `${id}-yol`);
    if (way) {
      const e = ways.find((e) => e.branch === way),
        gone = e.id === "lit-bahadir-ilce";
      return { mood: e.after ? 40 : 78, away: gone, settled: true, said: e.choices[0], line: gone ? T("Şehre döndü", "Back in the city", "Z powrotem w mieście") : T("Köyde, meselesi çözüldü", "In the village, the matter is settled", "We wsi, sprawa załatwiona") };
    }
    if (ways.some((e) => at(e.id) === "open")) return { mood: 50, open: true, line: T("Senden cevap bekliyor", "Waiting for your answer", "Czeka na twoją odpowiedź") };
    return { mood: 60, line: T("Köyde", "In the village", "We wsi"), said: litEvent(id).choices[0] };
  }
  return at(id) === "open" ? { mood: 50, open: true, line: T("Kapında", "At your door", "Stoi u twoich drzwi") } : null;
}
export const neighbours = (s) => LIT_PEOPLE.flatMap((p) => { const is = standing(s, p); return is ? [{ p, is }] : []; });
export const neighbourFaces = ({ p, is }) => `<span class="faces">${p.faces.map((id) => face(id, is.mood, { away: is.away })).join("")}</span>`;
export function neighbourCard(s, one) {
  const { p, is } = one,
    word = wordOf(s, p.id),
    place = BUILDINGS.find((b) => b.id === LIT_PLACE[`lit-${p.id}`]);
  return `<article class="person is-neighbour${is.away ? " is-away" : ""}" data-neighbour="${p.id}"><header>${neighbourFaces(one)}<div><h3>${h(T(...p.name))}</h3><p>${h(T(...p.work))}</p></div></header><p class="standing">${h(is.line)}${is.away ? "" : `<i aria-hidden="true">·</i><button type="button" class="link" data-place-card="${place.id}">${h(tr(place.name))}</button>`}</p>${word ? `<p class="npc-voice">${h(T(...word))}</p>` : ""}<ul class="about">${fact(T("İster", "Wants", "Chce"), T(...p.wants))}${fact(T("Korkar", "Fears", "Boi się"), T(...p.fears))}${fact(T("Yanında", "Carries", "Ma przy sobie"), T(...p.item))}${is.said ? fact(T("Senin kararın", "Your decision", "Twoja decyzja"), tr(is.said.label)) : ""}${is.settled ? fact(T("Sırrı", "Secret", "Sekret"), T(...p.secret)) : ""}</ul>${is.open ? `<div class="talks"><button type="button" class="act" data-screen="agenda">${T("Talebine bak", "See the request", "Zobacz prośbę")}</button></div>` : ""}</article>`;
}

/* ---- where it is heading ---- */
// Where the village is heading if the campaign closed today, and how far it is
// from the best ending. The endings are computed from public numbers, so the
// targets are shown rather than left for the player to guess.
const SOLD_AT = 55;
/** What the best ending asks for: name, where the village is, the mark, and whether to stay below it. */
function goalsOf(s) {
  const i = indicators(s),
    m = s.metrics;
  return [
    [t("Nüfus", "Population"), population(s), 850, false],
    [t("Genç/eğitimli", "Young/educated"), youngPopulation(s), 130, false],
    [t("Halk güveni", "Public trust"), m.trust, 55, false],
    [t("Hizmet", "Services"), i.services, 50, false],
    [t("Şirket kontrolü", "Company control"), m.company, SOLD_AT, true],
    [t("Eşitsizlik", "Inequality"), m.inequality, 68, true],
  ].map(([label, value, target, below]) => ({ label, value, target, below, ok: below ? value < target : value >= target }));
}
/** The goal in one glance, beside the row of months: how it would end today, and what is still missing. */
export function goalLine(s) {
  const goals = goalsOf(s),
    met = goals.filter((g) => g.ok).length,
    name = tr(ENDINGS[endingFor(s).id]);
  return `<button type="button" class="strip-goal" data-goal title="${h(T("Köyün gidişatını aç", "Open where the village is heading", "Otwórz: dokąd zmierza wieś"))}"><small>${h(s.ended ? T("Köyün sonu", "How it ended", "Zakończenie") : T("Oyun bugün bitse", "If it ended today", "Gdyby koniec był dziś"))}</small><strong>${h(name)}</strong><span class="goal-marks" role="img" aria-label="${h(T(`En iyi son için ${goals.length} hedeften ${met} tanesi tamam`, `${met} of ${goals.length} goals for the best ending are met`, `Cele najlepszego zakończenia: ${met} z ${goals.length}`))}">${goals.map((g) => `<i class="${g.ok ? "is-met" : ""}" title="${h(`${g.label}: ${number(g.value)}`)}"></i>`).join("")}<b>${met}/${goals.length}</b></span></button>`;
}
function trajectory(s) {
  const now = endingFor(s).id;
  const rows = goalsOf(s)
    .map(({ label, value, target, below, ok }) => {
      return `<li class="${ok ? "goal-ok" : "goal-miss"}"><span aria-hidden="true">${ok ? "✓" : "✗"}</span> <span>${h(label)} <b>${number(value)}</b></span> <small>${below ? T(`${target} altında kalmalı`, `must stay below ${target}`, `musi być poniżej ${target}`) : T(`hedef ${target}+`, `target ${target}+`, `cel ${target}+`)}</small></li>`;
    })
    .join("");
  return `<section class="town-trajectory" id="town-goals"><h3>${T("Köyün gidişatı", "Where the village is heading", "Dokąd zmierza wieś")}</h3><p>${T("Oyun bugün bitse:", "If the game ended today:", "Gdyby gra skończyła się dziś:")} <strong>${h(tr(ENDINGS[now]))}</strong></p><p class="hint">${h(T(`En iyi son “${tr(ENDINGS.reborn)}” için:`, `For the best ending, “${tr(ENDINGS.reborn)}”:`, `Do najlepszego zakończenia, „${tr(ENDINGS.reborn)}”:`))}</p><ul class="goal-list">${rows}</ul></section>`;
}
function pressureOf(s, i) {
  const m = s.metrics;
  if (m.road < 35 || m.supply < 45)
    return t("Ulaşım → stok → fiyat zinciri kritik.", "The transport → supply → price chain is critical.");
  if (i.school < 40) return t("Okul hizmeti aile göçünü tetikleyebilir.", "School services may trigger family migration.");
  if (s.debt > 120000)
    return t("Borç faizi hizmet bütçesini sıkıştırıyor.", "Debt interest is squeezing the service budget.");
  return t("Ani kriz yok; açık gündem ve gecikmiş dosyaları izle.", "No immediate crisis; watch open agenda items and delayed files.");
}

/* ---- money ---- */
const INCOME = {
  vehicles: ["Araç geliri", "Vehicle income"],
  local: ["Yerel vergi", "Local tax"],
  business: ["İşletme vergileri", "Business tax"],
  tourism: ["Turizm", "Tourism"],
  production: ["Üretim", "Production"],
  agriculture: ["Tarım", "Agriculture"],
  support: ["İlçe desteği", "District support"],
  donations: ["Dayanışma bağışları", "Community donations"],
};
const COSTS = {
  vehicles: ["Araç giderleri", "Vehicle running costs"],
  staff: ["Personel", "Staff"],
  maintenance: ["Bina bakımı", "Building maintenance"],
  infrastructure: ["Yol / altyapı", "Roads / infrastructure"],
  energy: ["Enerji", "Energy"],
  interest: ["Borç faizi", "Debt interest"],
  health: ["Sağlık", "Healthcare"],
  education: ["Eğitim", "Education"],
  commitments: ["Yatırımcı yükümlülükleri", "Investor commitments"],
  backlog: ["Bakım borcu", "Maintenance backlog"],
};
function moneyRows(rows, labels, most, tone) {
  return Object.entries(rows)
    .filter(([, v]) => Math.round(v))
    .sort((a, b) => b[1] - a[1])
    .map(
      ([k, v]) =>
        `<div class="money-row is-${tone}"><span>${h(tr(labels[k]))}</span><strong>${lira(v)} TL</strong><i style="width:${((v / most) * 100).toFixed(1)}%"></i></div>`,
    )
    .join("");
}
export function budget(s, deals = true) {
  const e = economy(s),
    left = e.totalIncome - e.totalCosts,
    most = Math.max(1, ...Object.values(e.income), ...Object.values(e.costs));
  return `<h2>${t("Gelecek ayın hesabı", "Next month's accounts")}</h2><p class="balance ${left < 0 ? "is-bad" : "is-good"}"><strong>${signedLira(left)} TL</strong> ${left < 0 ? T("Böyle giderse kasa eksiye düşer; açık borca eklenir.", "At this rate the purse runs dry; the gap becomes debt.", "W tym tempie kasa się opróżni; brak przejdzie w dług.") : T("Ay sonunda kasada kalacak.", "Stays in the purse at month end.", "Zostanie w kasie na koniec miesiąca.")}</p><div class="town-grid"><article><h3>${t("Gelir", "Income")} <b>${lira(e.totalIncome)} TL</b></h3>${moneyRows(e.income, INCOME, most, "good")}</article><article><h3>${t("Gider", "Costs")} <b>${lira(e.totalCosts)} TL</b></h3>${moneyRows(e.costs, COSTS, most, "bad")}</article></div><p class="hint">${t("Tahmin mevcut hizmetlerden hesaplanır. Açık bina bakım gideri sürer. Altı aylık yatırım vergi indirimi işletme gelirini azaltır. Borç faizi aylık %3; nakit açığı borca eklenir.", "Forecasts use current services. Open buildings retain maintenance costs. Six months of investor tax relief reduce business income. Debt interest is 3% monthly; a cash shortfall becomes debt.")}</p>${deals ? civic(s, ["loan", "repay"]) : ""}`;
}

/* ---- twenty-four months in one row ---- */
/** Lengths of the columns: the village of a month against the village you took over. */
const heightOf = (people, start) => Math.max(8, Math.min(100, 62 + ((people - start) / start) * 150));
/**
 * The whole campaign as a row of columns, one a month: closed months as high as the village was
 * full, this month alight, the rest still to come. A click looks back at that month.
 */
export function monthStrip(s, at = null) {
  const pages = s.album || [],
    start = pages.length ? readPage(pages[0].r).population : s.initialPopulation || 900,
    now = s.ended ? 25 : s.month;
  const columns = Array.from({ length: 24 }, (_, i) => {
    const month = i + 1,
      index = pages.findIndex((p) => p.m === month),
      page = pages[index],
      people = page ? readPage(page.r).population : 0,
      before = index > 0 ? readPage(pages[index - 1].r).population : start,
      state = page ? "is-past" : month === now ? "is-now" : "",
      told = page ? `${T(`${month}. ay`, `Month ${month}`, `Miesiąc ${month}`)}, ${monthName(month)}: ${T(`${count(people)} kişi`, `${count(people)} people`, `ludność ${count(people)}`)}. ${pageNews(page.h, people - before)}.` : "",
      tall = page ? heightOf(people, start) : month === now ? heightOf(population(s), start) : 0,
      tone = page ? (people < before ? " is-less" : people > before ? " is-more" : "") : "";
    return `<li class="${state}${tone}${at !== null && index === at ? " is-seen" : ""}${month === 13 ? " is-year" : ""}">${page ? `<button type="button" tabindex="-1" data-look="${index}" title="${h(told)}" aria-label="${h(told)}"><i style="height:${tall.toFixed(0)}%"></i></button>` : `<span><i${tall ? ` style="height:${tall.toFixed(0)}%"` : ""}></i></span>`}<small>${h(monthName(month).slice(0, 1).toLocaleUpperCase({ tr: "tr", en: "en", pl: "pl" }[reader()]))}</small></li>`;
  }).join("");
  return `<ol class="strip-row" aria-label="${h(T("Görevinin ayları", "The months of your term", "Miesiące twojej kadencji"))}">${columns}</ol>`;
}
/** The end of the story, large over the village. */
export function endingTitle(s) {
  const id = s.ending.id;
  return `<p>${h(s.name)}</p><strong>${h(tr(ENDINGS[id]))}</strong>`;
}

/* ---- the album ---- */
/** Population of every month on record, drawn as one line. */
export function peopleChart(s, at = null) {
  const pages = s.album || [],
    counts = pages.map((p) => readPage(p.r).population),
    most = Math.max(1000, ...counts) * 1.04,
    least = Math.min(500, ...counts) * 0.94,
    X = (m) => (m / 24) * 100,
    Y = (n) => 46 - ((n - least) / (most - least)) * 42,
    dots = pages.map((p, i) => [X(p.m), Y(counts[i])]);
  if (!dots.length) return "";
  const line = dots.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(""),
    end = dots[dots.length - 1],
    mark = at === null ? end : dots[at] || end;
  return `<svg class="people-chart" viewBox="0 0 100 50" preserveAspectRatio="none" role="img" aria-label="${h(T(`Nüfus: ${number(counts[0])} kişiden ${number(counts[counts.length - 1])} kişiye`, `Population: from ${number(counts[0])} to ${number(counts[counts.length - 1])}`, `Ludność: z ${number(counts[0])} na ${number(counts[counts.length - 1])}`))}"><path class="start" d="M0 ${Y(900).toFixed(2)}H100"/><path class="area" d="${line}L${end[0].toFixed(2)} 50L${dots[0][0].toFixed(2)} 50Z"/><path class="line" d="${line}"/><path class="mark" d="M${mark[0].toFixed(2)} 2V50"/></svg>`;
}
function album(s) {
  const n = (s.album || []).length;
  return `<h2>${T("Köyün albümü", "The village album", "Album wsi")}</h2><p>${n > 1 ? T("Çubuğu sürükle, köy o aya dönsün.", "Drag the slider and the village goes back to that month.", "Przesuń suwak, a wieś wróci do tamtego miesiąca.") : T("Her ay kapandığında köyün bir resmi buraya eklenir.", "Every closed month adds a picture of the village here.", "Każdy zamknięty miesiąc dodaje tu obraz wsi.")}</p><div class="album" id="album">${peopleChart(s)}<input type="range" id="album-month" min="0" max="${Math.max(1, n - 1)}" value="${n - 1}" step="1" ${n > 1 ? "" : "disabled"} aria-label="${h(T("Hangi ay", "Which month", "Który miesiąc"))}"><p id="album-note" class="album-note" role="status"></p><div class="album-tools"><button type="button" id="album-play" ${n > 1 ? "" : "disabled"}>${T("Baştan izle", "Watch from the start", "Obejrzyj od początku")}</button>${filmButton(s)}</div></div><h3>${T("Olup bitenler", "What happened", "Co się wydarzyło")}</h3>${ledger(s)}`;
}
export function filmButton(s, main = false) {
  const pages = s.album || [],
    n = pages.length > 1 ? pages[pages.length - 1].m - pages[0].m : 0,
    // Before the first month is closed the button says what will come of it.
    label = `${filmTitle(n || 24)}: ${T("GIF yap", "make a GIF", "zrób GIF")}`;
  return `<button type="button" id="film-open" class="${main ? "primary" : ""}" ${n > 0 ? "" : "disabled"}>${h(label)}</button>`;
}

/* ---- the month report and the end ---- */
const EPILOGUE = {
  reborn: ["Akşamları ışık sayan çocuklar var yine. Otogarda inenler, binenlerden çok.", "Children count the lit windows again. At the bus station more people get off than on.", "Dzieci znowu liczą światła w oknach. Na dworcu więcej osób wysiada, niż wsiada."],
  soulless: ["Kasa dolu, meydan boş. Kimse kapı komşusunun adını sormuyor.", "The purse is full, the square is empty. Nobody asks the neighbour's name.", "Kasa pełna, plac pusty. Nikt nie pyta sąsiada o imię."],
  quiet: ["Kahvede üç masa kaldı. Soba yanıyor, konuşulacak gelecek kalmadı.", "Three tables are left at the coffeehouse. The stove burns; there is no future left to discuss.", "W kawiarni zostały trzy stoliki. Piec grzeje, o przyszłości nie ma już z kim rozmawiać."],
  ghost: ["Tabela yerinde duruyor. Altından geçen otobüs artık durmuyor.", "The sign still stands. The bus that passes it no longer stops.", "Tablica wciąż stoi. Autobus, który ją mija, już się nie zatrzymuje."],
  sold: ["Tabelayı şirket yeniledi. Köyün adı altta, küçük harflerle.", "The company put up a new sign. The village's name is at the bottom, in small letters.", "Firma postawiła nową tablicę. Nazwa wsi jest na dole, małymi literami."],
  resistant: ["Duvarlar yamalı, insanlar yorgun. Yine de sabahları bacalar tütüyor.", "The walls are patched, the people tired. Still, the chimneys smoke every morning.", "Ściany połatane, ludzie zmęczeni. A jednak co rano z kominów idzie dym."],
  divided: ["Dere aynı dere. İki yakası artık birbirine selam vermiyor.", "The stream is the same stream. Its two banks no longer greet each other.", "Strumień ten sam. Dwa brzegi już się sobie nie kłaniają."],
};
function finale(s) {
  const id = s.ending.id,
    i = indicators(s),
    m = s.metrics,
    stage = TOWN_STAGES.find((x) => x.id === s.progression.stage),
    gone = NPCS.filter((d) => !npcOf(s, d.id).present),
    deals = INVESTORS.filter((d) => s.investors.find((o) => o.id === d.id).status === "accepted"),
    first = (s.album || [])[0],
    start = first && first.m === 0 ? readPage(first.r).population : s.initialPopulation || 900;
  return `<article class="final-file" data-ending="${id}"><h2>${h(tr(ENDINGS[id]))}</h2><p class="epilogue">${h(say(EPILOGUE[id]))}</p><p class="hint">${t("Köy ayakta kaldı mı, yoksa sadece adı mı kaldı?", "Did the village stand, or only its name?")}</p>${peopleChart(s)}<div class="album-tools">${filmButton(s, true)}<button type="button" data-screen="history">${T("Albüme bak", "Open the album", "Otwórz album")}</button></div>${facts([
    [t("Nüfus", "Population"), `${number(start)} → ${number(population(s))}`, "", population(s) >= start ? "good" : "bad"],
    [t("Genç/eğitimli", "Young/educated"), number(youngPopulation(s))],
    [t("Hizmet", "Services"), `${number(i.services)}/100`],
    [t("Halk güveni", "Public trust"), `${number(m.trust)}/100`],
    [t("Yerel kimlik", "Local identity"), `${number(m.localIdentity)}/100`],
    [t("Eşitsizlik", "Inequality"), `${number(m.inequality)}/100`],
    [t("Şirket kontrolü", "Company control"), T(`%${number(m.company)}`, `${number(m.company)}%`, `${number(m.company)}%`)],
    [t("Bütçe", "Budget"), `${lira(s.budget)} TL`],
    [t("Borç", "Debt"), `${lira(s.debt)} TL`],
  ])}<p>${h(tr(IDENTITIES[s.identity]))}. ${h(tr(stage.label))}.</p><p>${deals.length ? `${T("İmzalanan yatırımlar", "Signed investments", "Podpisane inwestycje")}: ${deals.map((d) => h(tr(d.name))).join(", ")}.` : T("Hiçbir yatırımcıya imza atmadın.", "You signed with no investor.", "Nie podpisano umowy z żadnym inwestorem.")}</p>${gone.length ? `<p>${T("Köyden ayrılanlar", "People who left", "Kto wyjechał")}: ${gone.map((d) => h(tr(d.name))).join(", ")}.</p>` : `<p>${T("Tanıdığın on iki kişinin hepsi hâlâ burada.", "All twelve people you know are still here.", "Wszystkie dwanaście znajomych osób wciąż tu jest.")}</p>`}</article>`;
}
function report(s) {
  const r = s.report;
  if (!r)
    return `<h2>${T("Ay raporu", "Month report", "Raport miesięczny")}</h2><p>${t("İlk ayı kapattığında gelir, gider, göç ve karar sonuçları burada görünecek.", "Close the first month to see income, costs, migration and consequences here.")}</p>`;
  const change = r.after.population - r.before.population,
    page = (s.album || []).find((p) => p.m === r.month),
    most = Math.max(1, ...r.cohorts.map((c) => Math.abs(c.delta)));
  const move = (a, b) => (Math.round(a) === Math.round(b) ? number(b) : `${number(a)} → ${number(b)}`),
    money = (row) => `${say(row)} (TL)`,
    tone = (a, b, more = "good", less = "bad") => (Math.round(a) === Math.round(b) ? "" : b > a ? more : less);
  return `${s.ended ? finale(s) : ""}<h2>${h(T(`${r.month}. ay kapandı`, `Month ${r.month} is closed`, `Miesiąc ${r.month} zamknięty`))} <small>${h(monthName(r.month))}</small></h2><p class="month-news">${h(pageNews(page?.h, change))}</p>${facts([
    [t("Nüfus", "Population"), move(r.before.population, r.after.population), signed(change), tone(0, change)],
    [t("Halk güveni", "Public trust"), move(r.before.trust, r.after.trust), "", tone(r.before.trust, r.after.trust)],
    [money(["Bütçe", "Budget", "Budżet"]), move(r.before.budget * LIRA, r.after.budget * LIRA), "", tone(r.before.budget, r.after.budget)],
    [money(["Borç", "Debt", "Dług"]), move(r.before.debt * LIRA, r.after.debt * LIRA), "", tone(r.before.debt, r.after.debt, "bad", "good")],
    [money(["Gelir", "Income", "Dochody"]), lira(r.finance.totalIncome)],
    [money(["Gider", "Costs", "Koszty"]), lira(r.finance.totalCosts)],
  ])}<h3>${t("Kim kaldı?", "Who stayed?")}</h3><ul class="moves">${r.cohorts
    .map(
      (c) =>
        `<li class="${c.delta < 0 ? "is-bad" : c.delta > 0 ? "is-good" : ""}"><span>${h(tr(COHORTS.find((x) => x.id === c.id).name))}</span><i style="width:${((Math.abs(c.delta) / most) * 100).toFixed(0)}%"></i><b>${signed(c.delta)}</b></li>`,
    )
    .join("")}</ul><p class="hint"><span>${h(tr(IDENTITIES[r.after.identity]))}.</span> ${t("Bütçe farkı ay sonu nakdidir; önceki karar harcamaları karar tarihinde deftere işlenir. Gecikmiş ödemeler ayrıca sonuç akışında görünür.", "The budget change covers month-end cash; decision costs are recorded when made. Delayed payments appear separately in the consequence feed.")}</p>`;
}

/* ---- the panel ---- */
export function townPanel(s) {
  const screen = s.ui.screen,
    i = indicators(s),
    m = s.metrics;
  const stage = TOWN_STAGES.find((x) => x.id === s.progression.stage);
  if (screen === "center")
    return `<section class="town-lead"><h2>${t("Bu ay köyde neyi ayakta tutacağız?", "What will we keep standing in the village this month?")}</h2><p class="town-risk">${h(pressureOf(s, i))}</p></section>${monthPlan(s)}<h3>${t("Doğrudan muhtarlık işleri", "Direct village work")}</h3>${civic(s, ["road", "water", "support", "festival"])}${trajectory(s)}<h3>${T("Köyün nabzı", "The pulse of the village", "Puls wsi")}</h3><div class="metrics">${[
      ["jobs", i.jobs],
      ["services", i.services],
      ["trust", m.trust],
      ["localIdentity", m.localIdentity],
      ["inequality", m.inequality],
      ["reputation", m.reputation],
    ]
      .map(([k, v]) => meter(tr(LABELS[k]), v, k === "inequality"))
      .join("")}</div><details><summary>${t("Göstergeleri nasıl okumalı?", "How should I read the indicators?")}</summary><p>${t("İş, güven, hizmet ve kimlik 0–100 endeksleridir; nüfus kişi, para TL'dir. Eşitsizlik, kira ve kirlilikte düşük iyidir. Fiyat endeksi 100 başlangıç seviyesidir. Yüksek fiyat, işsizlik ve hizmet kaybı farklı haneleri farklı hızda göçe iter. Nüfus grupları birbirinden ayrıdır; aynı kişi iki kez sayılmaz.", "Jobs, trust, services and identity are 0–100 indices; population is people and money is TL. Lower inequality, rent pressure and pollution are better. The starting price index is 100. High prices, unemployment and service loss drive different households away at different rates. Population groups are separate; no person is counted twice.")}</p></details>`;
  if (screen === "place") return placeCard(s);
  if (screen === "agenda") return agenda(s);
  if (screen === "budget") return budget(s);
  if (screen === "services")
    return `<h2>${t("Açık tutmanın bedeli", "The cost of keeping things open")}</h2>${backlogLine(s)}${civic(s, ["road", "water", "energy", "cleanup"])}${patches(s)}<h3>${T("Hizmet binaları", "Service buildings", "Budynki usług")}</h3>${buildingCards(s, ["hall", "pharmacy", "clinic", "school", "bus"])}`;
  if (screen === "business")
    return `<h2>${t("Köyün çalışan kapıları", "The village's working doors")}</h2>${civic(s, ["support", "festival", "housing"])}${buildingCards(s, ["market", "fuel", "hotel", "workshop", "cafe", "factory", "farms", "heritage"])}`;
  if (screen === "population")
    return `<h2>${t("Herkes aynı sebeple gitmiyor", "People leave for different reasons")}</h2>${facts([
      [t("Nüfus", "Population"), number(population(s))],
      [t("Son ay net göç", "Last month's net migration"), signed(s.report?.migration ?? 0), "", (s.report?.migration ?? 0) < 0 ? "bad" : s.report?.migration ? "good" : ""],
      [t("Genç/eğitimli nüfus", "Young/educated population"), number(youngPopulation(s))],
    ])}<p class="hint">${T("Her ev simgesi 12 kişiyi, yani yaklaşık dört haneyi anlatır. Sönük evler, oyun başladığından beri boşalanlardır.", "Each house stands for 12 people, about four households. Dark houses have emptied since you took office.", "Każdy domek to 12 osób, czyli około czterech rodzin. Ciemne domy opustoszały, odkąd objęto urząd.")}</p><div class="town-grid">${COHORTS.map((c) => {
      const p = s.cohorts.find((x) => x.id === c.id),
        lit = homesFor(p.count),
        dark = Math.max(0, homesFor(c.count) - lit);
      return `<article class="household"><h3>${h(tr(c.name))} <b>${p.count}</b> <small class="${p.lastDelta < 0 ? "is-bad" : p.lastDelta > 0 ? "is-good" : ""}">${signed(p.lastDelta)}</small></h3><p class="windows" aria-hidden="true">${HOUSE.repeat(lit)}<span class="is-dark">${HOUSE.repeat(dark)}</span></p><p class="hint"><span>${T("En çok baktıkları", "They care most about", "Najważniejsze")}</span>: <span>${h(
        Object.keys(c.weights)
          .map((k) => tr(LABELS[k]))
          .join(", "),
      )}</span></p></article>`;
    }).join(
      "",
    )}</div><p>${npcOf(s, "elif").present ? T("Öğretmen Elif köyde.", "Teacher Elif is in the village.", "Nauczycielka Elif jest we wsi.") : T("Öğretmen Elif ayrıldı; okulu onarıp açarsan geri döner.", "Teacher Elif has left; repair and reopen the school to bring her back.", "Nauczycielka Elif wyjechała; napraw i otwórz szkołę, a wróci.")}</p>`;
  if (screen === "people") return `<h2>${T("Köyün insanları", "The people of the village", "Ludzie ze wsi")}</h2><div class="town-grid">${NPCS.map((d) => personCard(s, d)).join("")}</div>${neighbours(s).length ? `<h3>${T("Sonradan gelen komşular", "Neighbours who came later", "Sąsiedzi, którzy przyszli później")}</h3><div class="town-grid">${neighbours(s).map((one) => neighbourCard(s, one)).join("")}</div>` : ""}`;
  if (screen === "groups")
    return `<h2>${T("Kim ne istiyor?", "Who wants what?", "Kto czego chce?")}</h2><p class="hint">${t("Her grubun önceliği farklı. Etki ağırlığı genel halk güvenine yansır. İki grubun güveni en az 35 ise üç aylık ortak bakım koalisyonu kurabilirsin. Koalisyon bina yıpranmasını ayda 1 azaltır.", "Each group has different priorities. Influence weights contribute to public trust. Two groups with trust of at least 35 can form a three-month maintenance coalition. A coalition reduces monthly building wear by 1.")}</p><div class="town-grid is-tight">${GROUPS.map((d) => {
      const g = s.groups.find((g) => g.id === d.id);
      return `<article><h3>${h(tr(d.name))}</h3><p class="hint">${h(tr(d.goal))}</p>${meter(t("Güven", "Trust"), g.trust)}<ul class="about">${fact(T("Ağırlığı", "Weight", "Waga"), number(g.influence))}${d.onMigration ? fact(T("Göç için", "On migration", "O migracji"), tr(d.onMigration)) : ""}${d.onStage ? fact(T("Yönetim için", "On the office", "O urzędzie"), tr(d.onStage)) : ""}</ul></article>`;
    }).join("")}</div><h3>${t("Ortak iş teklifleri", "Joint projects")}</h3><div class="town-actions">${[
      ["workers", "green"],
      ["young", "elders"],
      ["trades", "newcomers"],
      ["farmers", "staff"],
    ]
      .map(([a, b]) =>
        button(
          s,
          `coalition:${a}:${b}`,
          `${tr(GROUPS.find((g) => g.id === a).name)} + ${tr(GROUPS.find((g) => g.id === b).name)}`,
        ),
      )
      .join("")}</div>${s.coalitions
      .filter((c) => c.until >= s.month)
      .map(
        (c) =>
          `<p>${h(T(`${tr(GROUPS.find((g) => g.id === c.groups[0]).name)} ve ${tr(GROUPS.find((g) => g.id === c.groups[1]).name)} birlikte bakım yapıyor: ${c.until}. ayın sonuna kadar.`, `${tr(GROUPS.find((g) => g.id === c.groups[0]).name)} and ${tr(GROUPS.find((g) => g.id === c.groups[1]).name)} share the maintenance until the end of month ${c.until}.`, `${tr(GROUPS.find((g) => g.id === c.groups[0]).name)} + ${tr(GROUPS.find((g) => g.id === c.groups[1]).name)}: wspólne utrzymanie do końca miesiąca ${c.until}.`))}</p>`,
      )
      .join("")}`;
  if (screen === "investors")
    return `<h2>${t("Gelen paranın bir sahibi var", "The money has an owner")}</h2><p class="hint">${t("Her yeni imzada hibe ve iş getirisi azalır; hizmet/arazi yükü, güven bedeli ve şirket kontrolü büyür. Bazı yatırımlar birbiriyle çatışır. Pazarlık aynı ay kabul edilemez.", "Each additional signature yields fewer grants and jobs while service/land obligations, trust costs and company control grow. Some investments conflict. You cannot accept in the same month as negotiation.")}</p><div class="town-risk">${meter(t("Şu anki şirket kontrolü", "Current company control"), m.company, true)}<p>${h(T(`Kontrol %${SOLD_AT} ve üstüne çıkarsa sonun “${tr(ENDINGS.sold)}” olur.`, `At ${SOLD_AT}% control or more your ending is “${tr(ENDINGS.sold)}”.`, `Od ${SOLD_AT}% kontroli zakończenie to „${tr(ENDINGS.sold)}”.`))}</p></div>${INVESTORS.map((d) => investorCard(s, d)).join("")}`;
  if (screen === "files") return files(s, stage);
  if (screen === "report") return report(s);
  return album(s);
}
function investorCard(s, d) {
  const o = s.investors.find((o) => o.id === d.id),
    terms = investorTerms(s, d.id),
    { budget: _grant, jobs: _jobs, company: _control, ...rest } = signingEffects(s, d.id),
    place = BUILDINGS.find((b) => b.id === d.building),
    required = TOWN_STAGES.find((stage) => stage.id === terms.requiredStage),
    after = s.metrics.company + terms.control;
  const status =
    o.status === "unseen"
      ? T("Sırası gelmedi", "Not yet", "Jeszcze nie")
      : o.status === "accepted"
        ? t("İmzalandı", "Signed")
        : o.status === "rejected"
          ? t("Reddedildi", "Rejected")
          : o.negotiated
            ? t("Pazarlıklı teklif", "Negotiated offer")
            : t("Görüşmeye açık", "Open for discussion");
  const head = `<div class="card-title"><h3>${h(tr(d.name))}</h3><span class="stamp">${h(status)}</span></div>${d.voice ? `<p class="npc-voice">${h(tr(d.voice))}</p>` : ""}`,
    card = (body) => `<article class="investor-file is-${o.status}">${head}${body}</article>`;
  if (o.status === "unseen")
    return card(`<p class="hint">${h(t("Henüz masada değil; dönem ve en az 25 itibar gerekir.", "Not yet available; requires the period and reputation of at least 25."))} ${h(T(`En erken ${d.month}. ayda gelir.`, `Comes in month ${d.month} at the earliest.`, `Najwcześniej w miesiącu ${d.month}.`))}</p>`);
  if (o.status === "rejected") return card("");
  if (o.status === "accepted")
    return card(`<p class="hint">${h(T(`${o.acceptedMonth}. ayda imzaladın; artık köyün manzarasında.`, `You signed in month ${o.acceptedMonth}; it is part of the view now.`, `Podpisane w miesiącu ${o.acceptedMonth}; to już część krajobrazu.`))}</p><div class="town-actions">${button(s, `investor:${d.id}:accept`, t("Kabul et", "Accept"))}</div>`);
  const softer = o.negotiated;
  return card(`${d.pitch ? `<p>${h(tr(d.pitch))}</p>` : ""}${facts([
    [T("Hibe", "Grant", "Dotacja"), `${lira(terms.grant)} TL`, "", "good"],
    [t("İş imkânı", "Jobs"), signed(terms.jobs), "", "good"],
    [t("Şirket kontrolü", "Company control"), signed(terms.control), T(`imzadan sonra %${number(after)}`, `${number(after)}% after signing`, `po podpisie ${number(after)}%`), "bad"],
    [T("Aylık yük", "Monthly burden", "Miesięczne obciążenie"), `${lira(terms.monthlyCommitment)} TL`, "", "bad"],
  ])}${effects(rest)}<p class="hint">${h(
    T(
      `${tr(place.name)} onarılır ve açılır (durum en az 70). Üç ay sonra çevrede kiralar artar${softer ? "; pazarlık bunu hafifletti" : ""}.`,
      `${tr(place.name)}: repaired and opened (condition at least 70). Rents around it rise three months later${softer ? "; your terms soften this" : ""}.`,
      `${tr(place.name)}: naprawa i otwarcie (stan co najmniej 70). Po trzech miesiącach rosną czynsze w okolicy${softer ? "; warunki to łagodzą" : ""}.`,
    ),
  )}</p>${after >= SOLD_AT ? `<p class="control-warn">${T("Bu imza köyü satılma eşiğinin üstüne taşır.", "This signature takes the village past the point of being sold.", "Ten podpis przekracza próg sprzedaży wsi.")}</p>` : ""}${d.costNote ? `<p class="hint">${h(tr(d.costNote))}</p>` : ""}<p class="hint"><span>${terms.conflict ? t("Mevcut yatırımla çıkar çatışması var.", "Conflicts with an existing investment.") : terms.aligned ? t("Köy kimliğiyle uyumlu.", "Aligned with the village identity.") : t("Köy kimliğiyle tam uyumlu değil.", "Not fully aligned with the village identity.")}</span> <span>${h(T(`Köyün en az şu aşamada olması gerekir: ${tr(required.label)}.`, `The village must have reached: ${tr(required.label)}.`, `Wymagany etap wsi: ${tr(required.label)}.`))}</span></p><div class="town-actions is-three">${button(s, `investor:${d.id}:accept`, t("Kabul et", "Accept"))}${button(s, `investor:${d.id}:negotiate`, t("Pazarlık yap", "Negotiate"))}${button(s, `investor:${d.id}:reject`, t("Reddet", "Reject"))}</div>`);
}
function files(s, stage) {
  const next = TOWN_STAGES[TOWN_STAGES.indexOf(stage) + 1];
  return `<h2>${h(tr(stage.label))}</h2><div class="town-risk">${meter(T("İlerleme puanı", "Progress score", "Punkty postępu"), s.progression.score)}${next ? `<p>${T("Sıradaki katman", "Next layer", "Następny poziom")}: ${h(tr(next.label))}. ${T("Hizmet, güven, itibar ve nüfusla gelir.", "It comes with services, trust, reputation and people.", "Przychodzi z usługami, zaufaniem, reputacją i ludźmi.")}</p>` : ""}</div><div class="town-grid">${stage.institutions.map((id) => `<article><h3>${h(say(INSTITUTION_NAMES[id]))}</h3><p>${h(say(INSTITUTION_WORK[id]))}</p></article>`).join("")}</div><h3>${t("Sistem zincirleri", "System chains")}</h3>${
    Object.values(s.chains || {})
      .map(
        (c) =>
          `<p class="chain"><strong>${h(say(CHAIN_LABELS[c.id] || [c.id]))}</strong> <span class="stamp is-${c.stage}">${h(say(CHAIN_STAGES[c.stage] || [c.stage]))}</span> <small>${h(T(`${c.month}. aydan beri`, `since month ${c.month}`, `od miesiąca ${c.month}`))}</small></p>`,
      )
      .join("") || `<p class="empty">${t("Henüz zincir sinyali yok.", "No chain signal yet.")}</p>`
  }<h3>${t("Bugün kapanmayan işler", "Files that do not close today")}</h3>${s.pending.map((p) => `<article class="pending"><h3>${h(tr(EVENTS.find((e) => e.id === p.source)?.title || INVESTORS.find((i) => i.id === p.source)?.name || ["Takip dosyası", "Follow-up file"]))}</h3><p class="hint">${h(T(`Sonucu ${p.due}. ayda gelir.`, `The result comes in month ${p.due}.`, `Wynik w miesiącu ${p.due}.`))}</p></article>`).join("") || `<p class="empty">${t("Bekleyen dosya yok.", "No pending files.")}</p>`}${s.openCases
    .slice(-8)
    .reverse()
    .map((c) => `<p class="closed-case">${h(tr(c.text))}</p>`)
    .join("")}`;
}
const SPENT = /^(.*) · ([\d.,]+) TL (?:ayrıldı|allocated)\.$/;
const CLOSED = /^(?:Ay kapandı: gelir|Month closed: income) (-?\d+) TL, (?:gider|costs) (-?\d+) TL, (?:nüfus|population) ([+-]?\d+)\.$/;
/** One line of the ledger: what was done, and what it cost at the edge of the page. */
function entry([turkish, english]) {
  const spent = english.match(SPENT);
  if (spent) {
    const cost = Number(spent[2].replace(/\D/g, ""));
    return `<p>${h(tr([turkish.match(SPENT)?.[1] || spent[1], spent[1]]))}</p>${cost ? `<b class="is-spent">${signedLira(-cost)} TL</b>` : ""}`;
  }
  const closed = english.match(CLOSED);
  if (closed) {
    const [income, costs, people] = closed.slice(1).map(Number);
    return `<p>${h(T(`Ay kapandı. Nüfus ${signed(people)}.`, `Month closed. Population ${signed(people)}.`, `Miesiąc zamknięty. Ludność ${signed(people)}.`))}</p><b class="${income < costs ? "is-spent" : "is-earned"}">${signedLira(income - costs)} TL</b>`;
  }
  return `<p>${h(tr([turkish, english]))}</p>`;
}
export function history(s, n = 6) {
  return (
    s.history
      .slice(-n)
      .reverse()
      .map((r) => `<article class="history-row"><small>${h(T(`Ay ${r.month}`, `Month ${r.month}`, `Miesiąc ${r.month}`))}</small>${entry(r.text)}</article>`)
      .join("") ||
    `<p>${t("İlk imzanı bekliyor. Kararlar, göç ve gecikmiş sonuçlar ay bilgisiyle bu deftere yazılır.", "Waiting for your first signature. Decisions, migration and delayed consequences are recorded here with their month.")}</p>`
  );
}
/** The whole ledger, month by month. */
function ledger(s) {
  const months = new Map();
  for (const r of s.history) months.set(r.month, [r, ...(months.get(r.month) || [])]);
  if (!months.size) return history(s);
  return [...months]
    .reverse()
    .map(([month, rows]) => `<section class="ledger"><h4>${h(T(`${month}. ay`, `Month ${month}`, `Miesiąc ${month}`))} <small>${h(monthName(month))}</small></h4>${rows.map((r) => `<div class="ledger-row">${entry(r.text)}</div>`).join("")}</section>`)
    .join("");
}
export function help() {
  return helpPanel(HELP_SECTIONS, [
    t("Nasıl oynanır?", "How to play?"),
    t("Nasıl oynanır?", "How to play?"),
  ]);
}

/* ---- pins on the map ---- */
/** The buildings a part of the game is about; the others step back on the map. */
const LOOKS_AT = {
  services: ["hall", "pharmacy", "clinic", "school", "bus"],
  business: ["market", "fuel", "hotel", "workshop", "cafe", "factory", "farms", "heritage"],
  budget: ["hall"],
  files: ["hall"],
};
export function pinsFor(s) {
  const asked = new Map();
  if (!s.ended)
    for (const e of openRequests(s)) {
      const d = EVENTS.find((d) => d.id === e.id),
        place = placeOf(d);
      if (!asked.has(place)) asked.set(place, { id: e.id, title: tr(d.title), who: askerOf(d) });
    }
  const focus = LOOKS_AT[s.ui.screen];
  return BUILDINGS.map((d) => {
    const b = s.buildings.find((b) => b.id === d.id),
      request = asked.get(d.id),
      name = tr(d.name),
      state = b.open ? band(b.condition) : openWord(b);
    return {
      id: d.id,
      icon: PLACE_ICONS[d.id],
      label: h(name),
      tone: b.open ? toneOf(b.condition) : "closed",
      request: request?.id || null,
      balloon: request ? `${portrait(s, request.who)}<span>${h(request.title)}</span>` : "",
      title: `${name}. ${state}, ${b.condition}/100.${request ? ` ${request.title}.` : ""}`,
      selected: s.ui.screen === "place" && s.ui.place === d.id,
      dim: Boolean(focus && !focus.includes(d.id)),
    };
  });
}
export { HOME_OF };
