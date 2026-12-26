// The telephone's page about one's own people: the house at home and whoever is in it, whoever shares the flat, and between a ring
// and a wedding the plan of it. What any of it means is decided in sim/family/family.ts, sim/family/household.ts and sim/family/wedding.ts.
import type { Look, World } from "../../core/types.ts";
import { DAY, clockText, dateText, minuteOf } from "../../core/time.ts";
import { even, r2, tl } from "../../core/money.ts";
import { ablative } from "../../core/suffix.ts";
import { faceLook, portrait } from "../../render/folk.ts";
import { houseOf, townOf, type KinWho } from "../../world/family/kin.ts";
import { LISTS, PLAN, PLAN_NAMES, type PlanKey } from "../../world/family/wedding.ts";
import { ageNow, askHome, coinOf, goHome, invite, inviteWhy, kinName, payHome, ringHome, said, sendHome, tripFare, tripWhy } from "../../sim/family/family.ts";
import { EVENING, eveningOut, halfRent, joinPurses, mateLook, mateOfFlat, mateOut, mateWhy, metersOf, moveMateIn, seekers, workWord } from "../../sim/family/household.ts";
import { MEETINGS, arrange, choose, hennaNight, inLaw, meetWhy, placeOf, planOf, reckon, type Meeting } from "../../sim/family/wedding.ts";
import { homePic } from "../scene.ts";
import { esc } from "../esc.ts";
import { kidsPage, kidsPress } from "./kids.ts";
import { icon } from "../icons.ts";

type Act = (id: string, label: string, off?: string, cls?: string) => string;
type Rows = (list: [string, string][]) => string;
type Head = (title: string, sub?: string, back?: string) => string;

const faces = new Map<string, string>();
const face = (key: string, look: Look): string => {
  const id = `${key}|${JSON.stringify(look)}`;
  let u = faces.get(id);
  if (!u) faces.set(id, (u = portrait(look).canvas().toDataURL()));
  return `<img class="face" alt="" src="${u}" />`;
};
const bar = (v: number): string => `<i class="mk-bar"><u style="width:${Math.round(Math.max(3, Math.min(100, v)))}%"></u></i>`;
const closeWord = (v: number): string => (v >= 80 ? "gözü yolda" : v >= 62 ? "gönlü hoş" : v >= 45 ? "arar, sorar" : v >= 30 ? "biraz kırgın" : "küs, söylemiyor");
const wellWord = (v: number): string => (v >= 72 ? "sapasağlam" : v >= 55 ? "tansiyonu oynuyor" : v >= 38 ? "ilaç kutusu büyüyor" : "yorgun");
/** What has been pressed once and cannot be taken back. */
let sure = "";
const twice = (act: Act, code: string, label: string, off = ""): string => act(sure === code ? `${code}:evet` : code, sure === code ? "Emin misin? Bir daha bas" : label, off, sure === code ? "hang" : "");

export function familyPage(w: World, tab: string, head: Head, act: Act, rows: Rows): string {
  const p = w.player,
    f = p.family,
    plan = planOf(w),
    on = tab === "dugun" && !plan ? "" : tab,
    tabs: [string, string][] = [["", "Memleket"], ["ev", "Evdekiler"], ...(p.love.kids.length || p.love.expecting ? ([["cocuk", "Çocuk"]] as [string, string][]) : []), ...(plan ? ([["dugun", "Düğün"]] as [string, string][]) : [])];
  if (!f) return `${head("Aile", "daha kimse aramadı")}<div class="ph-body"><p class="ph-none">Bu numarayı bilen bir akraba vardır. Olmasa bile bulunur.</p></div>`;
  return `${head("Aile", `${townOf(f.town).name} · ${houseOf(f.ev).name.toLocaleLowerCase("tr")} evi`)}<div class="ph-tabs">${tabs.map(([id, label]) => `<button data-ph="aile:${id}" class="${on === id ? "on" : ""}">${label}</button>`).join("")}</div>
    <div class="ph-body">${on === "ev" ? inside(w, act, rows) : on === "cocuk" ? kidsPage(w, act, rows, bar) : on === "dugun" ? wedding(w, act, rows) : away(w, act, rows)}</div>`;
}
function away(w: World, act: Act, rows: Rows): string {
  const p = w.player,
    f = p.family!,
    m = minuteOf(w),
    t = townOf(f.town),
    v = f.visit,
    here = v && m >= v.from,
    trip = tripWhy(w, 2),
    long = tripWhy(w, 4),
    ask = inviteWhy(w);
  return `<img class="aile-ev" alt="${esc(t.name)}, evin önü" src="${homePic(w)}" />
    <p class="ph-none">${esc(houseOf(f.ev).text)}</p>
    ${v ? `<div class="ph-job on"><b>${here ? "Sende kalıyorlar" : "Yola çıkıyorlar"}</b><small>${here ? `${esc(dateText(v.until, false))} günü dönüyorlar.` : `${esc(dateText(v.from, false))}, ${clockText(v.from)}. Evde ol.`}</small></div>` : ""}
    ${f.kin.filter((k) => !k.yok).map((k) => `<div class="ph-job"><div class="mk-kisi">${face(k.id, k.look)}<div><b>${esc(kinName(k))}${k.id === "kardes" ? "" : ` · ${esc(k.name)}`}</b><small>${k.alive ? `${ageNow(w, k)} yaşında · ${esc(k.job)}` : "rahmetli"}</small>${k.alive ? `${bar(k.rel)}<small>${closeWord(k.rel)}${k.id === "kardes" ? "" : ` · ${wellWord(k.sag)}`}</small>` : ""}</div><button class="aile-ara" data-ph="aileara:${k.id}" aria-label="${esc(k.id === "kardes" ? k.name : k.id === "anne" ? "Anneni" : "Babanı")} ara">${icon("ara", 1.5)}</button></div></div>`).join("")}
    <h4>Para</h4>${rows([...(f.debt ? ([["Eve borcun", `${tl(f.debt)} · ${m > f.due ? "günü geçti" : dateText(f.due, false)}`]] as [string, string][]) : []), ...(f.gold ? ([["Çoraptaki çeyrek", `${f.gold} tane · bugün ${tl(coinOf(w) * f.gold)}`]] as [string, string][]) : [])])}
    <div class="ph-two">${[100, 300].map((v) => act(`ailepara:${even(v)}`, `${tl(even(v))} yolla`)).join("")}</div>
    ${f.debt ? `<div class="ph-two">${act(`aileode:${r2(f.debt / 2)}`, "Yarısını öde")}${act(`aileode:${f.debt}`, "Hepsini öde")}</div>` : act("ailebore", "Borç iste · faizsiz, sorulu")}
    <h4>Yol</h4><p class="ph-none">${esc(t.hava)} ${said(w, f, "{aracla}")} ${t.hours} saat.</p>
    <div class="ph-two">${act("ailegit:2", `İki günlüğüne git · ${tl(tripFare(f))}`, trip)}${act("ailegit:4", `Dört günlüğüne git · ${tl(tripFare(f))}`, long)}</div>${v ? "" : act("ailegel", "\"Siz gelin\"", ask)}`;
}
function inside(w: World, act: Act, rows: Rows): string {
  const p = w.player,
    l = p.love,
    n = w.npcs.find((x) => x.id === l.who),
    e = l.es,
    o = p.ortak,
    out: string[] = [];
  if (l.stage === 4 && n) {
    out.push(`<div class="ph-job on"><div class="mk-kisi">${face(n.id, faceLook(n.id, n.look))}<div><b>${esc(n.title)}</b><small>${esc(workWord(w, n))}${e?.pay ? ` · ayda ${tl(e.pay)}` : ""}</small>${bar(l.huzur)}<small>${l.huzur >= 75 ? "ev sıcak" : l.huzur >= 50 ? "ev sakin" : l.huzur >= 30 ? "ev sessiz" : "ev buz gibi"}</small></div></div></div>
      ${rows([["Evlisiniz", `${ablative(dateText(l.since))} beri`], ...(e ? ([["Hesap", e.joint ? "tek hesap, iki şifre" : "herkesinki kendinde"], ["Kesesi", e.purse >= 2500 ? "dolu; bir şey biriktiriyor" : e.purse >= 700 ? "idare ediyor" : "boşa yakın"]] as [string, string][]) : [])])}
      ${e?.secret && e.hints ? `<p class="ph-none">Bir şey söylemiyor. ${"●".repeat(Math.min(3, e.hints))}${"○".repeat(Math.max(0, 3 - e.hints))}</p>` : ""}
      <div class="ph-two">${act("esaksam", `Baş başa bir akşam · ${tl(EVENING)}`)}${e?.pay ? act(`eshesap:${e.joint ? "0" : "1"}`, e.joint ? "Hesapları ayır" : "Paraları birleştir") : ""}</div>`);
    if (l.expecting) out.push(`<p class="ph-none">Bebek ${esc(dateText(l.expecting, false))} dolaylarında bekleniyor.</p>`);
  }
  if (o) {
    const q = mateOfFlat(o.id);
    out.push(`<h4>Ev arkadaşın</h4><div class="ph-job on"><div class="mk-kisi">${face(q.id, mateLook(q))}<div><b>${esc(q.name)}</b><small>${q.age} yaşında · ${esc(q.job)}</small>${bar(o.mood)}<small>${o.mood >= 70 ? "aynı dizide ağlıyorsunuz" : o.mood >= 45 ? "geçiniyorsunuz" : o.mood >= 22 ? "kapılar biraz sert" : "raflar ayrılmış"}</small></div></div></div>
      ${rows([["Payı", `${tl(halfRent(w))} + ${tl(metersOf(w))} fatura`], ["Borcu", tl(o.owed)], ["Birlikte", `${ablative(dateText(o.since, false))} beri`]])}
      ${act("svc:bina", "Kavanoz ve çizelge")}
      ${o.f.cik ? `<p class="ph-none">${esc(dateText(o.f.cik, false))} günü çıkıyor.</p>` : twice(act, "ortakcik", "Çıkmasını iste")}`);
  } else if (l.stage !== 4) {
    const why = mateWhy(w);
    out.push(`<h4>Oda arayanlar</h4><p class="ph-none">Kiranın yarısını, sessizliğin tamamını alırlar. Kira gününde ${tl(halfRent(w))} ve faturaların payı onlardan.</p>
      ${why ? `<p class="ph-none">${esc(why)}</p>` : seekers(w).map((q) => `<div class="ph-job"><div class="mk-kisi">${face(q.id, mateLook(q))}<div><b>${esc(q.name)}</b><small>${q.age} · ${esc(q.job)}</small></div></div><q>${esc(q.say)}</q><small>Mahalle grubu: ${esc(q.clue)}</small>${act(`ortakal:${q.id}`, `Anahtar ver · ayda ${tl(halfRent(w))}`, "", "go")}</div>`).join("")}`);
  }
  return out.join("");
}
const familyWord = (v: number): string => (v >= 75 ? "dünürler kanka" : v >= 55 ? "iki aile de memnun" : v >= 38 ? "kibarlar" : v >= 22 ? "kibarlık azalıyor" : "tabaklar sayılıyor");
function wedding(w: World, act: Act, rows: Rows): string {
  const p = w.player,
    q = planOf(w)!,
    n = w.npcs.find((x) => x.id === p.love.who),
    k = inLaw(w),
    r = reckon(w, q),
    have = r2(p.money + p.fin.bank),
    rest = r2(r.cost - q.paid),
    gap = r2(rest - have),
    m = minuteOf(w),
    done: Record<Meeting, number> = { tanisma: q.met, isteme: q.asked, nisan: q.party, kina: q.henna, dugun: 0 },
    step = (id: Meeting, note: string, more = ""): string => {
      const x = MEETINGS[id],
        coming = q.on?.k === id,
        why = done[id] ? "" : meetWhy(w, id);
      return `<li class="${done[id] ? "done" : coming ? "now" : ""}"><b>${x.name}</b>${done[id] ? "" : coming ? `<small>${esc(dateText(q.on!.m, false))} ${clockText(q.on!.m)}, ${esc(placeOf(w, id).name)}</small>` : `<small>${esc(note)}</small>${more || (id === "dugun" ? "" : act(`toren:${id}`, `Ayarla · ${tl(x.cost)}`, why))}`}</li>`;
    };
  const on = q.on ? placeOf(w, q.on.k) : null;
  return `<div class="ph-job on"><div class="mk-kisi">${face(k.name, k.look)}<div><b>${esc(k.name)} Hanım</b><small>${esc(n?.title ?? "")} · annesi</small>${bar(q.view)}<small>${familyWord(q.view)}</small></div></div></div>
    <ol class="aile-yol">${step("tanisma", p.family ? said(w, p.family, "Hafta sonu, Rıhtım Lokantası. Seninkiler {aracla} gelir.") : "Hafta sonu, Rıhtım Lokantası.")}${step("isteme", "Kahve, tuz, sessizlik.")}${step("nisan", "İsteğe bağlı. Kurdele, makas, makası saklayan çocuk.")}${step("kina", "İsteğe bağlı. Düğünden önceki akşamlardan biri.")}${step("dugun", q.asked ? "Aşağıdan kur; günü Evlendirme Dairesi'nde al." : "Önce isteme.", q.asked && !q.date ? act("svc:nikah", "Evlendirme Dairesi", "", "go") : "")}</ol>
    ${on && q.on!.m - m < 2 * DAY ? act(`yol:${on.x}:${on.y}`, `${MEETINGS[q.on!.k].name}: yola çık`, "", "go") : ""}
    ${(Object.keys(PLAN) as PlanKey[]).map((key) => `<h4>${PLAN_NAMES[key]}</h4><div class="aile-sec" role="group" aria-label="${PLAN_NAMES[key]}">${PLAN[key].map((x) => `<button type="button" data-ph="sec:${key}:${x.id}" aria-pressed="${q[key] === x.id}" class="${q[key] === x.id ? "on" : ""}" ${q.date ? "disabled" : ""}><b>${esc(x.name)}</b><span>${x.cost ? `${tl(x.cost)}${x.head ? " / kişi" : ""}` : "bedava"}</span><small>${esc(x.not)}</small></button>`).join("")}</div>`).join("")}
    <h4>Davetli</h4><div class="aile-sec" role="group" aria-label="Davetli">${LISTS.map((x) => `<button type="button" data-ph="sec:list:${x.id}" aria-pressed="${q.list === x.id}" class="${q.list === x.id ? "on" : ""}" ${q.date ? "disabled" : ""}><b>${esc(x.name)}</b><small>${esc(x.not)}</small></button>`).join("")}</div>
    ${rows([["Gelecek", `${r.heads} kişi`], ["Mahalleden", String(r.here.length)], ["Sizinkiler, onlar", `${r.mine} + ${r.theirs}`], ...(r.over ? ([["Ayakta kalan", String(r.over)]] as [string, string][]) : [])])}
    ${r.missing.length ? `<p class="ph-none">Çağrılmadığını unutmayacaklar: ${esc(r.missing.slice(0, 4).map((x) => x.title).join(", "))}${r.missing.length > 4 ? ` ve ${r.missing.length - 4} kişi` : ""}.</p>` : ""}
    <h4>Hesap</h4>${rows([["Tutar", tl(r.cost)], ...(q.paid ? ([["Ödenen kapora", tl(q.paid)]] as [string, string][]) : []), ["Elindeki", tl(have)], ["Beklenen takı", `yaklaşık ${tl(r.gifts)}`]])}
    ${gap > 0 ? `<p class="ph-none">O güne ${tl(gap)} eksik. Takı sonra gelir, düğüncü önce ister.</p><div class="ph-two">${act("ailebore", "Evden borç iste")}${act("app:banka", "Bankaya bak")}</div>` : ""}`;
}
/** A press on any of them: what is said, or null when it was none of these. */
export function familyPress(w: World, verb: string, a: string, b: string): { said: string; close?: boolean; svc?: string } | null {
  const was = sure,
    away = w.player.held,
    // it closes for whatever takes the player away, not for whoever is at the doctor's already and is only leafing through
    say = (said: string): { said: string; close?: boolean } => ({ said, close: !!w.player.held && w.player.held !== away });
  sure = "";
  if (verb === "aileara") return say(ringHome(w, a as KinWho));
  if (verb === "ailepara") return say(sendHome(w, Number(a)));
  if (verb === "aileode") return say(payHome(w, Number(a)));
  if (verb === "ailebore") return say(askHome(w));
  if (verb === "ailegit") return say(goHome(w, Number(a)));
  if (verb === "ailegel") return say(invite(w));
  if (verb === "esaksam") return say(eveningOut(w));
  if (verb === "eshesap") return say(joinPurses(w, a === "1"));
  if (verb === "ortakal") return say(moveMateIn(w, a));
  if (verb === "ortakcik") {
    if (a === "evet" && was === "ortakcik") return say(mateOut(w));
    sure = "ortakcik";
    return say("Söylenince geri alınmaz. Bir kez daha bas.");
  }
  if (verb === "toren") return say(a === "kina" ? hennaNight(w) : arrange(w, a as Exclude<Meeting, "dugun">));
  if (verb === "sec") return say(choose(w, a as PlanKey | "list", b));
  if (verb === "svc") return { said: "", svc: b ? `${a}:${b}` : a };
  const said = kidsPress(w, verb, a, b);
  return said === null ? null : say(said);
}
