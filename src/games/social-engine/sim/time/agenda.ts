// The agenda: what is coming, and what has been promised to whom. A promise is a time and a place where somebody will
// really be sitting. It can be made for later in the week, put off, called off, bargained over; and each of those is
// remembered by the person at the other end. What is said about the player's word comes from here.
import { craftOf } from "../../world/work/orders.ts";
import { FAULTS, WORKS } from "../../world/money/lease.ts";
import type { ConvoOpt, Meet, Msg, Npc, Player, World } from "../../core/types.ts";
import { DAY, DAY_NAMES, clockText, dateOf, dateText, dayOf, dowOf, hm, inWindow, minuteOf, nextMonthStart, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { atTime } from "../../core/suffix.ts";
import { pick2, rnd2 } from "../../core/rng.ts";
import { bump } from "../stats.ts";
import { remember } from "../people/memory.ts";
import { rumour } from "../people/gossip.ts";
import { cayYeri, oranin } from "../people/yerel.ts";
import { semtAdi } from "../../world/areas/index.ts";
import { evSahibi } from "../player.ts";
import { heatingSeason, usesStove } from "./winter.ts";
import { marketOpen } from "../street/selvili.ts";
import { turfDef } from "../../world/crime/turf.ts";
import { SPOTS, homeOfTier } from "../../world/district.ts";
import { PLAN, text, voice } from "../phone.ts";
import { atWorkAt, engaged, nerede } from "../work/career.ts";
import { donemTl, ekranda, nextClass, schoolAt } from "../work/school.ts";
import { keepsShopAt, monthBill, shopName } from "../work/shop.ts";
import { kindOf } from "../../world/work/shops.ts";
import { schoolOf } from "../../world/work/schools.ts";
import { postOf } from "../../world/work/jobs.ts";
import { MEETINGS, placeOf } from "../family/wedding.ts";
import { feastFrom } from "../../core/season.ts";
import { kidDates } from "../family/child.ts";
import { visits } from "../body/clinic.ts";
import { roofDates } from "../money/dues.ts";
import { wheelDates } from "../street/garage.ts";
import { lehceDates } from "../street/lehce.ts";
import { yurdu } from "../street/sinir.ts";
import { burasi, evSemti, ulkesi } from "../yer.ts";
import { sghDates } from "../work/sgh.ts";
import { ucusDates } from "../street/ucus.ts";
import { caperDates } from "../crime/caper.ts";
import { fateDates } from "../body/fate.ts";
import { shadeDates } from "../crime/shade.ts";
import { nizamDates } from "../crime/nizam.ts";
import { habitDates } from "../body/habit.ts";
import { taniDates } from "../crime/tani.ts";
import { gorusDates } from "../crime/gorus.ts";
import { fameDates } from "../street/fame.ts";
import { quarterDates } from "../street/quarter.ts";
import { halDates } from "../body/hal.ts";
import { aksDates } from "../play/aksam.ts";
import { disDates } from "../play/dis.ts";
import { allHere } from "../../core/late.ts";
import { billDates } from "../money/bills.ts";
import { gunDate } from "../money/nest.ts";
import { dayDates } from "./days.ts";

/** The picture beside each of the days that are not like the others; a flag for the rest of them. */
const SIGN: Record<string, string> = { yas: "pasta", yilbasi: "yildiz", senlik: "yildiz", ramazan: "ay" };

const who = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);
const like = (n: Npc, v: number): void => void (n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v)));

// ---- when ------------------------------------------------------------------------------------------------------------
/** "bugün 18:30", "yarın 14:00", "perşembe 19:30", "3 Mayıs 12:00". */
export function whenWord(w: World, at: number): string {
  const d = dayOf(at) - dayOf(minuteOf(w)),
    day = d <= 0 ? "bugün" : d === 1 ? "yarın" : d < 7 ? DAY_NAMES[dowOf(at)].toLocaleLowerCase("tr") : dateText(at, false);
  return `${day} ${clockText(at)}`;
}
/** Show the commitment before a reply, even when an older message just says “Olur”. */
export function replyLabel(w: World, q: Msg, opt: ConvoOpt): string {
  const label = opt.label.replace(/\s{2}🎲.*/u, "");
  if (q.kind !== "davet" || opt.id !== "gel" || !q.n) return label;
  const place = q.ref?.includes("ev") ? "Evin" : cayYeri(w).place;
  return `${label} · ${place} · ${whenWord(w, q.n)}`;
}

/** Why somebody could not be there at a time: at work, asleep, unwell; or null if they could. */
export function cannot(n: Npc, at: number): "is" | "gec" | "hasta" | null {
  const t = todOf(at),
    j = n.job;
  if ((n.flu ?? 0) > at || (n.hurt ?? 0) > at) return "hasta";
  if (t < hm(9) || t > hm(21, 30) || inWindow((t + 40) % DAY, n.bed, (n.wake + 40) % DAY)) return "gec";
  if (j && j.days & (1 << dowOf(at))) {
    if (j.kind === "commute" ? t >= j.start - 30 && t < j.end + 45 : inWindow(t, (j.start - 35 + DAY) % DAY, j.end)) return "is";
    if (j.alt && t >= j.alt[0] - 35 && t < j.alt[1]) return "is";
  }
  return null;
}
/** What stands in the way of the player being somewhere at a time: a promise already given, a shift, or whatever has
 *  hold of them now. Nothing in the way: "". */
export function clash(w: World, at: number, but = ""): string {
  const p = w.player,
    t = p.phone.meets.find((q) => q.who !== but && Math.abs(q.m - at) < 80),
    g = p.phone.gig;
  if (p.held && p.sleepUntil > at - 10) return `O saatte ${p.held === "vardiya" ? "hâlâ vardiyadasın" : "hâlâ elin dolu"}; ${dayOf(p.sleepUntil) > dayOf(minuteOf(w)) ? `${dateText(p.sleepUntil, false)} ` : ""}${atTime(clockText(p.sleepUntil))} boşsun.`;
  const post = atWorkAt(w, at);
  if (post) return `O saatte iştesin: ${post.name}, ${clockText(post.from)}–${clockText(post.to)}.`;
  const lesson = schoolAt(w, at);
  if (lesson) return `O saatte ${lesson}.`;
  if (keepsShopAt(w, at)) return `O saatte dükkân açık: ${clockText(p.shop!.open[0])}–${clockText(p.shop!.open[1])}.`;
  if (p.service.st === "sevk" && at > p.service.due - 60) return `${dateText(p.service.due, false)} günü askere gidiyorsun.`;
  if (p.love.stage === 3 && p.love.plan?.on && Math.abs(p.love.plan.on.m - at) < 170) return `O akşam aileler toplanıyor: ${MEETINGS[p.love.plan.on.k].name}, ${whenWord(w, p.love.plan.on.m)}.`;
  if (p.mah?.parti?.m && Math.abs(p.mah.parti.m + 60 - at) < 130) return `O akşam evinde misafir var: ${whenWord(w, p.mah.parti.m)}.`;
  if (p.career.seek && Math.abs(p.career.seek.m - at) < 70) return `Aynı saatlerde iş görüşmen var: ${whenWord(w, p.career.seek.m)}.`;
  if (t) return `Aynı saatlerde ${who(w, t.who)?.title ?? "biri"} ile sözün var: ${whenWord(w, t.m)}.`;
  if (g?.kind === "vardiya" && at > g.start! - 60 && at < g.start! + g.mins + 30) return `${whenWord(w, g.start!).replace(/^./, (c) => c.toLocaleUpperCase("tr"))} ile ${clockText(g.start! + g.mins)} arası vardiyan var.`;
  return "";
}
/** Half-hours in the days ahead that suit somebody: the hours people meet at first, no two on the same part of a day. */
export function slots(w: World, n: Npc | null, after: number, count: number): number[] {
  const out: number[] = [],
    p = w.player,
    taken = (at: number): boolean => (!!p.held && p.sleepUntil > at - 10) || !!engaged(w, at) || p.phone.meets.some((t) => Math.abs(t.m - at) < 75) || (p.phone.gig?.kind === "vardiya" && at > p.phone.gig.start! - 40 && at < p.phone.gig.start! + p.phone.gig.mins + 20);
  for (let d = dayOf(after); d < dayOf(after) + 6 && out.length < count; d++)
    for (const t of [hm(19), hm(15), hm(12, 30), hm(20, 30), hm(17, 30), hm(10, 30)]) {
      const at = d * DAY + t;
      if (at < after || taken(at) || (n && cannot(n, at)) || out.some((q) => Math.abs(q - at) < 4 * 60)) continue;
      out.push(at);
      if (out.length >= count) break;
    }
  return out.sort((a, b) => a - b);
}

// ---- the player's word ---------------------------------------------------------------------------------------------------
/** How far the player's word goes, −1 to 1: from what has been kept and what has not. */
export function wordOf(p: Player): number {
  const kept = p.done.kept ?? 0,
    bad = (p.done.missed ?? 0) + (p.done.calledOff ?? 0) * 0.35 + (p.done.putOff ?? 0) * 0.12;
  return kept + bad < 1 ? 0 : (kept - bad * 1.6) / (kept + bad + 2);
}
export const wordWord = (p: Player): string => {
  const v = wordOf(p);
  return (p.done.kept ?? 0) + (p.done.missed ?? 0) + (p.done.calledOff ?? 0) === 0 ? "sözün daha denenmedi" : v > 0.45 ? "sözünün eri" : v > 0.1 ? "sözü tutulur" : v > -0.2 ? "bir gelir bir gelmez" : "sözü havada";
};
/** Whether somebody has been left sitting there and has not got over it. */
export const stoodUp = (n: Npc, m: number): boolean => (n.mem ?? []).some((q) => q.k === "ekti" && m - q.m < Math.min(21, 5 + Math.abs(q.v) * 2) * DAY);

/** Kept: what it does to a name grows with a run of them. */
export function wordKept(w: World): void {
  const p = w.player;
  p.done.wordRun = (p.done.wordRun ?? 0) + 1;
  if (p.done.wordRun % 5 === 0) {
    bump(p, "itibar", 1.5);
    w.feed.push({ m: minuteOf(w), text: `${p.name} için "dediği saatte dediği yerde" diyorlar.` });
  }
}
/** Not kept: the one left waiting tells somebody, the second time the street does. */
export function wordBroken(w: World, n: Npc, hard: boolean): void {
  const p = w.player;
  p.done.wordRun = 0;
  if (!hard) return;
  if ((p.done.missed ?? 0) >= 2) rumour(w, "soz", "sen", `${p.name} söz veriyormuş, gelmiyormuş. ${n.title} yarım saat beklemiş.`, -4, [n.id]);
}

// ---- bargaining over a time --------------------------------------------------------------------------------------------------
const SAY: Record<string, Record<"genc" | "orta" | "yasli", string[]>> = {
  sor: { genc: ["olur, ne zaman?", "tamam sen söyle saatini"], orta: ["Olur. Sana ne zaman uyar?", "Peki, sen söyle o zaman."], yasli: ["Olur evladım, sen ne vakit dersen", "Vaktim bol yavrum, sen söyle"] },
  olur: { genc: ["ok {w} o zaman 👍", "tamam {w}. unutma ha"], orta: ["Tamam, {w}. Beklerim.", "Olur. {W}, çay ocağı."], yasli: ["{W} evladım, yazdım takvime", "Peki yavrum, {w}. İnşallah"] },
  is: { genc: ["o saatte işteyim ya. {w} olur mu", "çalışıyorum o ara, {w}?"], orta: ["O saatte işteyim. {W} nasıl?", "Çalışıyorum o ara; {w} olur mu?"], yasli: ["O vakit tezgâhtayım. {W} desek?", "O saat olmaz evladım. {W}?"] },
  gec: { genc: ["o saatte uyuyorum kanka 😴 {w}?"], orta: ["O saat bana uymaz. {W} olsun mu?"], yasli: ["O saatte ben çoktan yatmış olurum. {W}?"] },
  hasta: { genc: ["yatıyom ya hastayım. {w} toparlarım"], orta: ["Biraz keyifsizim bu ara. {W} toparlanırım, olur mu?"], yasli: ["Dizlerim tutmuyor bu hafta. {W} olsun evladım"] },
  yok: { genc: ["neyse sonra bakarız ya"], orta: ["Bu ara denk getiremeyeceğiz galiba. Sonra bakarız."], yasli: ["Kısmet değilmiş evladım, başka sefere"] },
  sallama: { genc: ["sen beni sallıyosun galiba. boşver", "3. erteleme rekor. kalsın"], orta: ["Kaçıncı erteleme bu? Kalsın.", "Boş ver. Müsait olunca sen ararsın."], yasli: ["Belli oldu evladım, sen gelmeyeceksin. Kalsın", "Üzülme yavrum, ben Rıza'yla içerim çayımı"] },
  yolda: { genc: ["ya ben çıktım bile…", "oturdum bekliyorum burda???"], orta: ["Ben çoktan çıkmıştım. Neyse.", "Oturmuş seni bekliyordum. Peki."], yasli: ["Ben geldim oturdum evladım. Neyse, bir çay içer kalkarım"] },
  iptal: { genc: ["ok başka zaman", "tm sıkıntı yok"], orta: ["Haber verdiğin iyi oldu. Başka sefere.", "Peki, sağlık olsun."], yasli: ["Sağlık olsun yavrum", "Canın sağ olsun, haber verdin ya"] },
};
const words = (w: World, n: Npc, k: string, at = 0): string => {
  const t = at ? whenWord(w, at) : "";
  return pick2(w, SAY[k][voice(n)]).replace("{w}", t).replace("{W}", t.charAt(0).toLocaleUpperCase("tr") + t.slice(1));
};
const times = (w: World, list: number[]): ConvoOpt[] => [...list.map((at) => ({ id: `t:${at}`, label: whenWord(w, at).replace(/^./, (c) => c.toLocaleUpperCase("tr")) })), { id: "yok", label: "Boş ver" }];

/** They are asked for another time and ask back: when would suit? */
export function askWhen(w: World, n: Npc, after: number, ref = ""): void {
  const m = minuteOf(w);
  text(w, n.id, words(w, n, "sor"), { kind: "zaman", ref, opts: times(w, slots(w, null, Math.max(after, m + 60), 3)), until: m + 12 * 60 });
}
/** The player has named a time. They come, or name another, or let it be. `home`: at the player's flat. */
export function nameTime(w: World, n: Npc, at: number, ref = ""): string {
  const why = cannot(n, at),
    home = ref.includes("ev"),
    turns = Number(/\d+/.exec(ref)?.[0] ?? 0);
  if (!why) {
    promise(w, n, at, home, turns);
    text(w, n.id, words(w, n, "olur", at), { read: true });
    return `Sözleştiniz: ${whenWord(w, at)}, ${home ? "senin evin" : oranin(w, "çay ocağı")}.`;
  }
  const other = slots(w, n, Math.max(at - 3 * 60, minuteOf(w) + 60), 1)[0];
  if (!other) {
    text(w, n.id, words(w, n, "yok"));
    return "";
  }
  text(w, n.id, words(w, n, why, other), { kind: "davet", n: other, ref, opts: [{ id: "gel", label: "Olur" }, { id: "karsi", label: "Başka zaman?" }, { id: "yok", label: "Kalsın" }], until: Math.min(other - 30, minuteOf(w) + 20 * 60) });
  return "";
}
/** Write a promise down. */
export function promise(w: World, n: Npc, at: number, home = false, put = 0): Meet {
  const p = w.player,
    t: Meet = { who: n.id, m: at, ...cayYeri(w), ...(home ? { place: "Evin" } : {}), st: "soz", ...(home ? { home } : {}), ...(put ? { put } : {}) };
  if (home) {
    const s = SPOTS[`${homeOfTier(p.home.tier)}.misafir`];
    [t.x, t.y] = [s.x, s.y];
  }
  p.phone.meets = p.phone.meets.filter((q) => q.who !== n.id);
  p.phone.meets.push(t);
  return t;
}

/** The times a promise could be put off to. */
export function laterTimes(w: World, t: Meet): number[] {
  const m = minuteOf(w),
    soon = Math.ceil((Math.max(t.m, m) + 60) / 30) * 30,
    out = todOf(soon) <= hm(21, 30) && todOf(soon) >= hm(9) ? [soon] : [];
  return [...out, ...slots(w, null, Math.max(t.m, m) + 3 * 60, 3 - out.length)];
}
/** Put a promise off. What it costs depends on how late it is said and how often it has been said before. */
export function putOff(w: World, id: string, at: number): string {
  const p = w.player,
    t = p.phone.meets.find((q) => q.who === id),
    n = who(w, id),
    m = minuteOf(w);
  if (!t || !n) return "Öyle bir sözün yok.";
  const times_ = (t.put ?? 0) + 1,
    out = t.st !== "soz",
    lead = t.m - m;
  p.done.putOff = (p.done.putOff ?? 0) + 1;
  p.phone.meets = p.phone.meets.filter((q) => q !== t);
  like(n, out ? -5 : (lead < 60 ? -2.5 : -1) * times_);
  // on their way already, or put off once too often: they may have had enough
  if (rnd2(w) < (out ? 0.65 : times_ >= 3 ? 0.8 : times_ === 2 ? 0.35 : 0.04) - Math.min(0.2, (n.rel.player ?? 0) / 300)) {
    text(w, id, words(w, n, out ? "yolda" : "sallama"));
    if (out || times_ >= 3) {
      remember(w, n, "ekti", -3);
      wordBroken(w, n, false);
    }
    if (out && n.act.until > m) n.act.until = m + 12;
    return `${n.title} bu sefer kalsın dedi.`;
  }
  return nameTime(w, n, at, `${t.home ? "ev" : ""}${times_}`) || `${n.title} başka bir saat önerdi; mesajına bak.`;
}
/** Say one is not coming: better early than late, and better late than not at all. */
export function callOff(w: World, id: string): string {
  const p = w.player,
    t = p.phone.meets.find((q) => q.who === id),
    n = who(w, id),
    m = minuteOf(w);
  if (!t || !n) return "Öyle bir sözün yok.";
  const lead = t.m - m,
    out = t.st !== "soz";
  p.phone.meets = p.phone.meets.filter((q) => q !== t);
  p.done.calledOff = (p.done.calledOff ?? 0) + 1;
  like(n, out ? -6 : lead < 180 ? -4 : -1);
  if (out || lead < 180) bump(p, "itibar", out ? -0.6 : -0.3);
  if (out) {
    remember(w, n, "ekti", -3);
    if (n.act.until > m) n.act.until = m + 12;
  }
  if (out || lead < 60) wordBroken(w, n, false);
  text(w, id, words(w, n, out ? "yolda" : "iptal"), { read: true });
  return out ? `${n.title} seni bekliyordu; haber verdin ama hevesi kaçtı.` : `${n.title} için ${whenWord(w, t.m)} sözünü geri aldın.`;
}

// ---- what is coming ------------------------------------------------------------------------------------------------------------
export type Entry = { id: string; m: number; pic: string; title: string; note: string; /** The neighbour it was promised to, when it can be put off or called off. */ who?: string; /** It weighs: money that must be there, a court, a fight. */ heavy?: boolean };
/** Everything with a date to it in the weeks ahead, the nearest first. */
export function agenda(w: World, days = 31): Entry[] {
  const p = w.player,
    ph = p.phone,
    f = p.fin,
    m = minuteOf(w),
    day = dayOf(m),
    out: Entry[] = [],
    add = (id: string, at: number, pic: string, title: string, note: string, more: Partial<Entry> = {}): void => {
      if (at <= m + days * DAY) out.push({ id, m: at, pic, title, note, ...more });
    };
  for (const t of ph.meets) add(`soz:${t.who}`, t.m, t.home ? "hayat" : "cay", who(w, t.who)?.title ?? "Biri", t.st === "bekliyor" ? "seni bekliyor" : t.st === "yolda" ? "yolda" : `${t.home ? "sana geliyor" : "çay ocağı"}${t.put ? ` · ${t.put} kez ertelendi` : ""}`, { who: t.who });
  if (ph.gig?.kind === "vardiya") add("vardiya", ph.gig.start!, "is", ph.gig.what, `${Math.round(ph.gig.mins / 60)} saat · ${tl(ph.gig.pay)}`);
  const c = p.career;
  if (c.seek) add("gorusme", c.seek.m, "is", "İş görüşmesi", postOf(c.seek.post).ferry && !postOf(c.seek.post).yol ? "iskelede" : [postOf(c.seek.post).name, nerede(c.seek.post)].filter(Boolean).join(", "), { heavy: true });
  if (c.job) {
    const d = dateOf(m),
      five = (d.d < 5 || (d.d === 5 && todOf(m) < hm(9)) ? day + 5 - d.d : nextMonthStart(day) + 4) * DAY + hm(9);
    add("maas", five, "para", "Maaş günü", postOf(c.job.post).name);
    if (c.job.away > day) add("izin", c.job.away * DAY + postOf(c.job.post).from, "is", "İzin bitiyor", "iş başı");
  }
  const s = p.shop;
  if (s) {
    if (m < s.ready) add("dukkan", s.ready, "is", "Dükkân açılıyor", shopName(s), { heavy: true });
    for (const c of s.coming) add(`kamyon:${c.m}`, Math.max(m, c.m), "arac", "Toptancının kamyonu", `${tl(c.sum)}${s.onTab ? " · deftere" : " · kapıda ödenir"}`);
    for (const j of s.jobs) add(`tamir:${j.id}`, Math.max(m, j.due), "is", `Söz verdiğin ${kindOf(s.kind).mends!.find((q) => q.id === j.k)!.name}`, `${who(w, j.who)?.title ?? "Biri"} · ${j.st === "hazir" ? "hazır" : "tezgâhta"}`, { heavy: j.st !== "hazir" && j.due - m < DAY });
    const due = nextMonthStart(day) * DAY + hm(9, 30),
      bill = r2(monthBill(w, s, due) + s.owe);
    if (bill) add("dukkanay", due, "para", "Dükkânın kirası, faturası, primi", tl(bill), { heavy: s.till + f.bank + p.money < bill });
    if (s.tab) add("defter", s.tabDue, "para", "Toptancının vadesi", tl(s.tab), { heavy: true });
  }
  const a = p.school.at;
  if (a) {
    const s = schoolOf(a.id),
      next = nextClass(w),
      place = (at: number): string => `${s.name}, ${ekranda(at) ? "evde ekranda" : s.semt ? "kampüste" : s.ferry ? "iskelede" : "Sahaf Pasajı üst kat"}`;
    if (next) add("ders", next, "defter", "Ders", place(next));
    if (!a.frozen) add("sinav", a.exam, "defter", a.again ? "Bütünleme" : "Sınav", place(a.exam), { heavy: true });
    else add("harc", m, "para", "Harç bekliyor", `${tl(s.donem ? donemTl(w, s) : s.month)} · kaydın donuk`, { heavy: true });
  }
  if (p.service.st === "cagri") add("yoklama", p.service.due, "haber", "Yoklama için son gün", "Telefon › Okul", { heavy: true });
  if (p.service.st === "tecil" && !p.service.f.okul) add("tecil", p.service.due, "haber", "Tecilin bitiyor", "şube yeniden soracak");
  if (p.service.st === "sevk") add("sevk", p.service.due, "haber", "Askere gidiş", "iskele", { heavy: true });
  if (p.rent.owed) add("kiraborc", m, "para", "Kira borcu", `${tl(p.rent.owed)} · ${who(w, evSahibi(w))?.title ?? ""} bekliyor`, { heavy: true });
  if (p.tasin && !p.tasin.adim) add("tasin", p.tasin.at, "koltuk", "Taşınma günü", `Kamyonet dokuzda kapında · ${semtAdi(p.tasin.to)}`, { heavy: true });
  if (p.home.rent) add("kira", p.rent.due, "para", "Kira günü", tl(p.home.rent), { heavy: p.money + f.bank < p.home.rent });
  for (const q of roofDates(w)) add(q.id, Math.max(m, q.m), q.id === "yil" ? "koltuk" : "anahtar", q.title, q.note, { heavy: q.heavy });
  for (const q of billDates(w)) add(q.id, Math.max(m, q.m), q.id === "ekstre" ? "atm" : "para", q.title, q.note, { heavy: q.heavy });
  const gun = gunDate(w);
  if (gun) add("gun", gun.m, "cay", "Altın günü", gun.note);
  for (const q of dayDates(w, Math.min(days, 40))) add(`gunler:${q.id}`, q.m, SIGN[q.id] ?? "bayrak", q.title, q.note);
  if (f.loan) add("kredi", f.loan.nextDue, "atm", "Kredi taksiti", `${tl(f.loan.instalment)} · bankadan çekilir`, { heavy: f.bank < f.loan.instalment });
  if (f.mortgage) add("konut", f.mortgage.nextDue, "atm", "Konut kredisi taksiti", `${tl(f.mortgage.instalment)} · bankadan çekilir`, { heavy: f.bank < f.mortgage.instalment });
  for (const x of ph.ious) add(`borc:${x.who}`, Math.max(m, x.due), "para", x.v > 0 ? `${who(w, x.who)?.title ?? "Biri"} borcunu getirecek` : `${who(w, x.who)?.title ?? "Birine"} · borcun`, tl(Math.abs(x.v)), { heavy: x.v < 0 });
  const first = nextMonthStart(day) * DAY + hm(9);
  if (!usesStove(p) && heatingSeason(first)) add("gaz", first, "para", "Doğalgaz faturası", "ayın biri, bankadan çekilir");
  if (p.gas) add("gazborc", m, "para", "Gaz kesik", `borç ${tl(p.gas)}`, { heavy: true });
  if (ph.plan > m) add("paket", ph.plan, "telefon", "Telefon paketi bitiyor", `${tl(PLAN.price)} · ${PLAN.days} gün`);
  for (const c of p.cars) {
    if (c.how === "rent" && c.until) add(`arac:${c.id}`, c.until, "arac", "Kiralık scooter dönüyor", "rıhtıma bırak");
    if (c.how === "own" && c.tax > m) add(`sigorta:${c.id}`, c.tax, "arac", "Araç sigortası bitiyor", "Araç uygulamasından yenilenir");
  }
  if (allHere()) for (const q of fateDates(w)) add(q.id, q.m, "saglik", q.title, q.note, { heavy: q.id !== "saathekim" });
  if (allHere()) for (const q of caperDates(w)) add(q.id, q.m, "gece", q.title, q.note);
  if (allHere()) for (const q of taniDates(w)) add("dilekce", q.m, "polis", q.title, "");
  if (allHere()) for (const q of gorusDates(w)) add("gorus", q.m, "tayfa", q.title, "07:30–10:30, İskele Meydanı");
  if (allHere()) for (const q of shadeDates(w)) add(q.id, Math.max(m, q.m), q.id === "kasalar" ? "gece" : "para", q.title, q.note, { heavy: q.heavy });
  if (allHere()) for (const q of nizamDates(w)) add(q.id, q.m, "tayfa", q.title, q.note, { heavy: q.heavy });
  if (allHere()) for (const q of habitDates(w)) add(`huy:${q.id}`, q.m, "saglik", q.title, q.note, { heavy: q.heavy });
  if (allHere()) for (const q of fameDates(w)) add(`un:${q.id}`, q.m, "davet", q.title, q.note, { heavy: q.heavy });
  if (allHere()) for (const q of quarterDates(w)) add(`mah:${q.id}`, q.m, "davet", q.title, q.note, { heavy: q.heavy });
  if (allHere()) for (const q of halDates(w)) add(`hal:${q.id}`, q.m, "davet", q.title, q.note, { heavy: q.heavy });
  if (allHere()) for (const q of [...aksDates(w), ...disDates(w)]) add(`aks:${q.id}`, q.m, "davet", q.title, q.note);
  if (allHere()) for (const q of wheelDates(w)) add(q.id, q.m, q.id === "bulusma" ? "yildiz" : "arac", q.title, q.note);
  if (allHere()) for (const q of ucusDates(w)) add("ucus", q.m, "bavul", q.title, q.note, { heavy: true });
  if (allHere()) for (const q of sghDates(w)) add("sghharc", q.m, "para", q.title, q.note, { heavy: true });
  if (allHere()) for (const q of lehceDates(w)) add("lehce", q.m, "defter", q.title, q.note, { heavy: true });
  if (p.licence.st === 1) add("kurs", p.licence.at, "arac", "Sürücü kursu bitiyor", "sonra sınav");
  if (p.law.trial) add("dava", p.law.trial, "polis", "Duruşma", p.law.lawyer === 2 ? "Av. Selim Bey hazır" : p.law.lawyer ? "baro avukatı bakacak" : "avukatın yok", { heavy: true });
  if (p.crew.raid?.come) add("baskin", p.crew.raid.m, "tayfa", `Baskın · ${turfDef(p.crew.raid.turf).name}`, "köşede olacağına söz verdin", { heavy: true });
  if (p.crew.hands.length) {
    const friday = (day + ((4 - dowOf(m) + 7) % 7)) * DAY + hm(18, 30),
      due = p.crew.hands.reduce((s, h) => s + h.ucret, 0);
    add("haftalik", friday > m ? friday : friday + 7 * DAY, "tayfa", "Tayfanın haftalığı", `${tl(due)} · kasada ${tl(p.crew.kasa)}`, { heavy: p.crew.kasa < due });
  }
  for (const o of p.free.list) if (o.st) add(`siparis:${o.id}`, Math.max(m, o.due), "is", `${craftOf(o.craft).name} teslimi`, `${who(w, o.who)?.title ?? "Biri"} · ${o.done >= o.need ? "bitti, teslim et" : `yüzde ${Math.round((o.done / o.need) * 100)}`}`, { heavy: o.done < o.need && o.due - m < DAY });
  const h = p.house;
  if (h.call) add("kapi", Math.max(m, h.call.at), h.call.k === "yemek" ? "pisir" : "hayat", h.call.k === "yemek" ? "Yemek kapıda" : "Şükran Hanım temizliğe geliyor", h.call.k === "yemek" ? "Kurye Barış" : "iki saat sürer");
  for (const [id, q] of [["ev", { label: "evin", work: h.work, faults: h.faults, tenant: null }] as const, ...p.props.map((x) => [x.id, x] as const)]) {
    if (q.work) add(`tadilat:${id}`, m < q.work.from ? q.work.from : q.work.until, "hayat", m < q.work.from ? `Ustalar başlıyor · ${WORKS[q.work.k].name}` : `${WORKS[q.work.k].name} bitiyor`, q.label);
    for (const x of q.faults ?? []) if (x.by) add(`usta:${id}:${x.k}`, x.by, "hayat", "Usta geliyor", `${FAULTS[x.k].name} · ${q.label}`);
    if (q.tenant?.f.out) add(`cikis:${id}`, q.tenant.f.out, "anahtar", "Kiracın çıkıyor", `${q.label} · depozito ${tl(q.tenant.dep)}`);
  }
  const rents = p.props.reduce((v, x) => v + (x.tenant?.rent ?? 0), 0);
  if (rents) add("kiralar", first, "para", "Kiracıların kira günü", tl(rents));
  for (const i of p.elden.items) if (i.deal) add(`mal:${i.id}`, i.deal.by, "elden", `${who(w, i.deal.who)?.title ?? "Alıcı"} malını bekliyor`, tl(i.deal.price));
  if (f.deposit) add("vadeli", f.deposit.until, "atm", "Vadeli hesap doluyor", tl(f.deposit.amount));
  const on = p.love.stage === 3 ? p.love.plan?.on : null;
  if (on) add("dugun", on.m, "aile", MEETINGS[on.k].name, placeOf(w, on.k).name, { heavy: true });
  const fam = p.family;
  if (fam?.visit) add("misafirlik", m < fam.visit.from ? fam.visit.from : fam.visit.until, "aile", m < fam.visit.from ? "Memleketten geliyorlar" : "Memlekete dönüyorlar", "evde ol, kapı çalınca üzülmesinler");
  if (fam?.debt) add("evborcu", Math.max(m, fam.due), "para", "Eve borcunun günü", `${tl(fam.debt)} · faizsiz, dilsiz değil`, { heavy: m > fam.due });
  const feast = feastFrom(day);
  if (yurdu(w) === "tr" || ulkesi(evSemti(w)) === "tr") add("bayram", feast.day * DAY + hm(8), "takvim", feast.name, `${feast.days} gün · memlekette sofra kurulur`);
  if (p.ortak?.f.cik) add("ortak", p.ortak.f.cik, "hayat", "Ev arkadaşın çıkıyor", p.ortak.owed ? `borcu ${tl(p.ortak.owed)}` : "bir raf boşalacak");
  for (const q of kidDates(w, days)) add(q.id, q.m, "aile", q.title, q.note);
  for (const q of visits(w)) add(`kontrol:${q.k}`, Math.max(m, q.m), "saglik", `${q.name}: kontrol`, "Köşe Han, giriş kat");
  if (p.care?.talk) add("persembe", p.care.talk.next, "konus", "Nilgün Hanım", `Köşe Han, üçüncü kat · ${p.care.talk.n + 1}. görüşme`);
  if (p.love.expecting) add("bebek", p.love.expecting, "saglik", "Bebek bekleniyor", "aşağı yukarı");
  if (p.love.divorce) add("bosanma", p.love.divorce.until, "polis", "Boşanma davası", "karar günü", { heavy: true });
  if ((p.story.hasan?.f.meets ?? 0) > 0) add("toplanti", (day + ((3 - dowOf(m) + 7) % 7)) * DAY + hm(20) + (dowOf(m) === 3 && todOf(m) > hm(21, 30) ? 7 * DAY : 0), "konus", "Perşembe toplantısı", "muhtarlığın alt katı");
  if (!marketOpen(m) && ulkesi(burasi(w)) === "tr") add("pazar", (day + ((1 - dowOf(m) + 7) % 7) + (dowOf(m) === 1 && todOf(m) >= hm(18) ? 7 : 0)) * DAY + hm(7, 30), "tokluk", "Salı pazarı", "sabah tezgâhlara el lazım");
  return out.sort((a, b) => a.m - b.m || a.id.localeCompare(b.id));
}
