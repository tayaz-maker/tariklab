// The telephone as the player holds it: a home screen, messages, numbers, a call, the job board, the bank, the garage
// and the neighbourhood's group. What it can do is decided in sim/phone.ts; this lays it out and says which button was
// pressed. Every page is a string of markup built from the world as it stands.
import type { Gig, Meet, Msg, Wheels, World } from "../core/types.ts";
import { yediemin } from "../sim/crime/karakol.ts";
import { burasi, evSemti, ulkesi } from "../sim/yer.ts";
import { semtte } from "../world/areas/index.ts";
import { adaMi } from "../sim/street/akis.ts";
import { cagir, damaWhy, kareliBirak, kareliOf, kareliler, plakasi, saati, soforOf, taksiSemtleri, ucret, vazgec, yerler } from "../sim/street/dama.ts";
import { DAMA, KARELI } from "../world/street/dama.ts";
import { clockText, dateText, dayOf, minuteOf, todOf } from "../core/time.ts";
import { tl, typed } from "../core/money.ts";
import { atTime } from "../core/suffix.ts";
import { SERVICES, areaName, isHere } from "../world/district.ts";
import { PEOPLE, isi } from "../world/people.ts";
import { instalmentOf, loanLeft } from "../sim/money/finance.ts";
import { OFFICES, PLAN, answer, callChoose, canDo, gigStop, hangUp, open, planOn, presence, quitGig, renewPlan, rentByPhone, repay, ring, sender, starsOf, takeGig, unread } from "../sim/phone.ts";
import { groupChat } from "../sim/people/group.ts";
import { oranin } from "../sim/people/yerel.ts";
import { bondWord } from "../sim/people/memory.ts";
import { pedalAl } from "../sim/street/bisiklet.ts";
import { VEHICLES, advertise, callTow, enrol, insure, KINDS, LICENCE, nameOf, parkedAway, pumpHere, WINCH, worthOf } from "../sim/street/wheels.ts";
import { cezaOde, cezaSatir } from "../sim/street/trafik.ts";
import { symptom, upkeep } from "../sim/street/bakim.ts";
import { neighbours, passengerAct, seat } from "../sim/street/yolcu.ts";
import { faceLook, portrait } from "../render/folk.ts";
import { Pix, hex, blend, type Ink } from "../render/pix.ts";
import { varsovaDuvar } from "../render/varsova/duvar.ts";
import { isWinter } from "../core/season.ts";
import { icon, iconUrl } from "./icons.ts";
import { clash } from "../sim/time/agenda.ts";
import { jobPage, jobPress, postsPage, workTabs } from "./work/work.ts";
import { schoolPage, schoolPress } from "./work/school.ts";
import { shopPage, shopPress } from "./work/shop.ts";
import { estatePage, estatePress, homeCalls, homeWorks } from "./money/estate.ts";
import { freePage, freePress } from "./work/orders.ts";
import { familyPage, familyPress } from "./family/family.ts";
import { shopCall } from "../sim/work/shop.ts";
import { callNow } from "../sim/family/wedding.ts";
import { choices } from "../sim/work/service.ts";
import { agendaList, agendaPress, zaman } from "./time/time.ts";
import { carPic, thingPic } from "./money/wares.ts";
import { crewBadge, crewPage, crewPress, handPage, turfPage } from "./crime/crew.ts";
import { adPage, eldenPage, eldenPress, goodPage } from "./money/elden.ts";
import { eldenBadge } from "../sim/money/trade.ts";
import { BETTER, FURN, SECOND_HAND, atHome, nameOfThing, order, sellThing, sumOf, tasteWord } from "../sim/family/house.ts";
import { desk } from "./family/heir.ts";
import { bankBadge, bankLeaf, bankLeaves, bankPress, monthPage } from "./money/bank.ts";
import { balkonPage, famePress, kibritPage } from "./street/fame.ts";
import { paketPage } from "./street/quarter.ts";
import { yolla } from "../sim/play/kart.ts";
import { allHere } from "../core/late.ts";
import { basvur, belgeler, hizmetAdi } from "../sim/money/evatandas.ts";
import { dilAdi, lehceVar } from "../sim/street/lehce.ts";
import { vatandasPage } from "./money/evatandas.ts";
import { esc } from "./esc.ts";

/** Where the telephone was left: which page, about whom, and what it last said. */
export const tel = { app: "home", arg: "", said: "", /** What a press brought about is at the top of the page. */ top: false };

const faces = new Map<string, string>();
const faceOf = (w: World, id: string): string => {
  const look = w.npcs.find((n) => n.id === id)?.look ?? PEOPLE.find((p) => p.id === id)?.look;
  if (!look) return iconUrl(OFFICES[id]?.pic ?? "kisi");
  // by the face and not by the name: somebody else may be behind that bell by now
  const key = `${id}|${Object.values(look).join()}`;
  let u = faces.get(key);
  if (!u) faces.set(key, (u = portrait(faceLook(id, look)).canvas().toDataURL()));
  return u;
};
/** A neighbour's portrait, or an office's sign. */
export const face = (w: World, id: string): string => `<img class="${OFFICES[id] ? "face office" : "face"}" alt="" src="${faceOf(w, id)}" />`;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** The picture behind the home screen: the ferry crossing, by day, at sunset and under the moon. */
const walls = new Map<string, string>();
function wall(tod: number, varsova = false, kar = false): string {
  const part = tod < 300 || tod >= 1230 ? "gece" : tod < 480 || tod >= 1080 ? "aksam" : "gun", ad = varsova ? `pl:${part}:${kar}` : part;
  let u = walls.get(ad);
  if (u) return u;
  if (varsova) {
    const g = new Pix(60, 104);
    varsovaDuvar(g, part, kar);
    walls.set(ad, (u = g.canvas().toDataURL()));
    return u;
  }
  const W = 60,
    H = 104,
    g = new Pix(W, H),
    sky: Ink[] = (part === "gece" ? ["#120a2c", "#1b1244", "#2a1a5e", "#40237a"] : part === "aksam" ? ["#3a1f6a", "#8a2f7a", "#e2506a", "#ff9a4a"] : ["#4aa8e8", "#6cc0f0", "#92d4f4", "#c8ecf6"]).map(hex);
  for (let y = 0; y < 56; y++) {
    const v = (y / 56) * 3.99,
      i = Math.floor(v);
    for (let x = 0; x < W; x++) g.p(x, y, v - i > (BAYER[(x % 4) + (y % 4) * 4] + 0.5) / 16 ? sky[Math.min(3, i + 1)] : sky[i]);
  }
  if (part === "gece") {
    g.e(44, 24, 7, 7, hex("#fff2d0")).e(47, 22, 6, 6, sky[1]);
    for (let i = 0; i < 26; i++) g.p((i * 23) % W, (i * 37) % 44, hex("#cfc4ff"));
  } else g.e(part === "aksam" ? 18 : 44, part === "aksam" ? 42 : 22, 8, 8, hex(part === "aksam" ? "#ffd86a" : "#fff2a0"));
  // the far shore: roofs, a dome, two minarets
  const shore = hex(part === "gece" ? "#2a1a4e" : part === "aksam" ? "#5a2560" : "#5a7fb0");
  for (let x = 0; x < W; x++) g.r(x, 53 - ((x * 7) % 5) - (x % 11 < 5 ? 3 : 0), 1, 9, shore);
  g.e(30, 51, 7, 6, shore).r(20, 38, 2, 16, shore).r(39, 38, 2, 16, shore).p(20, 37, shore).p(39, 37, shore);
  const sea = (part === "gece" ? ["#1a1650", "#241c66"] : part === "aksam" ? ["#5a2a7a", "#8a3a80"] : ["#2f7fd0", "#4a98e0"]).map(hex);
  for (let y = 56; y < H; y++) for (let x = 0; x < W; x++) g.p(x, y, (x + ((y * 13) % 17)) % 11 < 4 && y % 3 === 0 ? sea[1] : sea[0]);
  for (let y = 57; y < H; y += 2) g.r((part === "aksam" ? 18 : 44) - 3 + ((y * 5) % 7) - 3, y, 5, 1, blend(sea[1], hex("#fff2c0"), 0.6));
  // the ferry
  g.r(10, 68, 34, 6, hex("#f4efe6")).r(13, 74, 29, 3, hex("#3a2a48")).r(14, 63, 25, 5, hex("#f4efe6")).r(26, 57, 5, 6, hex("#e0443a")).r(26, 57, 5, 2, hex("#241c30"));
  for (let x = 15; x < 38; x += 3) g.r(x, 65, 2, 2, hex(part === "gun" ? "#4a6a90" : "#ffd86a")).r(x, 70, 2, 2, hex(part === "gun" ? "#4a6a90" : "#ffd86a"));
  g.r(8, 77, 40, 1, hex("#d8f4ff"));
  u = g.canvas().toDataURL();
  walls.set(part, u);
  return u;
}

const when = (w: World, m: number): string => (dayOf(m) === dayOf(minuteOf(w)) ? clockText(m) : dayOf(m) === dayOf(minuteOf(w)) - 1 ? "dün" : dateText(m, false));
const stamp = (w: World, m: number): string => (dayOf(m) === dayOf(minuteOf(w)) ? clockText(m) : `${when(w, m)} ${clockText(m)}`);
const head = (title: string, sub = "", back = "home"): string => `<header class="ph-head"><button data-ph="app:${back}" aria-label="Geri">${icon("geri", 1.5)}</button><div><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div></header>`;
const act = (id: string, label: string, off = "", cls = ""): string => `<button class="ph-act ${cls}" data-ph="${esc(id)}" ${off ? `disabled` : ""}>${esc(label)}${off ? `<small>${esc(off)}</small>` : ""}</button>`;
const rows = (list: [string, string][]): string => `<div class="ph-rows">${list.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>`;
const starText = (v: number): string => "★★★★★".slice(0, Math.round(v)) + "☆☆☆☆☆".slice(0, 5 - Math.round(v));

/** Where an appointment stands: at the tea house or at home, still to come or already there. */
const meetWord = (w: World, t: Meet): string => (t.st === "bekliyor" ? (t.home ? "evinde bekliyor" : oranin(w, "çay ocağında bekliyor")) : t.st === "yolda" ? "yolda" : t.home ? "sana geliyor" : oranin(w, "çay ocağı"));

const APPS: [string, string, string][] = [["mesaj", "Mesajlar", "mesaj"], ["rehber", "Rehber", "ara"], ["is", "İş Kapısı", "is"], ["banka", "Bankam", "atm"], ["harita", "Harita", "harita"], ["arac", "Araç", "arac"], ["esya", "Ev", "koltuk"], ["grup", "Mahalle", "konus"], ["balkon", "Balkon", "ip"], ["kibrit", "Kibrit", "kibrit"], ["tayfa", "Tayfa", "tayfa"], ["aile", "Aile", "aile"], ["elden", "Elden", "elden"], ["okul", "Okul", "defter"], ["dukkan", "Dükkân", "dukkan"], ["mulk", "Mülk", "anahtar"], ["ajanda", "Ajanda", "takvim"], ["program", "Akşam", "bilet"], ["radyo", "Radyo", "radyo"], ["zaman", "Zaman", "saat"], ["vatandas", "e-Vatandaş", "muhur"]];
/** The apps on it. The street's own group is only on the phone of somebody who has met anybody of it. */
const uygulamalar = (w: World): string[][] => [
  ...APPS.filter(([id]) => id !== "grup" || w.player.ucus?.yurt !== "pl" || w.npcs.some((n) => !n.area && w.player.met[n.id])).map((q) => (q[0] === "vatandas" ? [q[0], hizmetAdi(w).replace("e-O", "O"), q[2]] : q)),
  ...(allHere() && lehceVar(w) ? [["lehce", dilAdi(w), "konus"]] : []),
];
function home(w: World): string {
  const ph = w.player.phone,
    m = minuteOf(w),
    badge: Record<string, number> = { mesaj: unread(w), aile: (w.player.family?.debt && m > w.player.family.due ? 1 : 0) + (callNow(w) ? 1 : 0), tayfa: crewBadge(w), elden: eldenBadge(w), okul: choices(w).length ? 1 : 0, dukkan: shopCall(w) ? 1 : 0, vatandas: belgeler(w).filter((q) => q.kotu && q.id !== "sicil").length, banka: bankBadge(w), mulk: w.player.props.reduce((v, q) => v + (q.offers?.length ?? 0) + (q.faults ?? []).filter((x) => !x.by).length, 0), is: ph.gig ? 0 : ph.offers.filter((g) => !canDo(w, g)).length },
    next = [...ph.meets].sort((a, b) => a.m - b.m)[0],
    stop = gigStop(w);
  return `<div class="ph-home" style="background-image:url(${wall(todOf(m), allHere() && ulkesi(evSemti(w)) === "pl", isWinter(m))})">
    <div class="ph-clock"><b>${clockText(m)}</b><span>${dateText(m, false)}</span></div>
    ${ph.gig && stop ? `<button class="ph-note" data-ph="app:is">${icon("is", 1.5)}<span><small>${ph.gig.kind === "vardiya" ? `Vardiya ${clockText(ph.gig.start!)}` : `${Math.max(0, ph.gig.due - m)} dk kaldı · ${tl(ph.gig.pay)}`}</small>${esc(stop.label)}: ${esc(stop.name)}</span></button>` : next ? `<button class="ph-note" data-ph="kisi:${next.who}">${icon("cay", 1.5)}<span><small>${clockText(next.m)}</small>${esc(sender(w, next.who))} · ${meetWord(w, next)}</span></button>` : ""}
    <div class="ph-apps">${uygulamalar(w).map(([id, label, pic]) => `<button data-ph="app:${id}"><i>${icon(pic)}</i>${badge[id] ? `<em>${badge[id]}</em>` : ""}<span>${label}</span></button>`).join("")}</div></div>`;
}

/** One line for each correspondent, the latest first. */
function messages(w: World): string {
  const last = new Map<string, Msg>(),
    fresh = new Map<string, number>();
  for (const q of w.player.phone.msgs) {
    last.set(q.from, q);
    if (!q.read) fresh.set(q.from, (fresh.get(q.from) ?? 0) + 1);
  }
  const list = [...last.values()].sort((a, b) => b.id - a.id);
  return `${head("Mesajlar")}<div class="ph-body">${list.length ? list.map((q) => `<button class="ph-line ${fresh.get(q.from) ? "new" : ""}" data-ph="konu:${q.from}">${face(w, q.from)}<span><b>${esc(sender(w, q.from))}</b><small>${esc(q.mine ? `Sen: ${q.mine}` : q.text)}</small></span><em>${when(w, q.m)}${fresh.get(q.from) ? `<i>${fresh.get(q.from)}</i>` : ""}</em></button>`).join("") : `<p class="ph-none">Henüz mesaj yok. Birinin numarasını al; mahalle gerisini halleder.</p>`}</div>`;
}
function thread(w: World, id: string): string {
  const list = w.player.phone.msgs.filter((q) => q.from === id),
    ask = [...list].reverse().find((q) => open(w, q)),
    busy = ask?.kind === "davet" ? clash(w, ask.n!, id) : "";
  for (const q of list) q.read = true;
  return `${head(sender(w, id), OFFICES[id] ? "" : presence(w, id), "mesaj")}<div class="ph-body talk-thread" data-end>${list.map((q) => `<div class="ph-bub them"><p>${esc(q.text)}</p><small>${stamp(w, q.m)}</small></div>${q.mine ? `<div class="ph-bub me"><p>${esc(q.mine)}</p></div>` : ""}`).join("")}</div>
    ${busy ? `<p class="ph-busy">${esc(busy)}</p>` : ""}<footer class="ph-foot">${ask ? ask.opts!.map((o) => act(`cevap:${ask.id}:${o.id}`, o.label.replace(/\s{2}🎲.*/, ""), "", "reply")).join("") : OFFICES[id] ? "" : act(`ara:${id}`, "Ara", "", "call")}</footer>`;
}

const cap = (t: string): string => t.charAt(0).toLocaleUpperCase("tr") + t.slice(1);
/** Hearts as letters: without the last sign an iPhone would put its own picture there. */
const hearts = (r: number): string => (r >= 15 ? "♥\uFE0E".repeat(r >= 60 ? 3 : r >= 35 ? 2 : 1) : r <= -8 ? "✕" : "");
function contacts(w: World): string {
  const ids = [...w.player.phone.who].sort((a, b) => (w.npcs.find((n) => n.id === b)?.rel.player ?? 0) - (w.npcs.find((n) => n.id === a)?.rel.player ?? 0));
  return `${head("Rehber", `${ids.length} kişi`)}<div class="ph-body">${ids.map((id) => {
    const n = w.npcs.find((q) => q.id === id);
    return `<button class="ph-line" data-ph="kisi:${id}">${face(w, id)}<span><b>${esc(sender(w, id))}</b><small>${esc(n ? isi(n) : "mahalleli")} · ${esc(presence(w, id))}</small></span><em class="love">${hearts(n?.rel.player ?? 0)}</em></button>`;
  }).join("")}<p class="ph-none">Selamlaştığın biriyle konuşurken “Numaranı alayım mı?” de; buraya düşer.</p></div>`;
}
function card(w: World, id: string): string {
  const n = w.npcs.find((q) => q.id === id),
    m = minuteOf(w),
    ph = w.player.phone,
    meet = ph.meets.find((t) => t.who === id),
    iou = ph.ious.filter((x) => x.who === id),
    seen = (ph.seen[id] ?? 0) > m && n && !n.hidden;
  return `${head(sender(w, id), "", "rehber")}<div class="ph-body ph-card">${face(w, id)}<h3>${esc(sender(w, id))}</h3><p>${esc(n ? isi(n) : "mahalleli")} · ${esc(presence(w, id))}</p>
    ${rows([["Aranız", `${hearts(n?.rel.player ?? 0)} ${bondWord(n?.rel.player ?? 0, n)}`.trim()], ...(meet ? ([["Buluşma", `${clockText(meet.m)} · ${meetWord(w, meet)}`]] as [string, string][]) : []), ...iou.map((x): [string, string] => [x.v > 0 ? "Sana borcu" : "Ona borcun", `${tl(Math.abs(x.v))} · ${dateText(x.due, false)}`]), ...(seen ? ([["Konumu", areaName(n!.x, n!.y)]] as [string, string][]) : [])])}</div>
    <footer class="ph-foot">${act(`ara:${id}`, "Ara", planOn(w) ? "" : "paket bitti", "call")}${act(`konu:${id}`, "Mesajlar")}${seen ? act(`yol:${n!.x.toFixed(1)}:${n!.y.toFixed(1)}`, "Yanına git") : ""}${n ? act(`hediye:${id}`, "Hediye yolla") : ""}</footer>`;
}
function call(w: World): string {
  const c = w.player.phone.call!;
  return `<div class="ph-call"><canvas id="ph-face" width="36" height="36" aria-hidden="true"></canvas><h3>${esc(sender(w, c.who))}</h3><p class="ph-says" aria-live="polite">${esc(c.text)}</p>
    <div class="ph-choice">${c.opts.map((o) => act(`de:${o.id}`, o.label, "", o.id === "kapat" ? "hang" : "")).join("")}</div></div>`;
}

const NEED: Record<Gig["need"], string> = { "": "yaya olur", teker: "teker ister", araba: "araba ister" };
function jobs(w: World): string {
  const ph = w.player.phone,
    m = minuteOf(w),
    g = ph.gig,
    stop = gigStop(w);
  const tab = ["kadro", "isim", "evden"].includes(tel.arg) ? tel.arg : "gunluk",
    top = `${head("İş Kapısı", `Puanın ${starText(starsOf(w))}`)}${workTabs(w, tab)}<div class="ph-body">`;
  if (tab !== "gunluk") return `${top}${tab === "kadro" ? postsPage(w, act) : tab === "evden" ? freePage(w, act, rows) : jobPage(w, act, rows)}</div>`;
  return `${top}
    ${g ? `<div class="ph-job on"><b>${esc(cap(g.what))}</b><small>${tl(g.pay)} · ${g.kind === "vardiya" ? `${atTime(clockText(g.start!))} başlar, ${Math.round(g.mins / 60)} saat` : `${Math.max(0, g.due - m)} dakika kaldı`}</small><ol>${g.stops.map((s, i) => `<li class="${i < g.at ? "done" : i === g.at ? "now" : ""}">${esc(s.name)}</li>`).join("")}</ol><div class="ph-two">${act(`yol:${stop!.x}:${stop!.y}`, "Yola çık", "", "go")}${act("isbirak", "İşi bırak")}</div></div>` : ""}
    ${ph.offers.map((o) => {
      const why = canDo(w, o);
      return `<div class="ph-job"><b>${esc(cap(o.what))}</b><small>${tl(o.pay)} · ${o.kind === "vardiya" ? `${dayOf(o.start!) > dayOf(m) ? "yarın " : ""}${clockText(o.start!)}, ${Math.round(o.mins / 60)} saat` : `${o.mins} dk · ${NEED[o.need]}`} · ilan ${Math.max(1, o.until - m)} dk daha durur</small>${act(`al:${o.id}`, "İşi al", why ?? "", "go")}</div>`;
    }).join("")}
    ${!g && !ph.offers.length ? `<p class="ph-none">${ulkesi(burasi(w)) !== "tr" ? "Buradaki işler <b>Kadrolu</b> sekmesinde; işyerinin tezgâhında da sorulur. Günlük ilanlar yalnız Daramcık’ta düşer." : planOn(w) ? "Şu an ilan yok. Sabah sekizden akşam dokuza kadar düşer." : `Paketin bitti; ilanlar gelmiyor.`}</p>${planOn(w) ? "" : act("app:banka", "Paketi yenile")}` : ""}</div>`;
}
/** Where the machines of this quarter stand; at home as everybody says it. */
const atmler = (w: World): string => (w.place ? [...new Set(SERVICES.filter((s) => s.id === "atm" && isHere(s)).map((s) => s.label.split(" · ").pop()!))].join(", ") || "burada yok" : "rıhtım ve Değirmenaltı");
function bank(w: World): string {
  const p = w.player,
    ph = p.phone,
    m = minuteOf(w),
    due = Math.min(p.rent.owed, p.home.rent || p.rent.owed);
  const leaves = `<div class="ph-tabs">${bankLeaves(w).map(([id, label]) => `<button data-ph="banka:${id}" class="${tel.arg === id ? "on" : ""}">${label}</button>`).join("")}</div>`;
  if (tel.arg) return `${head("Bankam", `Hesapta ${tl(p.fin.bank)}`)}${leaves}<div class="ph-body">${bankLeaf(w, tel.arg, act, rows)}</div>`;
  return `${head("Bankam", sender(w, "banka"))}${leaves}<div class="ph-body"><div class="ph-sum"><small>Hesapta</small><b>${tl(p.fin.bank)}</b><span>Cebinde ${tl(p.money)}</span></div>
    <h4>Ödemeler</h4>
    ${act("kira", p.rent.owed ? `Kirayı gönder · ${tl(due)}` : p.home.rent ? `Kira · ${dateText(p.rent.due, false)}` : "Kira yok", p.rent.owed ? (p.fin.bank < due ? "hesap yetmiyor; ATM'den yatır" : "") : p.home.rent ? (dayOf(p.rent.due) === dayOf(minuteOf(w)) ? `bugün, saat ${clockText(p.rent.due)}` : "günü gelmedi") : "ev senin")}
    ${act("paket", `Telefon paketi · ${tl(PLAN.price)}`, "")}
    <p class="ph-none">${ph.plan > m ? `Paket ${dateText(ph.plan, false)} gününe kadar.` : "Paketin bitti: arayamaz, yazamaz, iş alamazsın."}</p>
    ${p.fin.loan ? rows([["Kredi taksiti", `${tl(p.fin.loan.instalment)} · ${dateText(p.fin.loan.nextDue, false)}`], ["Kalan kredi", tl(loanLeft(p.fin))]]) : ""}
    ${ph.ious.length ? `<h4>Alacak verecek</h4>${ph.ious.map((x) => (x.v > 0 ? rows([[`${sender(w, x.who)} sana borçlu`, `${tl(x.v)} · ${dateText(x.due, false)}`]]) : act(`ode:${x.who}`, `${sender(w, x.who)} · ${tl(-x.v)} öde`, p.money + p.fin.bank < -x.v ? "paran yetmiyor" : ""))).join("")}` : ""}
    ${monthPage(w, rows)}
    <h4>Bilgi</h4>${rows([["ATM", atmler(w)], ["Kredi", p.fin.loan ? "açık" : `${tl(typed(1000))} için ayda ${tl(instalmentOf(typed(1000), 12))} (12 ay)`]])}</div>`;
}
function poundRoute(w: World, c: Wheels): string {
  const id = yediemin(w, c), door = SERVICES.find((s) => s.id === "karakol" && isHere(s));
  return door && id === burasi(w) ? act(`yol:${door.x}:${door.y}`, "Karakola git", "", "go") : act("karakol", "Karakola git", semtte(id), "go");
}
function vehicleRoute(w: World, c: Wheels): string {
  if (c.usta || c.garaj || c.rehin) {
    if (w.place) return act("uzak", "Yanına git", "Daramcık'ta", "go");
    return c.usta ? act("yol:67.5:5.5", "Kaportacıya git", "", "go") : c.garaj ? act("yol:84.5:5.5", "Garaja git", "", "go") : act("yol:17.5:9.5", "Pasaja git", "", "go");
  }
  if (c.towed) return poundRoute(w, c);
  if (!isHere(c) || w.player.on === c.id) return "";
  return act(`yol:${c.x.toFixed(1)}:${c.y.toFixed(1)}`, "Yanına git", "", "go");
}
function motorServices(w: World): string {
  const pump = pumpHere(),
    gas = pump ? act(`yol:${pump.x}:${pump.y}`, w.place ? `Benzinci · ${pump.street}` : "Benzinci") : "";
  if (w.place) return gas || `<p class="ph-none">Bu semtte benzinci yok.</p>`;
  return `<div class="ph-two">${act("yol:34.9:25.4", "Kiralık scooter", "", "go")}${act("yol:117.5:9.6", "Oto galeri", "", "go")}${gas}${act("yol:67.5:5.5", "Kaportacı")}${act("yol:84.5:5.5", "Garajlar")}</div>`;
}
function garage(w: World): string {
  const p = w.player,
    m = minuteOf(w),
    st = p.licence.st;
  return `${head("Araç", ["Ehliyetin yok", `Kurstasın · ${dateText(p.licence.at, false)}`, "Sınav hakkın var", "Ehliyetin var"][st])}<div class="ph-body">
    ${passengerCard(w)}
    ${damaCard(w)}
    ${p.cars.filter((c) => !c.dk).map((c) => `<div class="ph-job">${carPic(c.k, c.col)}<b>${esc(nameOf(c))}</b><small>${c.usta ? `Tulumba Kaporta'da · ${dateText(c.usta.until, false)} ${clockText(c.usta.until)} gibi hazır` : c.garaj ? "garajında" : c.rehin ? "Emanetçi Münir'de" : c.towed ? "yediemin otoparkında" : `${esc(isHere(c) ? areaName(c.x, c.y) : parkedAway(w, c))}${c.k === "bisiklet" ? " · pedal" : ` · depo %${Math.round(c.fuel * 100)}`} · durumu ${Math.round(c.cond)}`}<br>${c.how === "rent" ? `kiralık · ${dateText(c.until!, false)} ${clockText(c.until!)}` : c.how === "stolen" ? "ruhsatı… uzun hikâye" : `${c.k === "bisiklet" ? "yakıtsız" : `sigorta ${c.tax > m ? dateText(c.tax, false) : "yok"}`}${c.lock ? " · kilitli" : ""}${c.sale ? ` · ilanda ${tl(c.sale.ask)}` : ""}`}</small>
      <small>${upkeep(c)}${symptom(c) ? `<br>${symptom(c)}` : ""}</small>
      <div class="ph-two">${vehicleRoute(w, c)}${c.how === "own" && c.k !== "bisiklet" ? act(`sigorta:${c.id}`, `Sigorta · ${tl(KINDS[c.k].tax)}`) : ""}${isHere(c) && !c.towed && c.how !== "stolen" && ((c.k !== "bisiklet" && c.fuel <= 0.02) || c.cond <= 8) ? act(`cekici:${c.id}`, `Çekici · ${tl(WINCH)}`) : ""}</div>
      ${c.how === "own" && !c.towed ? (c.sale ? act(`ilan:${c.id}:0`, "İlanı kaldır") : `<div class="ph-two three">${act(`ilan:${c.id}:0.85`, `Hızlı sat ${tl(Math.round((worthOf(c) * 0.85) / 50) * 50)}`)}${act(`ilan:${c.id}:1`, `Ederi ${tl(worthOf(c))}`)}${act(`ilan:${c.id}:1.2`, `Nazlan ${tl(Math.round((worthOf(c) * 1.2) / 50) * 50)}`)}</div>`) : ""}</div>`).join("")}
    ${((l) => (l.length ? `<h4>Trafik cezaları</h4>${l.map((q) => `<div class="ph-job"><b>${esc(q.t)}</b><small>${esc(q.alt)}</small>${act(`cezaode:${q.id}`, `Öde · ${q.tl}`)}</div>`).join("")}` : ""))(cezaSatir(w))}
    ${p.cars.some((c) => !c.dk) ? "" : `<p class="ph-none">Aracın yok. ${ulkesi(burasi(w)) !== "tr" ? "Burada bisiklet satılır; araba Daramcık’ta, Yokuş Han’ın altındaki galeride." : `${w.place ? "Kiralık scooter ve satılık araba İstanbul'da, Daramcık'ta: rıhtımda ve Yokuş Han'ın altındaki galeride." : "Rıhtımda günlük scooter kiralanır, Yokuş Han'ın altındaki galeride satılık var."}`}</p>`}
    ${motorServices(w)}
    ${p.cars.some((c) => c.k === "bisiklet") ? "" : `<h4>İki teker</h4>${act("pedal", `Bisiklet al · ${tl(VEHICLES.bisiklet.price)}`)}<small>Sokakta teslim. Benzin istemez, biraz yorar.</small>`}
    <h4>Ehliyet</h4>${st === 3 ? `<p class="ph-none">Cebinde. Fotoğrafta gözün kapalı.</p>` : act("kurs", `Sürücü kursuna yazıl · ${tl(LICENCE.course)}`, st ? (st === 1 ? "kurs sürüyor" : "sınavını bekliyor") : "")}</div>`;
}
/** The passenger sits in the same car, with the same directions as the driver. */
function passengerCard(w: World): string {
  if (!seat(w)) return "";
  const t = w.yolcu;
  if (!t) {
    const list = neighbours(w);
    return `<div class="ph-job"><b>Komşunu bırak</b>${list.length ? `<div class="ph-two">${list.map((n) => act("yolcu:davet:" + n.id, n.title)).join("")}</div>` : "<small>Bu semtte şu an bırakabileceğin bir tanıdık yok.</small>"}</div>`;
  }
  const name = w.npcs.find((n) => n.id === t.kim)?.title ?? "Yolcu",
    status = t.teklif ? "Senden rica ediyor" : t.bindi ? "Yan koltukta" : "Kaldırımda buluşacaksınız",
    next = t.teklif ? act("yolcu:kabul", "Olur, geliyorum", "", "go") : act("yolcu:git", t.bindi ? "Durağa götür" : "Yanına git", "", "go");
  return `<div class="ph-job on"><b>${esc(name)} · ${esc(t.ad)}</b><small>${status}${t.bindi ? "" : ` · ${esc(areaName(...t.bin))} · ${Math.max(0, t.son - minuteOf(w))} dk`}</small>
    ${t.laf ? `<small>“${esc(t.laf)}”</small>` : ""}<div class="ph-two">${next}${act("yolcu:birak", t.teklif ? "Bugün olmaz" : t.bindi ? "Burada indir" : "Vazgeç")}</div></div>`;
}
/** "Dama": the yellow car, and the mopeds that are hired out by the minute. */
function damaCard(w: World): string {
  if (adaMi(w.place)) return "";
  const t = w.taksi,
    m = minuteOf(w),
    why = damaWhy(w, m),
    puan = (w.player.dama?.puan ?? 4.8).toFixed(1).replace(".", ","),
    out = kareliOf(w),
    near = out || w.place ? null : kareliler(w).filter((q) => q.var).sort((a, b) => Math.hypot(a.x - w.player.x, a.y - w.player.y) - Math.hypot(b.x - w.player.x, b.y - w.player.y))[0],
    s = t ? soforOf(t) : null;
  return `<div class="ph-job dama"><b>Dama</b><small>${t && s ? `${esc(s.ad)} · ${esc(plakasi(w, t))}<br>${t.st === "yolda" ? `${Math.max(1, t.son - m)} dakikaya ${esc(areaName(t.at[0], t.at[1]))} önünde` : t.st === "bekler" ? `kapıda bekliyor · ${Math.max(0, t.son - m)} dk` : t.st === "tasir" ? "yoldasınız" : "durağa dönüyor"}` : `${esc(ulkesi(burasi(w)) === "pl" ? DAMA.sloganPl : DAMA.slogan)}<br>Senin yıldızın ${puan} · mahalle içi ${tl(ucret(m))}`}</small>
      ${t && (t.st === "yolda" || t.st === "bekler") ? `<div class="ph-two">${act(`yol:${t.c.x.toFixed(1)}:${(t.st === "bekler" ? t.c.y : t.at[1]).toFixed(1)}`, "Yanına git", t.st === "bekler" ? "" : "daha gelmedi", "go")}${act("damadur", "Vazgeç")}</div>` : `<div class="ph-two three">${yerler(w).map((q) => act(`dama:${q.id}`, q.ad, why)).join("")}</div>`}
      ${t ? `<small>${esc(t.ad)} · ${tl(t.ucret)}</small>` : `<small>Semtler arası</small>${taksiSemtleri(w, m).map((q) => act(`dama:${q.id}`, `${q.ad} · ${tl(q.fare)}`, why || q.off, "go")).join("")}`}
      ${w.place && !out ? "" : `<small>${out ? `Kareli moped sende · ${saati(w, out).n} dk · ${tl(saati(w, out).sum)}` : `Kareli moped: ${tl(KARELI.acilis)} açılış, dakikası ${tl(KARELI.dakika)}. En yakını ${near ? esc(areaName(near.x, near.y)) : "bugün yok"}.`}</small>
      <div class="ph-two">${out ? act("karelibirak", "Mopedi burada bırak", w.player.on === out.id ? "önce in" : "", "go") : near ? act(`yol:${near.x.toFixed(1)}:${near.y.toFixed(1)}`, "Mopede git", "", "go") : ""}</div>`}</div>`;
}
/** The furniture shop, and what one has: everything for the flat. */
function things(w: World): string {
  const p = w.player,
    h = p.house,
    pips = (v: number, k: string): string => (v ? `${k} ${"●".repeat(Math.min(5, v))}` : ""),
    mine = tel.arg === "ev",
    row = (k: string, f: { name: string; price: number; rahat: number; zevk: number; not: string }, off: string): string =>
      `<div class="ph-ware">${thingPic(k)}<div><b>${esc(f.name)}</b><small>${esc(f.not)}</small><small class="pips">${esc([pips(f.rahat, "Rahat"), pips(f.zevk, "Zevk")].filter(Boolean).join("  "))}</small></div>${act(`esya:${k}`, tl(f.price), off, "go")}</div>`;
  return `${head(tel.arg === "tadilat" || tel.arg === "cagir" ? "Evin" : "Tepe Mobilya", `Evin ${tasteWord(sumOf(p, "zevk"))} · cebin ve hesabın ${tl(p.money + p.fin.bank)}`)}<div class="ph-tabs">${[["app:esya", "Mağaza", !tel.arg], ["esyam:ev", `Evdekiler${h.box.length ? ` ${h.box.length}` : ""}`, mine], ["esyam:tadilat", "Tadilat", tel.arg === "tadilat"], ["esyam:cagir", "Çağır", tel.arg === "cagir"]].map(([id, label, on]) => `<button data-ph="${id}" class="${on ? "on" : ""}">${label}</button>`).join("")}</div><div class="ph-body">
    ${tel.arg === "tadilat" ? homeWorks(w, act, rows) : tel.arg === "cagir" ? homeCalls(w, act, rows) : mine
      ? `${h.orders.length ? `<p class="ph-none">Yolda: ${esc(h.orders.map((o) => nameOfThing(o.k)).join(", "))}. Yarın 10:30'da kapında.</p>` : ""}${atHome(w) ? act("duzenle", "Evi düzenle", "", "go") : `<p class="ph-none">Yerleştirmek için evde olman gerek.</p>`}
        ${Object.keys(h.up).length ? rows(Object.keys(h.up).map((k) => [nameOfThing(k), "takılı"])) : ""}
        ${[...h.items.map((i) => ({ k: i.k, id: i.id })), ...h.box.map((k) => ({ k, id: -1 }))].map((i) => `<div class="ph-ware">${thingPic(i.k)}<div><b>${esc(FURN[i.k].name)}</b><small>${i.id < 0 ? "kutusunda" : "yerinde"}</small></div>${act(`esyasat:${i.k}:${i.id}`, `Sat ${tl(Math.round(FURN[i.k].price * SECOND_HAND))}`)}</div>`).join("") || `<p class="ph-none">Ev çıplak. Yankı bile sıkılmış.</p>`}`
      : `${Object.entries(FURN).map(([k, f]) => row(k, f, "")).join("")}<h4>Yenisiyle değiştir</h4>${Object.entries(BETTER).map(([k, f]) => row(k, f, h.up[k] ? "var" : h.orders.some((o) => o.k === k) ? "yolda" : "")).join("")}`}</div>`;
}
function group(w: World): string {
  return `${head("Daramcık Sakinleri", `${w.npcs.length} kişi`)}<div class="ph-body talk-thread" data-end><p class="ph-none added">Şükran Hanım seni gruba ekledi.</p>${groupChat(w).map((q) => `<div class="ph-bub them"><b>${esc(q.who)}</b><p>${esc(q.text)}</p><small>${stamp(w, q.m)}</small></div>`).join("")}</div><footer class="ph-foot"><p class="ph-none">Sen yalnız okuyabiliyorsun. Yönetici: Müzeyyen Teyze. Nasıl yönetici olduğunu kimse bilmiyor.</p></footer>`;
}

/** The whole telephone, on whichever page it is open. */
export function phonePage(w: World): string {
  const p = w.player,
    m = minuteOf(w),
    page = p.phone.call ? call(w) : tel.app === "mesaj" ? messages(w) : tel.app === "konu" ? thread(w, tel.arg) : tel.app === "rehber" ? contacts(w) : tel.app === "kisi" ? card(w, tel.arg) : tel.app === "is" ? jobs(w) : tel.app === "hediye" ? paketPage(w, tel.arg, head, act) : tel.app === "vatandas" ? vatandasPage(w, head, act) : tel.app === "balkon" ? balkonPage(w, head, act) : tel.app === "kibrit" ? kibritPage(w, head, act) : tel.app === "okul" ? schoolPage(w, (t, s) => head(t, s), act, rows) : tel.app === "mulk" || tel.app === "mulkum" ? estatePage(w, tel.app === "mulkum" ? tel.arg : "", head, act, rows) : tel.app === "aile" ? familyPage(w, tel.arg, head, act, rows) : tel.app === "dukkan" ? shopPage(w, (t, s) => head(t, s), act, rows) : tel.app === "banka" ? bank(w) : tel.app === "arac" ? garage(w) : tel.app === "esya" ? things(w) : tel.app === "tayfa" ? crewPage(w, head, face) : tel.app === "adam" ? handPage(w, tel.arg, head, face) : tel.app === "bolge" ? turfPage(w, tel.arg, head) : tel.app === "elden" || tel.app === "bende" ? eldenPage(w, tel.app, head) : tel.app === "ilanbak" ? adPage(w, Number(tel.arg), head, face) : tel.app === "mal" ? goodPage(w, Number(tel.arg), head) : tel.app === "grup" ? group(w) : tel.app === "ajanda" ? `${head("Ajanda", "sözlerin ve günlerin")}<div class="ph-body ph-ajanda">${agendaList(w, true)}</div>` : home(w);
  return `<div class="phone" role="group" aria-label="Telefon"><div class="ph-bar"><b>${clockText(m)}</b><span>${planOn(w) ? esc(sender(w, "gsm")) : "servis yok"}</span><i class="sig ${planOn(w) ? "" : "off"}"><u></u><u></u><u></u><u></u></i><i class="bat"><u></u></i></div>
    <div class="ph-screen" data-app="${p.phone.call ? "call" : tel.app}">${page}</div>
    ${tel.said ? `<p class="ph-said" role="status">${esc(tel.said)}</p>` : ""}
    <nav class="ph-nav"><button data-ph="app:home" aria-label="Ana ekran">${icon("hayat", 1.25)}</button><button data-ph="kapa" aria-label="Telefonu kapat">${icon("kapat", 1.25)}</button></nav></div>`;
}

/** What a press asks of the game beyond the telephone itself. */
export type Ask = { close?: boolean; panel?: string; /** A counter to be at. */ svc?: string; walk?: [number, number]; decor?: boolean; /** Behind the counter, or out from behind it. */ shop?: "tezgah" | "birak" } | null;
/** A button on the telephone. */
export function phonePress(w: World, code: string, typed = ""): Ask {
  const [verb, a = "", b = ""] = code.split(":");
  tel.said = "";
  const go = (app: string, arg = ""): null => {
    tel.app = app;
    tel.arg = arg;
    return null;
  };
  if (verb === "kapa") {
    hangUp(w);
    return { close: true };
  }
  if (verb === "app") {
    hangUp(w);
    if (a === "harita") return { panel: "map" };
    if (a === "zaman") return { panel: "zaman" };
    if (a === "program" || a === "radyo" || a === "lehce") return { svc: a };
    return go(a);
  }
  if (["hediye", "banka", "konu", "kisi", "adam", "bolge", "ilanbak", "mal", "bende", "mulkum", "aile"].includes(verb)) return go(verb, a);
  if (tel.app === "banka") {
    const said = bankPress(w, verb, a);
    if (said !== null) {
      tel.said = said;
      return null;
    }
  }
  if (verb === "dilekce") {
    tel.said = basvur(w, code.slice(8));
    tel.top = true;
    return null;
  }
  if (verb === "devret") {
    Object.assign(desk, { i: Number(a), said: "", name: "" });
    return { panel: "miras" };
  }
  if (verb === "yolcu") {
    const t = w.yolcu;
    if (a === "git" && t && !t.teklif && seat(w)?.id === t.arac) return { walk: t.bindi ? t.hedef : t.bin };
    tel.said = passengerAct(w, a, b);
    tel.top = true;
    return null;
  }
  if (verb === "dama" || verb === "damadur" || verb === "karelibirak") {
    tel.said = verb === "dama" ? cagir(w, a) : verb === "damadur" ? vazgec(w) : kareliBirak(w);
    tel.top = true;
    return null;
  }
  // not "yolla": that is how somebody is sent away from the crew (ui/crime/crew.ts)
  if (verb === "paketle") {
    tel.said = yolla(w, a, b);
    tel.top = true;
    return null;
  }
  if (tel.app === "balkon" || tel.app === "kibrit") {
    const q = famePress(w, tel.app, verb, a, b);
    if (q) {
      tel.said = q.said;
      tel.top = true;
      return q.close ? { close: true } : null;
    }
  }
  if (tel.app === "aile") {
    const q = familyPress(w, verb, a, b);
    if (q?.svc) return { svc: q.svc };
    if (q) {
      tel.said = q.said;
      if (!q.close) return null;
      if (q.said) w.toast = { text: q.said, tick: w.tick };
      return { close: true };
    }
  }
  if (tel.app === "mulk" || tel.app === "mulkum" || tel.app === "esya" || tel.app === "is") {
    const q = estatePress(w, verb, a, b, code.split(":")[3] ?? "") ?? freePress(w, verb, a);
    if (q) {
      tel.said = q.said;
      if (!q.close) return null;
      if (q.said) w.toast = { text: q.said, tick: w.tick };
      return { close: true };
    }
  }
  // the page one is on answers first: "zam" is a word on more than one of them
  if (tel.app === "dukkan") {
    const q = shopPress(w, verb, a, code.split(":").slice(2).join(":"), typed);
    if (q?.ask) return q.ask === "duzen" ? { decor: true } : { shop: q.ask };
    if (q) {
      tel.said = q.said;
      return null;
    }
  }
  const trade = eldenPress(w, verb, a, b);
  if (trade) {
    tel.said = trade.said ?? "";
    if (verb === "hurda" && !w.player.elden.items.some((i) => String(i.id) === a)) tel.app = "bende";
    return trade.close || trade.walk ? { close: trade.close, walk: trade.walk } : null;
  }
  const crew = crewPress(w, verb, a, b);
  if (crew !== null) {
    tel.said = crew;
    if (verb === "yolla") tel.app = "tayfa";
    return w.player.career.at?.k === "nizam" ? { close: true } : null; // a question of that weight is asked face to face
  }
  if (verb === "ajanda") {
    const ask = agendaPress(w, code.slice(7));
    tel.said = zaman.said;
    zaman.said = "";
    return ask?.walk ? { walk: ask.walk } : null;
  }
  if (verb === "esyam") return go("esya", a);
  if (verb === "duzenle") return { decor: true };
  if (verb === "yol") return { walk: [Number(a), Number(b)] };
  if (verb === "kapi") return go("is", a);
  if (verb === "oku") {
    const away = w.player.held;
    tel.said = schoolPress(w, verb, a) ?? "";
    return w.player.held && w.player.held !== away ? { close: true } : null;
  }
  const jobSaid = jobPress(w, verb, a) ?? schoolPress(w, verb, a);
  if (jobSaid !== null && verb === "okul") tel.top = true;
  if (verb === "cevap") tel.said = answer(w, Number(a), b);
  else if (verb === "ara") {
    tel.said = ring(w, a);
    if (!tel.said) go("kisi", a);
  } else if (verb === "de") tel.said = callChoose(w, a);
  else if (verb === "al") tel.said = takeGig(w, Number(a));
  else if (jobSaid !== null) tel.said = jobSaid;
  else if (verb === "isbirak") tel.said = quitGig(w);
  else if (verb === "kira") tel.said = rentByPhone(w);
  else if (verb === "paket") tel.said = renewPlan(w);
  else if (verb === "ode") tel.said = repay(w, a);
  else if (verb === "kurs") tel.said = enrol(w);
  else if (verb === "pedal") tel.said = pedalAl(w);
  else if (verb === "sigorta") tel.said = insure(w, Number(a));
  else if (verb === "cezaode") tel.said = cezaOde(w, Number(a));
  else if (verb === "cekici") tel.said = callTow(w, Number(a));
  else if (verb === "esya") tel.said = order(w, a);
  else if (verb === "esyasat") tel.said = sellThing(w, a, Number(b));
  else if (verb === "ilan") tel.said = advertise(w, Number(a), Number(b));
  return null;
}
