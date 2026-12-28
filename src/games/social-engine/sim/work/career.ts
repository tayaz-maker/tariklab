// A post with a wage: the card in the window, the interview, the trial, the working day and what comes up in it, pay day,
// leave, the next rung, and every way it can end. The posts are rows in world/work/jobs.ts and the moments in world/work/moments.ts;
// this reads them. The numbers follow the law as it stood in 2017: two months' trial (Labour Act, art. 15), notice by length
// of service (art. 17), fourteen days' leave after a year (art. 53), thirty days' gross wage a year on dismissal, and the
// unemployment fund's 600/900/1080 days. All chance here comes out of the second stream.
import { boyunPay } from "../body/govde.ts";
import type { Attr, Career, Look, Npc, Player, World } from "../../core/types.ts";
import { DAY, clockText, dateOf, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, pick2, rint2, rnd2 } from "../../core/rng.ts";
import { count, r2, tl } from "../../core/money.ts";
import { maasPayi } from "../../core/genelge.ts";
import { level } from "../../core/prices.ts";
import { atTime, dative, yerden } from "../../core/suffix.ts";
import { type Post, type Rung, POSTS, duyulan, havuz, isOf, postFrom, postOf } from "../../world/work/jobs.ts";
import { FIRST } from "../../world/district.ts";
import { DENKLIK } from "../../world/work/sgh.ts";
import { ANLAR, semtAdi } from "../../world/areas/index.ts";
import { oranin } from "../people/yerel.ts";
import { burasi, disarida, evSemti, ulkesi } from "../yer.ts";
import { FERRIES } from "../street/ferry.ts";
import { ANYWHERE, MOMENTS, type Moment } from "../../world/work/moments.ts";
import { classDo, examAct, examView, nextClass, okulDk, schoolAt, schoolCall, schoolDoor } from "./school.ts";
import { serviceAct, serviceCall, serviceDo, serviceView } from "./service.ts";
import { schoolOf } from "../../world/work/schools.ts";
import { ATTR_LABELS, train } from "../rpg.ts";
import { bump, inch } from "../stats.ts";
import { chanceOf } from "../people/story.ts";
import { airs, soil } from "../body/wear.ts";
import { earn } from "../money/finance.ts";
import { hold } from "../body/vice.ts";
import { keepsShopAt, nextOpening, shopAct, shopCall, shopView, tend } from "./shop.ts";
import { leaseAct, leaseView } from "../money/estate.ts";
import { doorAct, doorView } from "./orders.ts";
import { rumour } from "../people/gossip.ts";
import { hasNumber, oddDone, planOn, text } from "../phone.ts";
import { whenWord } from "../time/agenda.ts";
import { watch } from "../time/routine.ts";
import { familyAct, familyView, missed } from "../family/family.ts";
import { homeAct, homeView } from "../family/household.ts";
import { bodyAct, bodyView } from "../body/clinic.ts";
import { comersAct, comersView } from "../people/comers.ts";
import { heirAct, heirView } from "../family/heir.ts";
import { duesAct, duesView } from "../money/dues.ts";
import { raiseMonth, raised, wageLevel } from "../money/prices.ts";
import { kidAct, kidView } from "../family/child.ts";
import { attend, callNow, stepAct, stepView, weddingCall } from "../family/wedding.ts";
import { calmDay, dayAct, dayView, ownDay } from "../time/days.ts";
import { isHoliday } from "../../core/season.ts";
import { caperAct, caperView } from "../crime/caper.ts";
import { wardAct, wardView } from "../crime/jail.ts";
import { nizamAct, nizamOwn, nizamView } from "../crime/nizam.ts";
import { huyAct, huyCalm, huyOwn, huyView } from "../body/habit.ts";
import { canAct, canView } from "../body/fate.ts";
import { remembered } from "../people/echo.ts";
import { unAct, unOwn, unView } from "../street/fame.ts";
import { tasinAct, tasinView } from "../family/tasinma.ts";
import { kulupAct, kulupView } from "../play/kayip.ts";
import { mahAct, mahOwn, mahView, quarterCall, quarterDo, quarterStop } from "../street/quarter.ts";
import { HAL_LABELS, halAct, halCall, halDo, halOwn, halStop, halView } from "../body/hal.ts";
import { aksAct, aksCall, aksDo, aksLabel, aksOwn, aksStop, aksView } from "../play/aksam.ts";
import { cvPay } from "../play/oyun.ts";
import { disAct, disCall, disDo, disLabel, disOwn, disStop, disView } from "../play/dis.ts";
import { belgePay } from "../street/meclis.ts";
import { allHere } from "../../core/late.ts";
import { plUcret, zlotyde } from "../../core/para.ts";
import { IS } from "../../world/money/varsova.ts";
import { plTatil } from "../../world/work/sgh.ts";
import { GENC_ARTI, calisabilir, gencMi, mektup, plMaas, sozleri, sozu } from "../money/varsova.ts";
import { dilAdi, seviyeNo } from "../street/lehce.ts";
import { yurdu } from "../street/sinir.ts";

export { emptyCareer } from "../bare.ts";

// ---- who and where --------------------------------------------------------------------------------------------------------------
const npc = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);
export type Face = { name: string; look: Look; /** A child: shown from head to foot. */ kid?: boolean };
const face = (w: World, q: Post["boss"]): Face => {
  if (typeof q !== "string") return q;
  const n = npc(w, q)!;
  return { name: n.title, look: n.look };
};
export const bossOf = (w: World, post: Post): Face => face(w, post.boss);
export const mateOf = (w: World, post: Post): Face => face(w, post.mate);
const like = (w: World, q: Post["boss"], v: number): void => {
  const n = typeof q === "string" ? npc(w, q) : undefined;
  if (n) n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v));
};
const bits = (d: number): number => {
  let n = 0;
  for (let i = 0; i < 7; i++) n += (d >> i) & 1;
  return n;
};
export const rungOf = (c: Career): Rung => postOf(c.job!.post).rungs[c.job!.rung];
/** Whether a post is in Warsaw, where wages are złoty, the feasts are other ones and one has to be let work (sim/money/varsova.ts). */
const plde = (post: Pick<Post, "semt">): boolean => ulkesi(post.semt ?? FIRST) === "pl";
/** Whether a post is in a country that is not one's own; and whether one may be put on its books. */
const yabanci = (w: World, post: Pick<Post, "semt">): boolean => ulkesi(post.semt ?? FIRST) !== yurdu(w);
const izinli = (w: World, post: Pick<Post, "semt">): boolean => !yabanci(w, post) || calisabilir(w, minuteOf(w), ulkesi(post.semt ?? FIRST));
/** What a wage is worth here and now: the year and the district have their say in this one place. */
export const wageNow = (w: World, pay: number, post?: Post): number => {
  const m = minuteOf(w);
  if (post && plde(post)) return r2((pay * plUcret(m)) / zlotyde(m)); // in the net złoty of 2017
  return level() === 1 ? pay : r2(pay * wageLevel(m));
};
export const ageOf = (w: World): number => {
  const b = w.player.bio;
  return b.born === undefined ? b.age + Math.floor(dayOf(minuteOf(w)) / 365) : Math.floor((minuteOf(w) - b.born) / (365 * DAY));
};

// ---- vacancies -------------------------------------------------------------------------------------------------------------------
const month = (m: number): number => {
  const d = dateOf(m);
  return d.y * 12 + d.mo;
};
/** Which paper a trade thinks something of. */
const PAPER: Partial<Record<Post["way"], string>> = { buro: "ticaret", kamu: "kamu", saglik: "saglik", depo: "teknik" };
const papered = (p: Player, post: Post): boolean => p.school.docs.includes(post.id === "nalbur" ? "teknik" : PAPER[post.way] ?? "—");
/** A paper on the wall stands for part of the years that are asked for: one begins a rung higher with it, and the next comes sooner. */
const learnt = (p: Player, post: Post, rung: number): number => {
  const r = post.rungs[rung];
  return (papered(p, post) ? (rung === 1 || r.school === "kamu" ? 0 : 0.6) : 1) * (post.way === "zanaat" && p.school.docs.includes("usta") ? 0.65 : 1) * (r.school && p.school.level >= 3 ? 0.5 : 1);
};
/** What stands between the player and the lowest rung of a post, or null. */
export function lacks(w: World, post: Post, rung = 0): string | null {
  const p = w.player,
    c = p.career,
    r = post.rungs[rung];
  if (post.clean && p.law.sabika > 0) return "sabıka kaydı temiz olmalı";
  if (post.clean && p.law.trial) return "süren bir davan var";
  // a degree from abroad is one there; here it has to have been looked at first (sim/work/sgh.ts)
  if (r.school === "lisans" && p.school.level >= 3 && p.school.f.yabanci && !p.school.f.denk && !plde(post)) return DENKLIK.ister;
  if (r.school && !(r.school === "lisans" ? p.school.level >= 3 : p.school.docs.includes(r.school))) return { saglik: "sağlık kursu belgesi istiyor", ticaret: "muhasebe belgesi istiyor", lisans: "üniversite diploması istiyor", kamu: "kamu sınavı istiyor" }[r.school];
  if (p.service.st === "kacak" && !post.small && !plde(post)) return "askerlik belgesi istiyor";
  // the first rung needs two hands; from the second on one is spoken to
  if (rung > 0 && yabanci(w, post) && seviyeNo(w) < Math.min(3, rung)) return IS.dil.replace("{s}", ["", "A1", "A2", "B1"][Math.min(3, rung)]).replace("Lehçe", dilAdi(w));
  if (r.need && p.rpg.attr[r.need[0]] < r.need[1]) return `${ATTR_LABELS[r.need[0]][0]} ${r.need[1]} istiyor`;
  const weeks = Math.ceil(r.weeks * learnt(p, post, rung));
  if ((c.exp[post.way] ?? 0) < weeks) return `${weeks} hafta deneyim istiyor`;
  return null;
}
/** The rung one starts on: whoever has done it before does not begin with the broom. */
export function entryRung(w: World, post: Post): number {
  let best = 0;
  for (let i = 1; i < post.rungs.length; i++) if (!lacks(w, post, i)) best = i;
  if (papered(w.player, post)) return best;
  const held = Math.max(0, ...w.player.career.past.filter((q) => postOf(q.post).way === post.way).map((q) => q.rung));
  return Math.min(best, held);
}
/** How near a card is to hanging in the window this week: below nought it hangs. */
const near = (w: World, post: Post, m: number): number => {
  const week = Math.floor((dayOf(m) + 1) / 7),
    die = (k: number): number => hash(w.seed ^ hashStr(post.id), k, 17) * 100;
  return Math.min(die(week) - post.open, die(week - 1) - post.open * 0.5);
};
/** Those that ask a beginner for nothing. */
const PLAIN = POSTS.filter((q) => !q.clean && !q.rungs[0].need && !q.rungs[0].school && !q.rungs[0].weeks);
const refused = (w: World, post: Post, m: number): boolean => w.player.career.job?.post === post.id || (w.player.career.f[`ret:${post.id}`] ?? 0) > m;
/** Whether a card hangs in the window this week. Somebody is always looking for somebody: whoever has no post finds three of them
 *  in the thinnest week, and one of the three asks a beginner for nothing. */
export function vacant(w: World, post: Post, m = minuteOf(w)): boolean {
  if (refused(w, post, m)) return false;
  if (sozu(w, post.id)) return true; // it is kept
  const at = near(w, post, m);
  if (at < 0) return true;
  if (w.player.career.job) return false;
  if (post.semt) return false; // the three that are always to be had are Daramcık's
  const before = (list: Post[]): number => list.filter((q) => !refused(w, q, m) && near(w, q, m) < at).length;
  return before(POSTS) < 3 || (PLAIN.includes(post) && before(PLAIN) < 1);
}
export const vacancies = (w: World): Post[] => duyulan(burasi(w), (id) => !!w.player.done[`semt:${id}`]).filter((q) => vacant(w, q));
/** Where a post is, for whoever is somewhere else: "Kadıköy, otobüsle"; "" if it is round the corner. */
export const nerede = (id: string): string => {
  const q = postOf(id);
  return q.yol ? `${semtAdi(isOf(id)?.semt ?? FIRST)}, ${q.yol}` : q.ferry ? "vapurla" : "";
};

/** When whoever hires can see somebody: a working day and an hour that suit the place, and whoever is coming. */
function interviewAt(w: World, post: Post): number {
  const m = minuteOf(w),
    tod = post.ferry ? hm(10, 40) : post.id === "pavyon" ? hm(19) : post.id === "firin" ? hm(14) : post.id === "kamu" ? hm(14) : hm(10, 30);
  // somebody who already works, or sits in a classroom, is seen when they can come: late, early, or on their day off
  for (let d = dayOf(m) + 1; d < dayOf(m) + 9; d++)
    for (const t of [tod, hm(18, 45), hm(19, 30), hm(12, 30), hm(8), hm(20, 15)]) {
      const at = d * DAY + t;
      if ((post.days & (1 << ((d + 1) % 7)) || t !== tod) && !engaged(w, at - 40, at + 30)) return at;
    }
  return (dayOf(m) + 2) * DAY + tod;
}
/** Ask for the post: a time is agreed and goes into the agenda. */
export function apply(w: World, id: string, ref = ""): string {
  const p = w.player,
    c = p.career,
    post = isOf(id) && postOf(id),
    m = minuteOf(w);
  if (!post || post.uzakta || (!vacant(w, post) && !ref)) return "O kâğıt camdan inmiş; yer dolmuş.";
  if (c.job?.post === id) return "Zaten orada çalışıyorsun.";
  if (c.seek) return `Önce ${postOf(c.seek.post).at} görüşmen var: ${whenWord(w, c.seek.m)}.`;
  const why = lacks(w, post);
  if (why) return `Kâğıdın altında yazıyor: ${why}.`;
  const soz = sozu(w, id);
  if (soz) {
    if (!izinli(w, post)) return `${bossOf(w, post).name}: ${IS.soz}.`;
    delete p.ucus!.soz;
    return `${IS.basla} ${hire(w, post, Math.min(soz.rung, entryRung(w, post)), false)}`;
  }
  c.seek = { post: id, m: interviewAt(w, post), ref };
  p.done.basvuru = (p.done.basvuru ?? 0) + 1;
  return `${bossOf(w, post).name} seni ${whenWord(w, c.seek.m)} için bekliyor${post.yol ? `: ${post.name}, ${nerede(id)}` : post.ferry ? "; o saatte iskelede olacak" : `: ${post.name}`}. Üstüne başına bir bak.${m - (c.f.ipucu ?? -1e9) > 5 * DAY ? " Ajandana yazıldı." : ""}`;
}
export function withdraw(w: World): string {
  const c = w.player.career;
  if (!c.seek) return "Bekleyen bir görüşmen yok.";
  c.f[`ret:${c.seek.post}`] = minuteOf(w) + 7 * DAY;
  c.seek = null;
  return "Haber verdin, vazgeçtin. \"Peki, hayırlısı\" dediler.";
}

// ---- the working day --------------------------------------------------------------------------------------------------------------
/** A feast where the post is. */
const bayram = (post: Post, day: number): boolean => (plde(post) ? plTatil(day) : isHoliday(day));
/** Desks are empty on a holiday; an oven, a chemist and a ferry are not, and pay double for it. */
export const shutOn = (post: Post, day: number): boolean => (post.way === "buro" || post.way === "kamu" || post.way === "depo") && bayram(post, day);
export const worksOn = (c: Career, day: number): boolean => !!c.job && !!(postOf(c.job.post).days & (1 << ((day + 1) % 7))) && day >= c.job.away && !shutOn(postOf(c.job.post), day);
/** The start of the working day that is on now or comes next within `ahead` minutes, or 0. A night's work belongs to the evening it began. */
export function shiftAt(w: World, ahead = 60): number {
  const c = w.player.career;
  if (!c.job) return 0;
  const post = postOf(c.job.post),
    m = minuteOf(w),
    mins = (post.to - post.from + DAY) % DAY;
  for (const d of [dayOf(m) - 1, dayOf(m), dayOf(m) + 1]) {
    const at = d * DAY + post.from;
    if (c.job.day >= d || !worksOn(c, d)) continue;
    if (m >= at - ahead && m < at + Math.min(mins - 60, 150)) return at;
  }
  return 0;
}
/** The next working day's start, however far off. */
export function nextShift(w: World): number {
  const c = w.player.career;
  if (!c.job) return 0;
  const post = postOf(c.job.post),
    m = minuteOf(w);
  for (let d = dayOf(m); d < dayOf(m) + 40; d++) if (c.job.day < d && worksOn(c, d) && d * DAY + post.from + 90 > m) return d * DAY + post.from;
  return 0;
}
/** The next of all the things that have a door and an hour: an interview, a working day, a lesson, an examination, the day to leave. */
export function nextCall(w: World): { m: number; x: number; y: number } | null {
  const p = w.player,
    c = p.career,
    a = p.school.at,
    m = minuteOf(w),
    out: { m: number; x: number; y: number }[] = [],
    put = (at: number, q: { x: number; y: number }): void => void (at && at > m - 60 && out.push({ m: at, x: q.x, y: q.y }));
  if (c.seek) put(c.seek.m, postOf(c.seek.post));
  if (c.job) put(nextShift(w), postOf(c.job.post));
  if (a && !a.frozen) {
    const school = schoolOf(a.id), next = nextClass(w);
    put(a.exam - okulDk(school), schoolDoor(w, school, a.exam));
    if (next) put(next, schoolDoor(w, school, next));
  }
  if (p.service.st === "sevk") put(p.service.due, { x: 25.5, y: 28.5 });
  const shop = nextOpening(w),
    feast = weddingCall(w),
    room = allHere() ? quarterCall(w) : null,
    lesson = allHere() ? halCall(w) : null,
    out_ = allHere() ? aksCall(w) : null,
    cup = allHere() ? disCall(w) : null;
  if (shop) put(shop.m, shop);
  if (feast) put(feast.m, feast);
  if (room) put(room.m, room);
  if (lesson) put(lesson.m, lesson);
  if (out_) put(out_.m, out_);
  if (cup) put(cup.m, cup);
  return out.sort((x, y) => x.m - y.m)[0] ?? null;
}
/** Whether one is at a school that is in another quarter than Daramcık. */
const uzakOkul = (w: World): boolean => !!w.player.school.at && !!schoolOf(w.player.school.at.id).semt;
/** Where work, school, the army or whoever hires wants the player just now. */
export function workStop(w: World): { x: number; y: number; name: string; label: string; m: number } | null {
  const p = w.player,
    c = p.career,
    m = minuteOf(w);
  if (p.held || c.at) return null;
  if (disarida(w)) {
    // the other doors are in Daramcık; a university may be here, or be reached from here
    const ders = uzakOkul(w) ? schoolCall(w) : null;
    return ders?.k === "sinav" ? ders : (postStop(w, m) ?? ders);
  }
  const away = serviceCall(w),
    school = schoolCall(w);
  if (away) return away;
  if (callNow(w)) return weddingCall(w);
  if (school?.k === "sinav") return school;
  const post = postStop(w, m);
  if (!post) return school ?? (allHere() ? (quarterStop(w) ?? halStop(w) ?? aksStop(w) ?? disStop(w)) : null) ?? shopCall(w);
  return post;
}
const BIN = { vapurla: "Vapura bin", otobüsle: "Otobüse bin", metroyla: "Metroya bin" };
/** The door of whoever hires, or of the post one has, if it is time for it; from another quarter, the stop from which one gets there. */
function postStop(w: World, m: number): { x: number; y: number; name: string; label: string; m: number } | null {
  const c = w.player.career;
  if (c.seek && m >= c.seek.m - 45 && m <= c.seek.m + 25) {
    const post = postOf(c.seek.post);
    return post.uzakta ? null : { x: post.x, y: post.y, name: post.name, label: post.yol ? `${BIN[post.yol]}, görüşmeye git` : "Görüşmeye gir", m: c.seek.m };
  }
  const at = shiftAt(w, 45);
  if (!at) return null;
  const post = postOf(c.job!.post);
  return post.uzakta ? null : { x: post.x, y: post.y, name: post.name, label: post.ferry ? `${BIN[post.yol ?? "vapurla"]}, işe git` : "İşbaşı yap", m: post.yol === "vapurla" ? Math.max(at, dayOf(at) * DAY + FERRIES[0]) : at }; // (from an island one is there with the first boat)
}
/** At the door: report for work, or for the interview. */
export function workDo(w: World): string {
  const p = w.player,
    c = p.career,
    m = minuteOf(w),
    stop = workStop(w);
  if (!stop) return "";
  if (Math.hypot(p.x - stop.x, p.y - stop.y) > 2.2) return `${stop.name} burası değil.`;
  const own = !disarida(w);
  if (own && serviceCall(w)) return serviceDo(w);
  if (own && callNow(w)) return attend(w);
  const school = own || uzakOkul(w) ? schoolCall(w) : null;
  if (school && stop.label === school.label) return classDo(w);
  if (stop.label === "Dükkânı aç") return tend(w);
  if (["Toplantıya gir", "Misafirleri karşıla", "Yürü", "Kolları sıva", "Meclise gir"].includes(stop.label)) return quarterDo(w);
  if (HAL_LABELS.includes(stop.label)) return halDo(w);
  if (aksLabel(stop.label)) return aksDo(w);
  if (disLabel(stop.label)) return disDo(w);
  if (c.seek && m >= c.seek.m - 45 && m <= c.seek.m + 25) {
    if (m < c.seek.m - 20) return `Erken geldin; ${atTime(clockText(c.seek.m))} seni alacaklar.`;
    c.at = { k: "gorusme", id: c.seek.post, m, step: 0, score: m > c.seek.m + 8 ? -1 : 0 };
    return "";
  }
  const job = c.job!,
    post = postOf(job.post),
    late = m - stop.m,
    end = stop.m + ((post.to - post.from + DAY) % DAY);
  if (late < -30) return `Kapı daha açılmamış; ${atTime(clockText(stop.m))} başlıyor.`;
  if (p.energy < 12) return "Ayakta zor duruyorsun; bu hâlde içeri girme. Biraz soluklan.";
  // the ferry has gone: the next one, and an explanation
  if (post.ferry && late > 5 && late < 40) return `${{ vapurla: "Vapur", otobüsle: "Otobüs", metroyla: "Metro" }[post.yol ?? "vapurla"]} kalktı. Bir sonrakini bekle; ${post.yol ? "patrona" : "şefe"} de bir bahane bul.`;
  job.day = dayOf(stop.m);
  job.in = m;
  job.worked++;
  if (bayram(post, job.day)) c.f.tatil = (c.f.tatil ?? 0) + 1; // paid once more on the fifth
  c.exp[post.way] = r2((c.exp[post.way] ?? 0) + 1 / bits(post.days) + 0.0001);
  p.done.mesai = (p.done.mesai ?? 0) + 1;
  hold(w, "mesai", Math.max(30, end - m));
  c.next = rnd2(w) < 0.24 ? m + rint2(w, 50, Math.max(60, end - m - 70)) : 0;
  const a = airs(p, m);
  let said = `${post.name}: ${pick2(w, post.id === "pavyon" ? ["yakanı düzelttin, kapıya geçtin", "ışıklar yandı, kapı senin"] : post.yol ? [`${post.yol} vardın, kapı açılmıştı`, "yol bitti, iş başladı"] : post.ferry ? ["vapur seni de aldı", "yerin cam kenarı, iş karşıda"] : ["önlüğünü taktın", "günaydın dedin, işe koyuldun", "ceketi astın, başladın"])}.`;
  if (late > 10) {
    rate(c, -3 - (late > 40 ? 3 : 0));
    said = `${late} dakika geç kaldın. ${bossOf(w, post).name} saate baktı, sana baktı, bir daha saate baktı.`;
    job.lates = (job.lates ?? 0) + 1;
  } else rate(c, 1);
  if (post.smart && a.kir >= 60) {
    rate(c, -1.5);
    said += " Üstün başın için bir şey demedi; demesine gerek yoktu.";
  }
  if (p.stats.moral < 25) rate(c, -1);
  return said;
}
/** The boss's opinion moves less the higher it already is. */
function rate(c: Career, v: number): void {
  const j = c.job;
  if (j) j.note = Math.max(0, Math.min(100, j.note + (v > 0 ? v * (1 - j.note / 118) : v)));
}
/** The day's work is done. */
export function workOver(w: World): string {
  const p = w.player,
    c = p.career,
    job = c.job;
  if (c.at) momentAct(w, quietWay(w));
  if (!job || !p.career.job) return "Mesai bitti.";
  const post = postOf(job.post);
  p.energy = Math.max(5, p.energy - post.tired);
  if (post.eats) p.hunger = Math.max(0, p.hunger - 40);
  else p.hunger = Math.min(100, p.hunger + 14);
  // whoever is learning the trade learns it here
  if (p.school.at && schoolOf(p.school.at.id).trade?.includes(post.id)) p.school.at.steps = r2(p.school.at.steps + (job.note >= 40 ? 1 : 0.6));
  soil(p, post.way === "zanaat" || post.way === "kamu" || post.way === "depo" ? 8 : 3);
  // a day's work teaches what the chair above asks for, and after that what the trade itself teaches
  const want = post.rungs[job.rung + 1]?.need;
  train(w, want && p.rpg.attr[want[0]] < want[1] ? want[0] : WORK_ATTR[post.way], 6);
  bump(p, "moral", job.note >= 60 ? 0.6 : job.note < 35 ? -1.5 : -0.2);
  inch(p, "taninirlik", 0.12, 40);
  job.in = 0;
  oddDone(w, 3); // whoever has done a day's work does not do another beside it
  const tip = post.id === "lokanta" ? rint2(w, 4, 11) : post.id === "pavyon" ? rint2(w, 3, 9) : 0;
  if (tip) {
    p.money = r2(p.money + tip);
    watch.purse?.("maaş", tip);
  }
  return `Mesai bitti${tip ? `; cebinde ${tl(tip)} bahşiş` : ""}. ${job.note >= 75 ? `${bossOf(w, post).name} çıkarken omzuna dokundu.` : job.note < 30 ? `${bossOf(w, post).name} selamını almadı.` : post.yol ? "Dönüş yolunda gözlerin kapandı." : post.ferry ? "Dönüş vapurunda gözlerin kapandı." : "Kapı arkandan kapandı."}`;
}
/** A day at work that is only told of (sim/time/years.ts): in at the bell, out at the bell. */
export function shiftOnPaper(w: World): void {
  const c = w.player.career,
    j = c.job,
    day = dayOf(minuteOf(w));
  if (!j || j.day >= day || !worksOn(c, day)) return;
  const post = postOf(j.post);
  j.day = day;
  j.worked++;
  if (bayram(post, day)) c.f.tatil = (c.f.tatil ?? 0) + 1;
  c.exp[post.way] = r2((c.exp[post.way] ?? 0) + 1 / bits(post.days) + 0.0001);
  w.player.done.mesai = (w.player.done.mesai ?? 0) + 1;
  rate(c, 1.1);
  workOver(w);
}
/** An empty chair, or the first month of a year: what is asked at work even of somebody who lets the year go by. */
export function risesOnPaper(w: World): void {
  const c = w.player.career,
    m = minuteOf(w);
  if (!c.job || c.job.day !== dayOf(m)) return;
  if (hash(w.seed, dayOf(m), 6141) < 0.2 && mayRise(w)) c.at = { k: "terfi", id: c.job.post, m };
  else if (c.f.zamYaz) {
    c.f.zamYaz = 0;
    c.f.zam = dateOf(m).y;
    c.at = { k: "zam", id: c.job.post, m };
  }
}
const WORK_ATTR: Record<Post["way"], Attr> = { hizmet: "karizma", zanaat: "beden", buro: "zihin", market: "karizma", guvenlik: "beden", kamu: "irade", saglik: "zihin", depo: "beden", cagri: "irade" };

// ---- what comes up -------------------------------------------------------------------------------------------------------------------
/** Months in which a thing can come up at all, where that matters. */
const WHEN: Record<string, number[]> = { kar: [12, 1, 2], sicaklik: [6, 7, 8, 9], sicak: [5, 6], kuyruk: [11, 12, 1, 2] };
function choose(w: World): Moment {
  const p = w.player,
    c = p.career,
    d = dateOf(minuteOf(w)),
    day = dayOf(minuteOf(w)),
    fits = (q: Moment): boolean => (!WHEN[q.id] || WHEN[q.id].includes(d.mo)) && (q.id !== "avans" || (p.money + p.fin.bank < 180 && d.d >= 12 && !c.f.avans)) && (q.id !== "gecikme" || d.d >= 20),
    list = [...(MOMENTS[c.job!.post] ?? ANLAR[c.job!.post] ?? []), ...ANYWHERE].filter(fits),
    fresh = list.filter((q) => day - (c.f[`an:${c.job!.post}:${q.id}`] ?? -99) > 45);
  return pick2(w, fresh.length ? fresh : list);
}
export type WayOut = { id: string; label: string; check?: [Attr, number]; chance?: number; /** How likely one lives through it by this way (sim/body/fate.ts). */ sans?: number; /** It takes one away for days, brings somebody to stay, or costs more than small change: nobody but the player says yes to that. */ far?: boolean; /** It is done with a finger and not with dice, and this is how long (ui/body/yuzles.ts). */ oyun?: string };
export type View = { k: string; title: string; who: Face; text: string; ways: WayOut[]; /** Somebody else's words, in their own language, and out of which book. */ soz?: { t: string; dil: string; eser: string }; /** How far things have gone: what, how much of it, and in which colour. */ bars?: [string, number, string?][] };
/** What has come up, laid out for whoever has to answer it. */
/** The way out of a question whose every answer costs what one has not got: nobody is ever left standing before a page without a button. */
const GEC = "gec-";
export function momentView(w: World): View | null {
  const q = askedView(w), v = q && w.place ? { ...q, text: oranin(w, q.text), ways: q.ways.map((y) => ({ ...y, label: oranin(w, y.label) })) } : q;
  return v && !v.ways.length ? { ...v, ways: [{ id: GEC, label: "Boş ver, geç" }] } : v;
}
function askedView(w: World): View | null {
  const p = w.player,
    c = p.career,
    at = c.at;
  if (!at) return null;
  if (at.k === "isbasi") return caperView(w);
  if (at.k === "icerde") return wardView(w);
  if (at.k === "nizam") return nizamView(w);
  if (at.k === "huy") return huyView(w);
  if (at.k === "can") return canView(w);
  if (at.k === "un") return unView(w);
  if (at.k === "mah") return mahView(w);
  if (at.k === "tasin") return tasinView(w);
  if (at.k === "kulup") return kulupView(w);
  if (at.k === "hal") return halView(w);
  if (at.k === "aks") return aksView(w);
  if (at.k === "dis") return disView(w);
  if (at.k === "sinav") return examView(w);
  if (at.k === "asker") return serviceView(w);
  if (at.k === "dukkan") return shopView(w);
  if (at.k === "kiraci") return leaseView(w);
  if (at.k === "kapi") return doorView(w);
  if (at.k === "para") return duesView(w);
  if (at.k === "takvim") return dayView(w);
  if (at.k === "aile") return at.id === "ara" || at.id === "kal" ? familyView(w) : at.id === "dugun" ? stepView(w) : at.id === "cocuk" ? kidView(w) : at.id === "beden" ? bodyView(w) : at.id === "mahalle" ? comersView(w) : at.id === "son" || at.id === "yas" ? heirView(w) : homeView(w);
  const post = postOf(at.id),
    boss = bossOf(w, post),
    way = (id: string, label: string, check?: [Attr, number]): WayOut => ({ id, label, ...(check ? { check, chance: chanceOf(p, { attr: check[0], diff: check[1] }) } : {}) });
  if (at.k === "gorusme") return { k: at.k, title: `Görüşme · ${post.name}`, who: boss, ...question(w, post, at.step ?? 0, way) };
  if (at.k === "terfi") {
    const up = post.rungs[c.job!.rung + 1];
    return {
      k: at.k, title: "Boş koltuk", who: boss,
      text: `"${up.title} lazım. Ya sen ya ${mateOf(w, post).name}." ${boss.name} ikinize de aynı çayı söyledi. Maaşı ${tl(wageNow(w, up.pay, post))}.`,
      ways: [way("iste", "\"O koltuk benim işim\"", [up.need?.[0] ?? "karizma", 4 + c.job!.rung]), way("anlat", "Bugüne kadar yaptıklarını say", ["zihin", 5 + c.job!.rung]), way("cekil", `"Önce ${mateOf(w, post).name}"`)],
    };
  }
  if (at.k === "zam") return { k: at.k, title: level() === 1 ? "Yeni yıl, eski maaş" : "Yeni yıl, yeni rakam", who: boss, text: level() === 1 ? `Ocak. ${boss.name} takvimi değiştirirken seni gördü, takvimle ilgilenmeye devam etti.` : `Ocak. ${boss.name} yeni rakamı söylerken takvime baktı. "Düzeltme" dedi buna. Zam demedi; kelime de pahalı.`, ways: [way("iste", "Zam iste", ["karizma", 4]), way("sus", "Yılbaşını kutla, çık")] };
  const q = [...(MOMENTS[at.id] ?? ANLAR[at.id] ?? []), ...ANYWHERE].find((x) => x.id === at.what)!;
  return { k: at.k, title: post.name, who: boss, text: q.text.replaceAll("{mate}", mateOf(w, post).name).replaceAll("Patron", boss.name), ways: q.ways.map((x, i) => way(String(i), x[0], x[1] ?? undefined)) };
}
type Maker = (id: string, label: string, check?: [Attr, number]) => WayOut;
function question(w: World, post: Post, step: number, way: Maker): { text: string; ways: WayOut[] } {
  const c = w.player.career,
    weeks = Math.floor(c.exp[post.way] ?? 0),
    last = c.past.at(-1),
    boss = bossOf(w, post).name;
  if (step === 0) return { text: `${boss} ${airs(w.player, minuteOf(w)).kir >= 60 ? "üstüne başına baktı, bir şey demedi, sandalyeyi yine de gösterdi" : "yer gösterdi"}. "Anlat bakalım, kimsin, necisin?"`, ways: [way("duz", "Kısaca, düzgünce anlat", ["karizma", 3]), way("sus", "\"İş arıyorum, çalışırım\""), way("suslu", "Hayatını biraz süsle", ["maske", 4])] };
  if (step === 1) return { text: `"Bu işi daha önce yaptın mı?"`, ways: [...(weeks >= 3 ? [way("evet", `"Yaptım, ${weeks} hafta"`)] : []), way("ogren", "\"Yapmadım. Öğrenirim\"", ["irade", 3]), ...(weeks < 3 ? [way("yalan", "\"Yıllarca yaptım\"", ["maske", 4])] : [])] };
  if (step === 2 && last?.why === "kovuldu") return { text: `"${postOf(last.post).name}… Oradan niye ayrıldın?" Cevabı biliyor gibi sordu.`, ways: [way("itiraf", "\"Kovuldum. Haklılardı\"", ["karizma", 4]), way("sucla", "\"Patronla anlaşamadık\""), way("sakla", "\"Orayı hiç bilmem\"", ["maske", 5])] };
  if (step === 2) return { text: `"Peki neden burası?"`, ways: [way("yakin", post.yol ? "\"Bu semti seviyorum\"" : post.ferry ? "\"Vapuru seviyorum\"" : "\"Mahalledenim, yürüyerek gelirim\""), way("para", "\"Kira ayın birinde\"", ["sokak", 3]), way("ovgu", "\"Burayı hep beğenirdim\"", ["karizma", 4])] };
  const r = post.rungs[c.at!.rung ?? 0], ay = wageNow(w, r.pay, post);
  if (!izinli(w, post)) {
    const S = sozleri(ulkesi(post.semt ?? FIRST));
    return {
      text: `"${r.title}. Ayda ${tl(ay)}, ayın beşinde. ${S.teklif}`,
      ways: [way("mektup", S.mektup), ...(post.small ? [{ ...way("elden", S.kacak.replace("{n}", tl(Math.round(ay * OFF_BOOK)))), far: true }] : []), way("yok", "\"Düşünmem lazım\"")],
    };
  }
  return {
    text: `"${r.title}. Ayda ${tl(ay)}, ayın beşinde. İki ay birbirimizi deneriz."${post.small ? " Sonra sesini alçalttı: \"Sigortasız olursa elden, biraz fazla veririm.\"" : ""}`,
    ways: [way("kabul", "\"Yarın buradayım\""), ...(post.small ? [way("elden", `Sigortasız, elden ${tl(Math.round(ay * OFF_BOOK))}`)] : []), way("yok", "\"Düşünmem lazım\"")],
  };
}
/** Work off the books: a little more in the hand, and nothing behind it. */
export const OFF_BOOK = 1.12;
/** The way taken by whoever would rather have no trouble: the first that is not rolled for. */
/** What nobody else can answer for, however much has been left to the character: a name, a school, a judge, a suitcase, a secret, a step towards
 *  a wedding, a sign from the body that has no name yet; a telephone that rings on the wrong day, an empty half of a bed, a last season. */
const OWN = new Set(["isim", "izin", "okul", "yol", "velayet", "cubuk", "vasiyet", "dustu", "son", "yas", "es", "is"]);
export const ownToAnswer = (at: NonNullable<Career["at"]>): boolean => {
  const l = (at.what ?? "").split(":");
  if (at.k === "para") return at.id === "ihtiyac";
  if (at.k === "takvim") return ownDay(at.id);
  if (at.k === "isbasi" || at.k === "can") return true;
  if (at.k === "nizam") return nizamOwn(at);
  if (at.k === "huy") return huyOwn(at);
  if (at.k === "un") return unOwn(at);
  if (at.k === "mah") return mahOwn(at);
  if (at.k === "hal") return halOwn(at);
  if (at.k === "aks") return aksOwn(at);
  if (at.k === "dis") return disOwn(at);
  return at.k === "aile" && (at.id === "dugun" || at.id === "sir" || ((at.id === "cocuk" || at.id === "beden" || at.id === "mahalle" || at.id === "son" || at.id === "yas") && (OWN.has(l[0]) || (at.id === "cocuk" && OWN.has(l[1])))));
};
export function quietWay(w: World): string {
  const v = momentView(w);
  return v ? ((v.k === "takvim" ? calmDay(w) : v.k === "isbasi" ? (v.ways.some((q) => q.id === "cik") ? "cik" : null) : v.k === "huy" ? huyCalm(w) : null) ?? (v.ways.find((q) => !q.check && !q.far) ?? v.ways[v.ways.length - 1]).id) : "";
}
/** The way that suits the player best: a roll that will most likely come off, or else the quiet one. */
export function bestWay(w: World): string {
  const v = momentView(w);
  if (!v) return "";
  const c = w.player.career.at!,
    sure = v.ways.filter((q) => (q.chance ?? 0) >= (c.k === "an" || c.k === "dukkan" || c.k === "kiraci" || c.k === "aile" || c.k === "para" || c.k === "takvim" || c.k === "nizam" || c.k === "huy" || c.k === "un" || c.k === "mah" || c.k === "hal" || c.k === "aks" || c.k === "dis" || c.k === "kulup" ? 0.62 : 0.3) && !(q.check?.[0] === "maske")).sort((a, b) => b.chance! - a.chance!)[0];
  if (v.k === "terfi") return v.ways.filter((q) => q.check).sort((a, b) => b.chance! - a.chance!)[0].id;
  const calm = v.k === "takvim" ? calmDay(w) : v.k === "huy" ? huyCalm(w) : null;
  if (calm) return calm;
  return (sure ?? v.ways.find((q) => !q.check && !q.far) ?? v.ways.find((q) => !q.check) ?? v.ways[0]).id;
}
/** Leave behind what a way out leaves behind. */
function weigh(w: World, fx: string): void {
  const p = w.player,
    c = p.career,
    post = postOf(c.at!.id);
  for (const q of fx.split(" ")) {
    const v = Number(q.slice(1));
    if (!v) continue;
    if (q[0] === "n") rate(c, v);
    else if (q[0] === "b") like(w, post.boss, v);
    else if (q[0] === "a") {
      like(w, post.mate, v);
      c.job!.mate = Math.max(-40, Math.min(60, (c.job!.mate ?? 0) + v));
    } else if (q[0] === "m") bump(p, "moral", v);
    else if (q[0] === "i") bump(p, "itibar", v * 0.5);
    else if (q[0] === "e") p.energy = Math.max(4, p.energy + v);
    else if (q[0] === "p") {
      const by = v < 0 ? -Math.min(p.money, -v) : v;
      p.money = r2(p.money + by);
      watch.purse?.(v < 0 ? "giden" : "maaş", by);
    }
  }
}
/** Answer what has come up. Returns what came of it. */
export const momentAct = (w: World, id: string): string => oranin(w, momentDone(w, id));
function momentDone(w: World, id: string): string {
  const p = w.player,
    c = p.career,
    at = c.at,
    v = momentView(w),
    o = v?.ways.find((q) => q.id === id);
  if (!at || !v || !o) return "";
  if (id === GEC) {
    c.at = null;
    return "Cebin yetmedi. Bu seferlik öyle kaldı.";
  }
  if (at.k === "isbasi") return caperAct(w, id);
  const ok = !o.check || rnd2(w) < o.chance!;
  if (o.check) train(w, o.check[0], ok ? 6 : 3);
  const cast = o.check ? `🎲 ${ATTR_LABELS[o.check[0]][0]}: ${ok ? "tuttu" : "tutmadı"}. ` : "";
  remembered(w, at, id, ok);
  if (at.k === "icerde") return cast + wardAct(w, id, ok);
  if (at.k === "nizam") return cast + nizamAct(w, id, ok);
  if (at.k === "huy") return cast + huyAct(w, id, ok);
  if (at.k === "can") return canAct(w, id);
  if (at.k === "un") return cast + unAct(w, id, ok);
  if (at.k === "mah") return cast + mahAct(w, id, ok);
  if (at.k === "tasin") return cast + tasinAct(w, id, ok);
  if (at.k === "kulup") return cast + kulupAct(w, id, ok);
  if (at.k === "hal") return cast + halAct(w, id, ok);
  if (at.k === "aks") return cast + aksAct(w, id, ok);
  if (at.k === "dis") return cast + disAct(w, id, ok);
  if (at.k === "sinav") return cast + examAct(w, id, ok);
  if (at.k === "asker") return cast + serviceAct(w, id, ok);
  if (at.k === "dukkan") return cast + shopAct(w, id, ok);
  if (at.k === "kiraci") return cast + leaseAct(w, id, ok);
  if (at.k === "kapi") return cast + doorAct(w, id);
  if (at.k === "para") return cast + duesAct(w, id, ok);
  if (at.k === "takvim") return cast + dayAct(w, id, ok);
  if (at.k === "aile") return cast + (at.id === "ara" || at.id === "kal" ? familyAct(w, id, ok) : at.id === "dugun" ? stepAct(w, id, ok) : at.id === "cocuk" ? kidAct(w, id, ok) : at.id === "beden" ? bodyAct(w, id, ok) : at.id === "mahalle" ? comersAct(w, id, ok) : at.id === "son" || at.id === "yas" ? heirAct(w, id) : homeAct(w, id, ok));
  if (at.k === "gorusme") return cast + answerBoss(w, at, id, ok);
  c.at = null;
  if (at.k === "terfi") return cast + chair(w, id, ok);
  if (at.k === "zam") {
    if (id !== "iste") return level() === 1 ? "Kutladın. Maaşın yıl boyu aynı kaldı; o da seni kutladı." : "Kutladın. Rakam ocakta ne dediyse o kaldı; o da seni kutladı.";
    if (!ok) return `${cast}"Bir bakalım" dedi. Bakan olmadı.`;
    // six in a hundred; or, once wages have run away from it, half of the way to what the post is advertised at
    const j = c.job!,
      was = j.pay;
    j.pay = r2(Math.max(was * 1.06, (was + wageNow(w, postOf(j.post).rungs[j.rung].pay, postOf(j.post))) / 2));
    return `${cast}"Yüzde ${count(Math.round((j.pay / was - 1) * 100))}" dedi, "kimseye söyleme." Maaşın ${tl(j.pay)} oldu. {mate} aynı akşam öğrendi.`.replace("{mate}", mateOf(w, postOf(c.job!.post)).name);
  }
  const q = [...(MOMENTS[at.id] ?? ANLAR[at.id] ?? []), ...ANYWHERE].find((x) => x.id === at.what)!,
    way = q.ways[Number(id)];
  c.at = at; // whose moment it was
  weigh(w, ok ? way[3] : way[5] ?? "");
  c.at = null;
  if (q.id === "avans" && Number(id) === 0 && ok) c.f.avans = 200;
  p.done.an = (p.done.an ?? 0) + 1;
  const boss = v.who.name;
  return cast + (ok ? way[2] : way[4] ?? way[2]).replaceAll("{mate}", mateOf(w, postOf(at.id)).name).replaceAll("Patron", boss);
}
function answerBoss(w: World, at: NonNullable<Career["at"]>, id: string, ok: boolean): string {
  const p = w.player,
    c = p.career,
    post = postOf(at.id),
    boss = bossOf(w, post).name;
  if (at.step === 3) {
    c.at = null;
    c.seek = null;
    if (id === "yok") {
      c.f[`ret:${post.id}`] = minuteOf(w) + 10 * DAY;
      return `"Düşün" dedi ${boss}. "Ama kâğıt camda durur, ben de durmam."`;
    }
    if (id === "mektup") return mektup(w, post.id, at.rung ?? 0);
    return hire(w, post, at.rung ?? 0, id === "elden");
  }
  const by = id === "sus" || id === "sucla" || id === "yakin" ? (id === "yakin" ? 1 : 0) : id === "evet" ? 2 : ok ? (id === "yalan" || id === "suslu" || id === "sakla" ? 2 : 1.5) : id === "yalan" || id === "sakla" ? -2 : id === "suslu" ? -1 : 0;
  if ((id === "yalan" || id === "sakla") && ok) c.f.yalan = minuteOf(w);
  at.score = (at.score ?? 0) + by;
  at.step = (at.step ?? 0) + 1;
  const said = by >= 1.5 ? "Başını salladı, bir şey yazdı." : by > 0 ? "\"Hım\" dedi." : by === 0 ? "Kaleme baktı." : "Kalemi bıraktı.";
  if (at.step < 3) return said;
  const n = typeof post.boss === "string" ? npc(w, post.boss) : undefined,
    sum = at.score + (c.seek?.ref ? 2 : 0) + (belgePay(w) ? 1 : 0) + cvPay(w) + (p.stats.itibar >= 40 ? 1 : 0) + ((n?.rel.player ?? 0) >= 20 ? 1 : 0) + (airs(p, minuteOf(w)).kir >= 60 && post.smart ? -1.5 : 0) - (post.smart && boyunPay(p) ? 1 : 0);
  if (sum >= (post.open >= 50 ? 1 : 2)) {
    at.rung = entryRung(w, post);
    return `${said} Sonra gülümsedi.`;
  }
  c.at = null;
  c.seek = null;
  c.f[`ret:${post.id}`] = minuteOf(w) + 21 * DAY;
  bump(p, "moral", -4);
  return `${said} "Biz seni ararız." Aramayacaklarını ikiniz de biliyorsunuz.`;
}

// ---- taken on, moved up, let go --------------------------------------------------------------------------------------------------
export function hire(w: World, post: Post, rung: number, off: boolean): string {
  const p = w.player,
    c = p.career,
    m = minuteOf(w);
  if (c.job) close(w, "istifa");
  c.job = { post: post.id, rung, m, up: m, trial: m + 60 * DAY, note: 50, off, pay: r2(wageNow(w, post.rungs[rung].pay, post)), day: dayOf(m), in: 0, miss: 0, worked: 0, since: dayOf(m), leave: 0, away: 0, mate: 0, ...(level() === 1 ? {} : { lev: level() }) };
  p.done.isegiris = (p.done.isegiris ?? 0) + 1;
  if (!off && !c.first) c.first = m;
  c.dole = null;
  c.f.issiz = 0;
  bump(p, "moral", 6);
  like(w, post.boss, 4);
  // the day is set by it from now on
  if (c.f.kalk === undefined) Object.assign(c.f, { kalk: p.routine.wake, yat: p.routine.bed });
  const home = postFrom(evSemti(w), post.id); // the day is reckoned from one's own door
  Object.assign(p.routine.work, { k: "isim", from: home.from, to: home.to, days: home.days });
  Object.assign(p.routine, hoursFor(home, p.routine));
  w.feed.push({ m, text: `${p.name} ${post.at} işe başlıyor.` });
  return `"${whenWord(w, nextShift(w)).replace(/^./, (q) => q.toLocaleUpperCase("tr"))}" dedi ${bossOf(w, post).name}, elini uzattı. Artık ${post.rungs[rung].title.toLocaleLowerCase("tr")}sın${off ? "; sigortan yok" : ""}.`.replace(/([aıoueiöü])([^aıoueiöü]*)sın([;.])/, (_q, v: string, s: string, e: string) => `${v}${s}${{ a: "sın", ı: "sın", o: "sun", u: "sun", e: "sin", i: "sin", ö: "sün", ü: "sün" }[v]}${e}`);
}
/** Up in time for the post, and in bed after it: the hours of somebody who has it. */
export function hoursFor(post: Post, r: { wake: number; bed: number }): { wake: number; bed: number } {
  if (post.to < post.from) return { wake: Math.max(r.wake, hm(10, 30)), bed: hm(3) }; // a night's work is slept off in the morning
  return { wake: post.from < r.wake + 60 ? Math.max(hm(5), post.from - 75) : r.wake, bed: r.bed };
}
/** Whether the chair above is empty this month, and the player could sit in it. */
export function mayRise(w: World): boolean {
  const c = w.player.career,
    j = c.job;
  if (!j) return false;
  const post = postOf(j.post),
    m = minuteOf(w);
  return !!post.rungs[j.rung + 1] && m > j.trial && j.note >= 70 && !lacks(w, post, j.rung + 1) && (c.f.terfi ?? 0) <= month(m) && hash(w.seed ^ hashStr(post.id), month(m), 5) < 0.5;
}
function chair(w: World, id: string, ok: boolean): string {
  const c = w.player.career,
    j = c.job!,
    post = postOf(j.post),
    mate = mateOf(w, post).name;
  if (id === "cekil") {
    c.f.terfi = month(minuteOf(w)) + 4;
    like(w, post.mate, 10);
    j.mate = (j.mate ?? 0) + 15;
    return `${mate} sana baktı, bir şey diyemedi. Ertesi gün masanda iki simit vardı, biri ısırılmış.`;
  }
  if (!ok) {
    c.f.terfi = month(minuteOf(w)) + 2;
    bump(w.player, "moral", -5);
    return `Koltuk ${dative(mate)} gitti. ${bossOf(w, post).name} "Sıra sende" dedi; sıranın uzunluğunu söylemedi.`;
  }
  j.rung++;
  j.up = minuteOf(w);
  const more = r2(wageNow(w, post.rungs[j.rung].pay, post));
  if (more > j.pay) {
    j.pay = more;
    if (level() !== 1) j.lev = level();
  }
  w.player.done.terfi = (w.player.done.terfi ?? 0) + 1;
  bump(w.player, "moral", 10);
  inch(w.player, "itibar", 3, 80);
  like(w, post.mate, -6);
  w.feed.push({ m: minuteOf(w), text: `${w.player.name} ${post.at} terfi etti: ${post.rungs[j.rung].title}.` });
  return `"${post.rungs[j.rung].title}" dedi ${bossOf(w, post).name}, tadına bakar gibi. Maaşın ${tl(j.pay)}. ${mate} elini sıktı, biraz uzun, biraz sert.`;
}
const GROSS = 1.4;
/** How long somebody has been in the post, in years. */
const years = (w: World): number => (minuteOf(w) - w.player.career.job!.m) / (365 * DAY);
/** What is owed on being sent away through no fault: notice by length of service, and a month's gross for every full year. */
export function severance(w: World): { notice: number; years: number; kidem: number; sum: number } {
  const j = w.player.career.job!,
    months = (minuteOf(w) - j.m) / (30.4 * DAY),
    weeks = months < 6 ? 2 : months < 18 ? 4 : months < 36 ? 6 : 8,
    full = Math.floor(years(w)),
    notice = j.off || minuteOf(w) < j.trial ? 0 : Math.round((j.pay / 4.33) * weeks),
    // there it is a month's wage under two years, two under eight, three after that, for whoever is sent away through no fault
    kidem = j.off ? 0 : plde(postOf(j.post)) ? (minuteOf(w) < j.trial ? 0 : Math.round(j.pay * GROSS * (full < 2 ? 1 : full < 8 ? 2 : 3))) : Math.round(full * j.pay * GROSS);
  return { notice, years: full, kidem, sum: notice + kidem };
}
/** The end of a post, whichever way it came. Wages for the days worked are paid out. */
function close(w: World, why: "istifa" | "kovuldu" | "cikarildi" | "deneme" | "emekli" | "asker"): number {
  const p = w.player,
    c = p.career,
    j = c.job!,
    post = postOf(j.post),
    m = minuteOf(w),
    due = payFor(w),
    extra = why === "cikarildi" || (why === "emekli" && years(w) >= 1) ? severance(w).sum : why === "asker" ? severance(w).kidem : 0;
  c.past.push({ post: j.post, rung: j.rung, from: j.m, to: m, why });
  if (c.past.length > 8) c.past.shift();
  if (why === "cikarildi" && !j.off && !plde(post) && m - j.m >= 120 * DAY && c.days >= 600) c.f.issiz = m + 30 * DAY;
  if (why === "cikarildi" || why === "kovuldu" || why === "istifa") c.f[`ret:${j.post}`] = m + (why === "kovuldu" ? 180 : 45) * DAY;
  c.job = null;
  c.at = null;
  c.next = 0;
  if (p.held === "mesai") {
    p.held = null;
    p.sleepUntil = 0;
  }
  if (p.routine.work.k === "isim") Object.assign(p.routine.work, p.shop ? { from: p.shop.open[0], to: p.shop.open[1], days: p.shop.days } : { k: "cikar", from: hm(9), to: hm(17), days: 0b0111111 });
  if (c.f.kalk !== undefined) {
    Object.assign(p.routine, { wake: c.f.kalk, bed: c.f.yat });
    delete c.f.kalk;
    delete c.f.yat;
  }
  if (why === "kovuldu") {
    like(w, post.boss, -10);
    bump(p, "itibar", -2);
    bump(p, "moral", -8);
    rumour(w, "is", "sen", `${p.name} ${post.at} kovulmuş. "${j.miss >= 3 ? "Üç gün gelmemiş" : post.clean && p.law.sabika > 0 ? "Sabıkası çıkmış" : "Geçinememişler"}" diyorlar.`, -4);
  } else if (why === "istifa") like(w, post.boss, -3);
  const sum = r2(due + extra);
  if (sum > 0) {
    const got = earn(w, sum);
    p.money = r2(p.money + got);
    watch.purse?.("maaş", got);
  }
  return sum;
}
/** The end of a post for a reason that is nobody's fault (sim/work/service.ts). */
export const closeFor = (w: World, why: "asker"): number => close(w, why);
/** Work off the books made right by asking. The better one is thought of, the likelier. */
export function askBooks(w: World): string {
  const p = w.player,
    c = p.career,
    j = c.job,
    m = minuteOf(w);
  if (!j?.off) return "Sigortan zaten yatıyor.";
  if ((c.f.sgk ?? 0) > m) return `"Konuştuk ya" dedi ${bossOf(w, postOf(j.post)).name}. Bu ay bir daha açılmaz bu konu.`;
  c.f.sgk = m + 30 * DAY;
  if (!izinli(w, postOf(j.post))) return `"Önce kartın," dedi ${bossOf(w, postOf(j.post)).name}. "Deftere kartı olmayanın adı sığmıyor."`;
  const ok = rnd2(w) < Math.min(0.92, chanceOf(p, { attr: "karizma", diff: 4 }) + (j.note >= 70 ? 0.25 : j.note < 40 ? -0.25 : 0)),
    boss = bossOf(w, postOf(j.post)).name;
  train(w, "karizma", ok ? 6 : 3);
  if (!ok) {
    rate(c, -3);
    return `"Sigorta mı? Sen bana güvenmiyor musun?" dedi ${boss}, elini kalbine koydu. Kalp yerindeydi, sigorta yoktu.`;
  }
  j.worked = r2(j.worked * OFF_BOOK); // what has been earned so far keeps its worth
  j.off = false;
  if (!c.first) c.first = m;
  return `"Tamam, tamam" dedi ${boss}, "yarın kimliğini getir." Artık sigortalısın; maaşın ${tl(j.pay)}, bankana yatar.`;
}
/** Work off the books reported: the days are written down after all, what is owed is paid, and nobody in the trade forgets it soon. */
export function tellOn(w: World): string {
  const p = w.player,
    c = p.career,
    j = c.job,
    m = minuteOf(w);
  if (!j?.off) return "Şikâyet edecek bir şey yok; sigortan yatıyor.";
  const post = postOf(j.post),
    boss = bossOf(w, post).name,
    days = Math.min(720, Math.round(((m - j.m) / DAY) * (30 / 30.4)));
  j.worked = r2(j.worked * OFF_BOOK);
  j.off = false;
  c.days += days;
  if (!c.first) c.first = j.m;
  const sum = close(w, "cikarildi");
  c.f[`ret:${post.id}`] = m + 730 * DAY;
  like(w, post.boss, -40);
  like(w, post.mate, 4); // who says nothing, and is on the books from tomorrow
  for (const q of havuz(isOf(post.id) ?? post)) if (q.small && q.boss !== post.boss) like(w, q.boss, -5);
  inch(p, "itibar", 1.5, 70);
  rumour(w, "is", "sen", `${p.name} ${post.at} sigortasız çalışıyormuş, gitmiş şikâyet etmiş. "Hakkını almış" diyen de var, "ekmek yediği yeri" diyen de.`, -1);
  return `Kurumdan iki kişi geldi, deftere baktı, çay da içmedi. ${count(days)} günün işlendi, ${tl(sum)} ödendi. ${boss} önlüğü elinden kendi aldı.`;
}
export function resign(w: World): string {
  const c = w.player.career;
  if (!c.job) return "İşin yok ki istifa edesin.";
  const post = postOf(c.job.post),
    sum = close(w, "istifa");
  return `Dilekçeyi verdin. ${bossOf(w, post).name} okudu, katladı, cebine koydu.${sum ? ` İçerideki günlerin parası: ${tl(sum)}.` : ""} Kapıdan çıkınca hava başka geldi.`;
}
function letGo(w: World, why: "kovuldu" | "cikarildi" | "deneme", because = ""): void {
  const c = w.player.career,
    post = postOf(c.job!.post),
    miss = c.job!.miss,
    sev = severance(w),
    sum = close(w, why);
  text(w, "isyeri", why === "kovuldu"
    ? `${post.name}: ${because || (miss >= 3 ? "Üç gündür yoksun, haber de yok." : "Bu iş yürümüyor.")} Yollarımız ayrıldı.${sum ? ` Günlerin parası ${tl(sum)}.` : ""}`
    : why === "deneme"
      ? `${post.name}: Deneme süren doldu; birbirimize uymadık. Emeğine sağlık.${sum ? ` ${tl(sum)} hazır.` : ""}`
      : `${post.name}: İşler durgun, kusur sende değil. ${sev.sum ? `İhbar${sev.years ? " ve kıdem" : ""} dahil ${tl(sum)} ödendi.` : `Günlerinin parası ${tl(sum)}.`}`, { kind: "iskolu", ref: why });
}

// ---- pay day, leave, the fund, old age -----------------------------------------------------------------------------------------------
/** The days there were to work since the wage was last reckoned, and what is owed for those that were. */
function payFor(w: World): number {
  const c = w.player.career,
    j = c.job!,
    post = postOf(j.post),
    today = dayOf(minuteOf(w));
  let days = 0;
  // measured against a month's worth of working days, so that a first or last part of a month pays its part
  for (let d = today - 30; d < today; d++) if (post.days & (1 << ((d + 36) % 7)) && !shutOn(post, d)) days++; // 36: the first weeks reach back before the first day
  const full = Math.max(1, days),
    // whoever stood there on a holiday is paid for that day twice
    // and while a restaurant only hands parcels out, the fund pays part of it
    due = (j.pay * maasPayi((today - 15) * DAY, j.post === "lokanta" || j.post === "pavyon") * Math.min(1.08, j.worked / full) + (j.pay / 30) * (c.f.tatil ?? 0)) * (j.off ? OFF_BOOK : 1) - (c.f.avans ?? 0);
  if (!j.off) c.days += Math.min(31, Math.round((30 * j.worked) / full));
  c.f.avans = 0;
  c.f.tatil = 0;
  j.worked = 0;
  return Math.max(0, r2(due));
}
function payDay(w: World, m: number): void {
  const p = w.player,
    c = p.career,
    j = c.job!,
    post = postOf(j.post),
    burada = plde(post),
    sum = r2(payFor(w) * (burada && !j.off && gencMi(w, m) ? GENC_ARTI : 1));
  if (burada && !j.off && sum > 0) plMaas(w, m);
  if (sum > 0) {
    const got = earn(w, sum);
    if (j.off) p.money = r2(p.money + got);
    else p.fin.bank = r2(p.fin.bank + got);
    watch.purse?.("maaş", got);
    p.done.maas = (p.done.maas ?? 0) + 1;
    text(w, j.off ? "isyeri" : "banka", j.off ? `${post.name}: Zarfın çekmecede, ${tl(got)}. Kimse görmesin.` : `Maaşınız yattı: ${tl(got)}. ${post.name}.`, { kind: "maas", read: j.off ? undefined : true });
  }
  // a lie told at the interview comes out one day, usually on a pay day
  if (c.f.yalan && c.f.yalan > j.m - 2 * DAY && rnd2(w) < 0.14) {
    c.f.yalan = 0;
    rate(c, -16);
    text(w, "isyeri", `${bossOf(w, post).name}: Eski işyerini aradım bugün, başka bir şey için. Seni tanımadılar. Yarın konuşuruz.`, { kind: "bilgi" });
  }
  // the wage of the month that is over has been paid; the next one is what January made of it
  if ((burada ? dateOf(m).mo === 1 : raiseMonth(m)) && j.lev !== level()) {
    j.pay = burada ? r2(j.pay * (plUcret(m) / plUcret(m - 40 * DAY))) : Math.max(j.pay, raised(j.pay, j.lev, m, !j.off));
    j.lev = level();
    text(w, "isyeri", `${bossOf(w, post).name}: Yeni maaşın ${tl(j.pay)}. Zam değil, düzeltme. Zam isteyen gelsin, konuşalım.`, { kind: "bilgi" });
  }
  if (dateOf(m).mo === 1 && !(c.f.zam === dateOf(m).y) && m > j.trial) c.f.zamYaz = 1;
}
/** Days of leave asked for. Paid out of what has been earned; a single day without pay can always be asked for. */
export function takeLeave(w: World, days: number): string {
  const c = w.player.career,
    j = c.job,
    m = minuteOf(w);
  if (!j) return "Çalışmıyorsun ki izin alasın.";
  if (j.away > dayOf(m)) return "Zaten izindesin.";
  const post = postOf(j.post),
    from = dayOf(m) + (todOf(m) >= post.from - 30 || j.day >= dayOf(m) ? 1 : 0),
    boss = bossOf(w, post).name;
  if (days <= j.leave) {
    let left = days,
      d = from;
    for (; left > 0; d++)
      if (post.days & (1 << ((d + 1) % 7))) {
        left--;
        j.worked++; // paid as if worked
      }
    j.leave -= days;
    j.away = d;
    return `"Git, dinlen" dedi ${boss}. ${dateText(d * DAY, false)} gününe kadar izinlisin; ${j.leave} gün hakkın kaldı.`;
  }
  if (days > 1) return j.leave ? `${j.leave} gün hakkın var.` : `Yıllık izin bir yılını doldurunca başlar; ${dateText(j.m + 365 * DAY)}. O güne dek birer gün, ücretsiz.`;
  if ((c.f.izinAy ?? 0) === month(m) && (c.f.izinN ?? 0) >= 2) return `"Bu ay üçüncü" dedi ${boss}. Olmadı.`;
  if (j.note < 35) return `${boss} başını kaldırmadan "Olmaz" dedi.`;
  if (c.f.izinAy !== month(m)) c.f.izinN = 0;
  c.f.izinAy = month(m);
  c.f.izinN = (c.f.izinN ?? 0) + 1;
  rate(c, -1.5);
  let d = from;
  while (!(post.days & (1 << ((d + 1) % 7)))) d++;
  j.away = d + 1;
  return `"Bir gün" dedi ${boss}, parmağıyla da gösterdi. ${dateText(d * DAY, false)} günü yoksun; yevmiyen de yok.`;
}
const GAP = [[1080, 300], [900, 240], [600, 180]] as const;
/** Ask the fund for what one has paid into it. */
export function askDole(w: World): string {
  const c = w.player.career,
    m = minuteOf(w);
  if (c.dole) return "Ödeneğin zaten bağlı.";
  if (!c.f.issiz || c.f.issiz < m) return "Hakkın yok: kusursuz çıkarılmış, 600 gün sigortalı ve otuz gün içinde başvurmuş olman gerek.";
  const days = GAP.find(([n]) => c.days >= n)?.[1] ?? 0,
    last = c.past.at(-1)!;
  c.f.issiz = 0;
  c.dole = { until: m + days * DAY, pay: Math.round(Math.min(1422, wageNow(w, postOf(last.post).rungs[last.rung].pay, postOf(last.post)) * GROSS * 0.4)), next: m + 30 * DAY };
  return `Kurum dosyana baktı: ${days} gün, ayda ${tl(c.dole.pay)}. İş bulunca kesilir.`;
}
export const PENSION = { days: 7200, age: 60 };
/** Two years sooner for women. */
export const pensionAge = (p: Player): number => (p.bio.sex === "k" ? 58 : PENSION.age);
export function retire(w: World): string {
  const p = w.player,
    c = p.career;
  if (c.pension) return "Emeklisin zaten.";
  if (c.days < PENSION.days) return `${PENSION.days - c.days} prim günün eksik.`;
  if (ageOf(w) < pensionAge(p)) return `${pensionAge(p)} yaşını doldurman gerek; ${pensionAge(p) - ageOf(w)} yıl var.`;
  const pay = c.job ? c.job.pay : wageNow(w, postOf(c.past.at(-1)?.post ?? "bakkal").rungs[0].pay);
  if (c.job) close(w, "emekli");
  c.pension = Math.round(Math.max(1270, pay * 0.6));
  if (level() !== 1) c.f.aylik = level();
  c.f.emekli = minuteOf(w) + 30 * DAY;
  bump(p, "moral", 12);
  w.feed.push({ m: minuteOf(w), text: oranin(w, `${p.name} emekli oldu. Çay ocağında bir tabure ayrıldı.`) });
  return `Kart çıktı, üstünde gençlik fotoğrafın. Ayda ${tl(c.pension)}. Sabah alarmı bir kez daha çaldı, sen kapattın.`;
}

/** A registered wage earner: what banks, landlords and chemists ask about. */
export const onPayroll = (p: Player): boolean => !!p.career.job && !p.career.job.off && p.career.days + p.career.job.worked >= 20;
export const insured = (p: Player): boolean => (!!p.career.job && !p.career.job.off) || p.career.pension > 0 || p.career.dole !== null;

// ---- the minute ------------------------------------------------------------------------------------------------------------------------
export function careerMinute(w: World, m: number): void {
  const p = w.player,
    c = p.career;
  // something comes up in the middle of the day; left alone, it is gone in three quarters of an hour
  if (c.at) {
    if (m - c.at.m > 45 && c.at.k === "aile" && c.at.id === "ara") {
      // it rang and rang
      c.at = null;
      missed(w);
    } else if (m - c.at.m > 45 || ((c.at.k === "an" || c.at.k === "terfi" || c.at.k === "zam") && !c.job)) {
      if (momentView(w)) momentAct(w, quietWay(w));
      else c.at = null; // whom it was about has gone, or an older save asks what nobody asks any more: it would stand in the way of everything else
    }
    return;
  }
  if (p.held === "mesai" && c.next && m >= c.next && c.job) {
    c.next = 0;
    if (mayRise(w)) c.at = { k: "terfi", id: c.job.post, m };
    else if (c.f.zamYaz) {
      c.f.zamYaz = 0;
      c.f.zam = dateOf(m).y;
      c.at = { k: "zam", id: c.job.post, m };
    } else {
      const q = choose(w);
      c.f[`an:${c.job.post}:${q.id}`] = dayOf(m);
      c.at = { k: "an", id: c.job.post, m, what: q.id };
    }
    return;
  }
  if (m % 10) return;
  if (c.seek && m > c.seek.m + 25) {
    const post = postOf(c.seek.post);
    c.f[`ret:${post.id}`] = m + 30 * DAY;
    c.seek = null;
    text(w, "isyeri", `${bossOf(w, post).name}: Bekledim, gelmedin. Yer doldu.`, { kind: "bilgi" });
    bump(p, "itibar", -0.5);
  }
  const tod = todOf(m);
  if (c.job) jobMinute(w, c.job, m, tod);
  if (tod === hm(10)) {
    if (c.dole && m >= c.dole.next) {
      p.fin.bank = r2(p.fin.bank + c.dole.pay);
      watch.purse?.("maaş", c.dole.pay);
      c.dole.next += 30 * DAY;
      if (c.dole.next > c.dole.until + DAY) c.dole = null;
    }
    if (c.pension && m >= (c.f.emekli ?? 0)) {
      p.fin.bank = r2(p.fin.bank + c.pension);
      watch.purse?.("maaş", c.pension);
      c.f.emekli = m + 30 * DAY;
    }
    if (!c.job && !c.seek && !c.pension && planOn(w) && hash(w.seed, dayOf(m), 71) < 0.07) tipOff(w);
    // the paper has been on the wall for a week: a door that was shut asks for whoever has it
    if (p.school.f.haber) {
      p.school.f.haber = 0;
      const post = !c.job && !c.seek && !p.held ? POSTS.find((q) => !(c.f[`ret:${q.id}`] > m) && q.rungs[entryRung(w, q)].school && !lacks(w, q, entryRung(w, q))) : undefined;
      if (post) text(w, "isyeri", `${bossOf(w, post).name}: Belgeni almışsın, hayırlı olsun. ${post.name} tam öyle birini arıyor: ${post.rungs[entryRung(w, post)].title.toLocaleLowerCase("tr")}. Konuşalım mı?`, { kind: "isteklif", ref: post.id, opts: [{ id: "ver", label: "Konuşalım" }, { id: "yok", label: "Sağ olun, şimdi değil" }], until: m + 4 * DAY });
    }
  }
}
function jobMinute(w: World, j: NonNullable<Career["job"]>, m: number, tod: number): void {
  const p = w.player,
    c = p.career,
    post = postOf(j.post),
    day = dayOf(m);
  // an hour and a half after the bell and nobody there
  for (const d of tod >= post.from + 100 ? [day] : tod + DAY >= post.from + 100 && post.to < post.from ? [day - 1] : []) {
    if (j.day >= d || p.held === "mesai") break;
    if (worksOn(c, d)) {
      if (p.held === "hastane" || (p.body.flu ?? 0) > m || p.body.ill) {
        // a doctor's note: no wage for the day, but no hard feelings
        if (!c.f.rapor || m - c.f.rapor > 5 * DAY) text(w, "isyeri", `${bossOf(w, post).name}: Geçmiş olsun. Raporunu getirirsin.`, { kind: "bilgi", read: true });
        c.f.rapor = m;
        if (!j.off) j.worked += 0.66;
      } else {
        j.miss++;
        rate(c, -15);
        if (j.miss < 3) text(w, "isyeri", `${bossOf(w, post).name}: ${j.miss === 1 ? "Neredesin? Bugün gelmedin, haber de yok." : "Bu ikinci. Üçüncüsü olmaz."}`, { kind: "bilgi" });
      }
      j.day = d;
      if (j.miss >= 3 || j.note < 8) return letGo(w, "kovuldu");
    } else j.day = d;
  }
  if (tod !== hm(9)) return;
  const d = dateOf(m);
  if (p.held === "asker") {
    // away for a few weeks by law: what was earned is paid, and nobody may send them off meanwhile
    if (d.d === 5) payDay(w, m);
    return;
  }
  j.note += (50 - j.note) * 0.008; // yesterday's good work is yesterday's
  if (d.d === 1) j.miss = 0;
  if (years(w) >= 1 && (c.f.izinYil ?? 0) < Math.floor(years(w)) && c.f.izinIs === j.m) {
    c.f.izinYil = Math.floor(years(w));
    j.leave += 14;
  } else if (c.f.izinIs !== j.m) {
    c.f.izinIs = j.m;
    c.f.izinYil = 0;
  }
  if (d.d === 5) payDay(w, m);
  if (j.trial && m >= j.trial && !j.tried) {
    j.tried = true;
    if (j.note < 40) return letGo(w, "deneme");
    text(w, "isyeri", `${bossOf(w, post).name}: Denemen doldu. Kal. Bunu herkese demem.`, { kind: "bilgi", read: true });
  }
  if (j.tried && j.note < 14) return letGo(w, "kovuldu");
  if (post.clean && p.law.sabika > 0 && !j.off) return letGo(w, "kovuldu", "Adli sicil kaydın geldi. Bizde kural bu.");
  // whoever shares the player's life sees less of them
  const love = p.love;
  if (love.stage >= 2 && love.who && d.d === 12 && hasNumber(w, love.who) && hash(w.seed, day, 29) < (post.id === "pavyon" ? 0.9 : 0.35))
    text(w, love.who, pick2(w, post.id === "pavyon" ? ["Seni en son gündüz gözüyle ne zaman gördüm, hatırlamıyorum.", "Sen gelirken ben çıkıyorum. Kapıda karşılaşan iki komşu gibiyiz."] : ["Bu hafta üç kelime konuştuk. Biri \"yorgunum\"du.", "Patronun seni benden çok görüyor. Kıskanıyorum adamı."]), { kind: "ozlem", opts: [{ id: "soz", label: "Bu hafta seninim, söz" }, { id: "kira", label: "Kirayı kim ödeyecek?" }], until: m + 2 * DAY });
  // trade is slow somewhere every month; it is seldom the best who are sent home
  if (d.d === 15 && j.tried && rnd2(w) < (j.note >= 70 ? 0.004 : 0.02)) letGo(w, "cikarildi");
}
/** A friend has heard of something. A name put in is worth two good answers. */
function tipOff(w: World): void {
  const m = minuteOf(w),
    // (whoever has moved hears of what is to be had where they live)
    open = (evSemti(w) === FIRST ? POSTS : duyulan(evSemti(w), (id) => !!w.player.done[`semt:${id}`])).filter((q) => !refused(w, q, m) && near(w, q, m) < 0 && !lacks(w, q)),
    pals = w.npcs.filter((n) => (n.rel.player ?? 0) >= 25 && hasNumber(w, n.id));
  if (!open.length || !pals.length) return;
  const post = pick2(w, open),
    n = pick2(w, pals);
  if (post.boss === n.id) return;
  text(w, n.id, pick2(w, [`${post.at} adam arıyorlarmış, ${post.rungs[0].title.toLocaleLowerCase("tr")}. Adını vereyim mi?`, `İş arıyordun ya, ${yerden(post.name)} haber var. Ben bir laf ederim istersen.`]), { kind: "isteklif", ref: post.id, opts: [{ id: "ver", label: "Adımı ver" }, { id: "yok", label: "Sağ ol, şimdi değil" }], until: minuteOf(w) + 2 * DAY });
}
/** What is said to a boss about a post, standing in front of them. */
export const postAt = (w: World, id: string): Post | undefined => duyulan(burasi(w), () => false).find((q) => q.boss === id && vacant(w, q));
/** The line under the name of a post: what it asks and when it works. */
export const terms = (w: World, post: Post, rung = 0, pay = wageNow(w, post.rungs[rung].pay, post)): string => `${mesaiSozu(post)} · ${tl(pay)}/ay`;
/** The hours alone. */
export function mesaiSozu(post: Post): string {
  const names = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"],
    list = names.filter((_d, i) => post.days & (1 << i));
  return `${clockText(post.from)}–${clockText(post.to)} · ${list[0]}–${list[list.length - 1]}`;
}
/** What the player has undertaken to be at between two minutes: work, a lesson, an examination. Nothing: "". */
export function engaged(w: World, from: number, to = from): string {
  // a meeting one has said one would come to, an evening at a workbench, a ticket in the pocket
  const said = allHere() ? [quarterCall(w), halCall(w), aksCall(w), disCall(w)] : [];
  if (said.some((q) => q && q.m + 100 > from && q.m - 60 < to)) return "o saate sözün var";
  for (let at = from; ; at = Math.min(to, at + 30)) {
    if (atWorkAt(w, at)) return "kendi işin var";
    if (keepsShopAt(w, at)) return "dükkân açık olacak";
    const on = w.player.love.stage === 3 ? w.player.love.plan?.on : null;
    if (on && at > on.m - 60 && at < on.m + 170) return "aileler toplanıyor";
    const s = schoolAt(w, at);
    if (s) return s.startsWith("sınav") ? "sınavın var" : "dersin var";
    if (w.player.service.st === "sevk" && at > w.player.service.due - 60) return "askerde olacaksın";
    if (at >= to) return "";
  }
}
export function atWorkAt(w: World, at: number): Post | null {
  const c = w.player.career;
  if (!c.job) return null;
  const post = postOf(c.job.post),
    mins = (post.to - post.from + DAY) % DAY;
  for (const d of [dayOf(at) - 1, dayOf(at)]) {
    const from = d * DAY + post.from;
    if (worksOn(c, d) && c.job.away <= d && at > from - 30 && at < from + mins + 20) return post;
  }
  return null;
}
