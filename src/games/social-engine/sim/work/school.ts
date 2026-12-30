// Learning something: enrolling, sitting through lessons, sitting over the books, the examination at the end of a term and
// the paper that comes of it. A lesson is attended by going there; what was not learnt is not known on the day.
import type { Attr, Schooling, World } from "../../core/types.ts";
import { DAY, clockText, dateOf, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, pick2, rnd2 } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { atTime, dative } from "../../core/suffix.ts";
import { BOGAZICI, DOCS, LEVELS, schoolOf, type School } from "../../world/work/schools.ts";
import { DERSTE, KAMPUS, TANISMA } from "../../world/work/bogazici.ts";
import { SGH_DERS, SGH_SOZ, SGH_TANISMA, donemBasi, plTatil } from "../../world/work/sgh.ts";
import { gecitten } from "../../world/work/jobs.ts";
import { ATTR_LABELS, train } from "../rpg.ts";
import { bump, inch } from "../stats.ts";
import { chanceOf } from "../people/story.ts";
import { rumour } from "../people/gossip.ts";
import { hold } from "../body/vice.ts";
import { atHome } from "../family/house.ts";
import { hasNumber, planOn, text } from "../phone.ts";
import { whenWord } from "../time/agenda.ts";
import type { View, WayOut } from "./career.ts";
import { able, spend } from "../money/purse.ts";
import { isHoliday } from "../../core/season.ts";
import { evdeKal, kapaliMi } from "../../core/genelge.ts";
import { FIRST, HERE, SPOTS, buildingById, homeOfTier, homeSpots } from "../../world/district.ts";
import { kayitOf } from "../../world/areas/index.ts";
import { istanbulVapuru } from "../gecis.ts";
import { hazirBolum, kabul, kampusHaber, yanSira } from "./bogazici.ts";
import { yurdu } from "../street/sinir.ts";
import { burasi, evdenUzak, ulkesi } from "../yer.ts";

export { schoolingOf } from "../bare.ts";
export const holds = (w: World, doc: string): boolean => w.player.school.docs.includes(doc);
const month = (m: number): number => dateOf(m).y * 12 + dateOf(m).mo;
const like = (w: World, id: string, v: number): void => {
  const n = w.npcs.find((q) => q.id === id);
  if (n) n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v));
};
const titleOf = (w: World, id: string): string => w.npcs.find((n) => n.id === id)?.title ?? "biri";

// ---- a school in another quarter ------------------------------------------------------------------------------------------------------
/** The door in its own quarter, or a direct commute from here. Transfers and intercity trips must be made in person. */
export function okulYolu(s: School): { x: number; y: number; dk: number; tur?: "durak" | "metro" | "iskele" } | null {
  const to = s.semt ?? FIRST;
  if (to !== HERE.id) {
    const route = kayitOf(to) ? gecitten(HERE.id, to) : null;
    // From the islands a pier on the far side need not have a boat from this one.
    return route?.tur === "iskele" && !istanbulVapuru(HERE.id, to) ? null : route;
  }
  const b = s.bina ? buildingById(s.bina) : undefined, d = b?.door?.out ?? b?.res;
  const x = d ? d[0] + 0.5 : s.x, y = d ? d[1] + 0.7 : s.y;
  return x >= 0 && y >= 0 ? { x, y, dk: 0 } : null;
}
/** What a term costs today where one pays by the term; nought elsewhere. */
/** What a term costs; whoever is a citizen there studies for nothing. */
export const donemTl = (w: World, s: School): number => (s.donem && yurdu(w) === "pl" ? 0 : Math.round((s.donem ?? 0) * w.eco.eur));
/** What a lesson begins or ends with. */
const sinifta = (s: School, k: "giris" | "cikis"): string[] | undefined => (s.donem ? SGH_DERS : DERSTE[s.id])?.[k];
export const okulDk = (s: School, at?: number): number => at !== undefined && ekranda(at) ? 0 : (okulYolu(s)?.dk ?? 0);
const BIN = { iskele: "Vapura bin", durak: "Otobüse bin", metro: "Metroya bin" };
const NEYE = { ders: "derse", sinav: "sınava" };
/** What stands on the button: the screen, the boat, whatever leaves from here, or the door itself. */
const binip = (s: School, screen: boolean, k: keyof typeof NEYE): string => {
  const y = okulYolu(s);
  return screen ? `Ekranı aç, ${NEYE[k]} gir` : s.ferry || y?.tur ? `${BIN[y?.tur ?? "iskele"]}, ${NEYE[k]} git` : NEYE[k].replace(/^./, (c) => c.toLocaleUpperCase("tr")) + " gir";
};
/** Where it is, for a sentence. */
export const okulNerede = (s: School): string => (s.nerede ?? (s.ferry ? "karşı yakada" : "Sahaf Pasajı, üst kat"));

// ---- getting in and out --------------------------------------------------------------------------------------------------------------
/** What stands in the way of enrolling, or nothing. */
export function cannot(w: World, s: School): string {
  const p = w.player,
    q = p.school;
  if (q.at) return q.at.id === s.id ? "kayıtlısın" : "önce kaydını sil";
  if (s.level ? q.level >= s.level : holds(w, s.doc!)) return "belgesi sende";
  if (s.days && !s.donem && ulkesi(burasi(w)) !== "tr") return "dersi İstanbul’da";
  if (q.level < s.needs) return `${LEVELS[s.needs].replace(" mezunu", "")} diploması ister`;
  if (s.trade && !s.trade.includes(p.career.job?.post ?? "")) return "fırında ya da nalburda çalışan için";
  if ((q.f[`ret:${s.id}`] ?? 0) > minuteOf(w)) return `${dateText(q.f[`ret:${s.id}`], false)} gününden önce olmaz`;
  if (s.donem ? (p.ucus?.kagit?.kabul ?? 0) <= minuteOf(w) : s.kabul && !kabul(w)) return s.donem ? "kabul yazısı ister" : KAMPUS.puan;
  if (able(p, "okul") < s.fee + donemTl(w, s)) return `kayıt ${tl(s.fee + donemTl(w, s))}`;
  return "";
}
/** The day of an examination, a term after `from`: in the evening for an evening school, on a Sunday for those who have no
 *  lessons, so that whoever works can sit it; at ten on a day of lessons otherwise. */
function examDay(s: School, from: number): number {
  let d = dayOf(from) + s.span;
  while (s.days ? !(s.days & (1 << ((d + 1) % 7))) : (d + 1) % 7 !== 6) d++;
  return d * DAY + examHour(s);
}
const examHour = (s: School): number => (s.days && s.from >= hm(17) ? s.from : hm(10));
export function enrol(w: World, id: string): string {
  const s = schoolOf(id),
    p = w.player,
    q = p.school,
    m = minuteOf(w),
    why = cannot(w, s);
  if (why) return `Kayıt olmadı: ${why}.`;
  const ilk = s.donem ? donemBasi(m) : m;
  pay(w, s.fee + donemTl(w, s));
  // two who sit nearby: young enough to be there, and not friends yet
  const pals = s.days && !s.semt ? w.npcs.filter((n) => n.age <= 42 && (n.rel.player ?? 0) < 25 && !hasNumber(w, n.id)).sort((a, b) => hash(w.seed, hashStr(a.id), dayOf(m)) - hash(w.seed, hashStr(b.id), dayOf(m))).slice(0, 2).map((n) => n.id) : [],
    term = Math.min(s.terms - 1, q.left[id === "uni2" ? "uni" : id] ?? 0);
  q.at = { id, term, since: Math.max(m, ilk), steps: 0, exam: examDay(s, ilk), again: 0, paid: month(m), frozen: 0, day: dayOf(m), read: -1, marks: [], burs: false, pals, ...(s.donem ? { harc: term + 1 } : {}) };
  yanSira(w);
  const next = nextClass(w);
  p.done.kayit = (p.done.kayit ?? 0) + 1;
  bump(p, "moral", 3);
  return `${s.name}: kaydın yapıldı${s.fee || donemTl(w, s) ? `, ${tl(s.fee + donemTl(w, s))}` : ". Harç yok"}. ${term ? `Kaldığın yerden, ${term + 1}. dönemden. ` : ""}${s.days ? `İlk ders ${whenWord(w, next)}${ekranda(next) ? ", evde ekranda" : s.semt ? `, ${okulNerede(s)}` : s.ferry ? ", vapurla" : ", Sahaf Pasajı'nın üst katı"}.` : s.trade ? "Ders tezgâhta; her mesai sayılır." : `Kitapları aldın; sınav ${dateText(q.at.exam, false)}.`}`;
}
/** Out of a purse or, if that will not do, out of the bank. */
const pay = (w: World, sum: number): boolean => spend(w.player, sum, "okul", "cash") !== null;
export function leaveSchool(w: World): string {
  const q = w.player.school;
  if (!q.at) return "Bir yere kayıtlı değilsin.";
  const s = schoolOf(q.at.id);
  keepTerms(q);
  q.at = null;
  bump(w.player, "moral", -4);
  return `Kaydını sildirdin. ${s.terms > 1 && q.left[s.id === "uni2" ? "uni" : s.id] ? "Bitirdiğin dönemler duruyor; dönmek istersen oradan başlarsın." : "Sıran birine verilir."}`;
}
function keepTerms(q: Schooling): void {
  if (q.at && q.at.term) q.left[q.at.id === "uni2" ? "uni" : q.at.id] = q.at.term;
}

// ---- lessons ------------------------------------------------------------------------------------------------------------------------
const teaches = (s: School, d: number): boolean => !!(s.days & (1 << ((d + 1) % 7))) && !(s.donem ? plTatil(d) : isHoliday(d));
/** Between two terms nobody is there. */
const onBreak = (w: World, at: number): boolean => at < w.player.school.at!.since;
/** The start of the next lesson, or 0. */
export function nextClass(w: World): number {
  const a = w.player.school.at;
  if (!a || a.frozen) return 0;
  const s = schoolOf(a.id),
    m = minuteOf(w),
    yol = okulDk(s);
  if (!s.days) return 0;
  const ilk = Math.max(dayOf(m), dayOf(a.since));
  for (let d = ilk; d < ilk + 90; d++) {
    const start = d * DAY + s.from, at = start - (ekranda(start) ? 0 : yol);
    if (at >= a.exam - 24 * 60 && a.exam > m) return 0; // the lessons are over
    if (a.day < d && teaches(s, d) && at + 30 > m && !onBreak(w, at)) return at;
  }
  return 0;
}
/** While the doors are shut (core/genelge.ts) a lesson is at one's own table. */
export const ekranda = (m: number): boolean => kapaliMi(m) || evdeKal(m);
/** The destination is decided for the hour of the lesson, even if the trip starts earlier. */
export function schoolDoor(w: World, s: School, m: number): { x: number; y: number; name: string } | null {
  if (!ekranda(m)) {
    const y = okulYolu(s);
    return y && { x: y.x, y: y.y, name: s.name };
  }
  if (evdenUzak(w)) return null;
  const { x, y } = SPOTS[homeSpots(homeOfTier(w.player.home.tier)).seat];
  return { x, y, name: `${s.name}, ekranda` };
}
/** What the school wants at a minute: a lesson, or the examination. Within `ahead` minutes. */
export function schoolCall(w: World, ahead = 40): { m: number; x: number; y: number; k: "ders" | "sinav"; name: string; label: string } | null {
  const a = w.player.school.at,
    m = minuteOf(w);
  if (!a || a.frozen) return null;
  const s = schoolOf(a.id),
    sinav = a.exam - okulDk(s, a.exam);
  if (m >= sinav - Math.max(ahead, 60) && m < sinav + 30) {
    const door = schoolDoor(w, s, a.exam);
    return door && { ...door, m: sinav, k: "sinav", label: binip(s, ekranda(a.exam), "sinav") };
  }
  const next = nextClass(w);
  if (next && m >= next - ahead && m < next + 30) {
    const door = schoolDoor(w, s, next);
    return door && { ...door, m: next, k: "ders", label: binip(s, ekranda(next), "ders") };
  }
  return null;
}
/** Whether a lesson or an examination is on at a time to come. */
export function schoolAt(w: World, at: number): string {
  const a = w.player.school.at;
  if (!a || a.frozen) return "";
  const s = schoolOf(a.id),
    d = dayOf(at),
    t = todOf(at);
  if (Math.abs(at - a.exam) < 150) return `sınavın var: ${whenWord(w, a.exam)}`;
  return s.days && teaches(s, d) && at >= a.since && at < a.exam && t > s.from - 40 - okulDk(s, at) && t < s.to + (s.ferry ? 40 : 10) + okulDk(s, at) ? `derstesin: ${s.name}, ${clockText(s.from)}–${clockText(s.to)}` : "";
}
/** At the door. */
export function classDo(w: World): string {
  const c = schoolCall(w),
    p = w.player,
    a = p.school.at!,
    m = minuteOf(w);
  if (!c) return "";
  const s = schoolOf(a.id), travel = okulDk(s, c.m);
  if (c.k === "sinav") {
    if (m < c.m - 30) return `${travel ? "Yola" : "Kapılar"} ${atTime(clockText(c.m - 30))} ${travel ? "çıksan yeter" : "açılıyor"}.`;
    p.career.at = { k: "sinav", id: a.id, m };
    return "";
  }
  if (m < c.m - 25) return travel ? `Erken geldin; ${atTime(clockText(c.m))} çıksan yetişirsin.` : `Erken geldin; ${atTime(clockText(c.m))} başlıyor.`;
  if (p.energy < 10) return "Bu hâlde sırada uyursun. Biraz soluklan.";
  a.day = dayOf(c.m);
  hold(w, "ders", Math.max(30, Math.floor(m / DAY) * DAY + s.to + travel - m));
  return `${s.name}: ${pick2(w, ekranda(c.m) ? ["on altı kare, biri kedi; en dikkatlisi o", "hoca ekranını paylaştı, tatil fotoğraflarını da", "kamera kapalı, mikrofon kapalı, sen yarı açıksın"] : sinifta(s, "giris") ?? ["yerine oturdun, defteri açtın", "tahta dolmuş, silmesinler diye yazdın", "arka sıra sıcak, ön sıra boş; ortaya oturdun"])}.`;
}
/** How much sinks in: whoever is tired or hungry hears half of it. */
const sinksIn = (w: World): number => (w.player.energy < 25 ? 0.45 : w.player.energy < 40 ? 0.8 : 1) * (w.player.hunger > 75 ? 0.6 : 1) * (1 + (w.player.rpg.attr.zihin - 4) * 0.03);
/** The lesson is over, or the evening with the books. */
export function classOver(w: World): string {
  const p = w.player,
    a = p.school.at;
  if (!a) return "Kitabı kapattın.";
  const s = schoolOf(a.id),
    m = minuteOf(w),
    home = a.read === dayOf(m) && a.day !== dayOf(m),
    screen = !home && ekranda(m),
    got = sinksIn(w) * (home ? (s.days ? 0.5 : 1) : screen ? 0.85 : 1);
  a.steps = r2(a.steps + got);
  train(w, s.attr, home ? 2 : 3);
  p.energy = Math.max(4, p.energy - (home ? 7 : 11));
  if (home) return `${pick2(w, ["Kitabı kapattın; satırlar hâlâ gözünün önünde", "Üç kere aynı sayfayı okudun, üçüncüde anladın", "Notların arasında bir çay lekesi, bir de anladığın bir konu var"])}. ${how(w)}`;
  p.done.ders = (p.done.ders ?? 0) + 1;
  a.pals.forEach((id, i) => {
    const n = w.npcs.find((q) => q.id === id);
    if (!n) return;
    if ((n.rel.player ?? 0) < 45) like(w, id, s.semt ? 2 : 0.9);
    if (!hasNumber(w, id) && (n.rel.player ?? 0) >= 6 + i * 4) {
      p.phone.who.push(id);
      p.met[id] ??= { n: 1, day: dayOf(m), facts: 0, small: -1, news: -1 };
      text(w, id, pick2(w, s.donem ? SGH_TANISMA : s.semt ? TANISMA : ["Numaranı sınıf listesinden aldım. Ders notu lazım olursa yaz", "Ben, sınıftan. Yan sıradaki. Bugünkü konuyu anladıysan bana da anlat"]), { kind: "bilgi" });
    }
  });
  return `Ders bitti. ${got < 0.6 ? "Yarısını uykunun içinden duydun" : pick2(w, screen ? ["Ekran karardı; camda bir yüz kaldı, tanıdık", "Hoca \"sesim geliyor mu\" diye bitirdi; geliyordu", "Biri mikrofonunu açık unutmuş; bütün sınıf bir tencere dinledi"] : sinifta(s, "cikis") ?? ["Bir şey anladın, iki şey not aldın", "Hoca son beş dakikada asıl konuyu anlattı", "Kapıda kimse kimseyi beklemedi, herkes vapura koştu"])}. ${how(w)}`;
}
/** Lessons and examinations of days that are only told of (sim/time/years.ts): there on time, and awake; an examination is sat by the player. */
export function lessonOnPaper(w: World, m: number): void {
  const p = w.player,
    a = p.school.at;
  if (!a || a.frozen || m % 10) return;
  if (m >= a.exam && m < a.exam + 30) {
    p.career.at = { k: "sinav", id: a.id, m };
    return;
  }
  const s = schoolOf(a.id);
  if (!s.days) {
    // an open course: an evening with the books, four days in the week
    if (todOf(m) === hm(20, 30) && a.read !== dayOf(m) && m >= a.since && dayOf(m) % 7 < 4) {
      a.read = dayOf(m);
      classOver(w);
    }
    return;
  }
  const c = schoolCall(w);
  if (c?.k !== "ders" || m < c.m) return;
  a.day = dayOf(c.m);
  classOver(w);
}
/** Where one stands, in a word. */
export function how(w: World): string {
  const a = w.player.school.at;
  if (!a) return "";
  const s = schoolOf(a.id),
    m = minuteOf(w),
    share = a.steps / s.per,
    gone = Math.max(0.05, Math.min(1, (m - a.since) / Math.max(DAY, a.exam - a.since)));
  if (m < a.since) return `Dönem arası; ${dateText(a.since, false)} başlıyor.`;
  if (!a.steps && gone < 0.12) return "Daha yolun başındasın.";
  return share >= 1 ? "Sınava hazırsın." : share >= gone * 0.85 ? "Sınava göre yolundasın." : share >= gone * 0.5 ? "Sınava göre biraz geridesin." : "Bu gidişle sınav seni şaşırtmaz, üzer.";
}
/** An hour and a half with the books, at home, once a day. */
export function readAtHome(w: World): string {
  const p = w.player,
    a = p.school.at,
    m = minuteOf(w);
  if (!a) return "Okuduğun bir okul yok.";
  if (a.frozen) return "Kaydın donuk; önce harç.";
  if (schoolOf(a.id).trade) return "Bunun kitabı yok; tezgâhta öğreniliyor.";
  if (a.read === dayOf(m)) return "Bugünlük yeter; kalanı yarının aklına kalsın.";
  if (!atHome(w)) return "Kitapların evde.";
  if (p.held || p.sleepUntil) return "Şu an elin dolu.";
  if (p.energy < 15) return "Gözün satırda kalmıyor. Önce uyu.";
  a.read = dayOf(m);
  hold(w, "ders", 90);
  return "Kitabın başına oturdun.";
}

// ---- the examination ------------------------------------------------------------------------------------------------------------------
const PASS = 60;
/** What is known on the day, out of a hundred, luck aside. */
export function ready(w: World): number {
  const p = w.player,
    a = p.school.at!;
  return Math.min(96, 20 + p.rpg.attr.zihin * 3.5 + 42 * Math.min(1.15, a.steps / schoolOf(a.id).per) + (p.energy >= 55 ? 6 : p.energy < 25 ? -10 : 0) - (p.hunger > 75 ? 6 : 0));
}
/** The odds of passing on what one knows. */
const odds = (w: World): number => Math.max(0.02, Math.min(0.98, (ready(w) + 10 - PASS) / 20));
export function examView(w: World): View {
  const p = w.player,
    a = p.school.at!,
    s = schoolOf(a.id),
    pal = a.pals.find((id) => (w.npcs.find((n) => n.id === id)?.rel.player ?? 0) >= 18),
    copy: [Attr, number] = ["maske", pal ? 4 : 6],
    know = ready(w),
    ways: WayOut[] = [
      { id: "yaz", label: `Bildiğini yaz · geçme ihtimali %${Math.round(odds(w) * 100)}` },
      { id: "kopya", label: pal ? `${titleOf(w, pal)} kâğıdını biraz çevirdi: bak` : "Yandakinin kâğıdına bak", check: copy, chance: chanceOf(p, { attr: copy[0], diff: copy[1] }) },
      { id: "cik", label: "Boş ver, çık" },
    ];
  return {
    k: "sinav", title: `Sınav · ${s.name}`, who: { name: "Gözetmen", look: { skin: 2, hair: 5, style: 1, top: 9, bottom: 0, build: 0, extra: 1 } },
    text: `${s.terms > 1 ? `${a.term + 1}. dönem. ` : ""}Kâğıt önünde. ${know >= 78 ? "Soruları okudun; bir kısmını hocadan önce sen sordun sanki." : know >= PASS ? "Yarısını biliyorsun, yarısını tanıyorsun." : know >= 45 ? (s.donem ? "Soruların hepsi İngilizce. Cevapların şimdilik Türkçe." : "Soruların bazısı Türkçe değil gibi.") : "Adını doğru yazdın. Buraya kadar iyi."}`,
    ways,
  };
}
export function examAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    q = p.school,
    a = q.at!,
    s = schoolOf(a.id),
    m = minuteOf(w);
  p.career.at = null;
  if (id === "cik") return failed(w, "Çıktın. Kapıdaki görevli saate baktı: on bir dakika.");
  if (id === "kopya" && !ok) {
    bump(p, "moral", -8);
    bump(p, "itibar", -2);
    rumour(w, "is", "sen", `${p.name} sınavda kopya çekerken yakalanmış. "Bari yandakini seçseymiş" diyorlar.`, -2);
    a.steps = 0;
    a.again = 1; // no second go this term
    return failed(w, "Gözetmen kâğıdını aldı, tutanağa adını sordu. Dönem yandı.");
  }
  hold(w, "sinav", 110);
  const mark = Math.max(5, Math.min(100, Math.round(ready(w) + (id === "kopya" ? 18 : 0) + (rnd2(w) - 0.5) * 20)));
  if (mark < PASS) return failed(w, `Kâğıt ${mark} geldi.`);
  a.marks.push(mark);
  train(w, s.attr, 8);
  bump(p, "moral", mark >= 85 ? 7 : 4);
  p.done.sinav = (p.done.sinav ?? 0) + 1;
  if (a.term + 1 >= s.terms) return finish(w, mark);
  a.term++;
  a.again = 0;
  a.steps = 0;
  const bas = s.donem ? donemBasi(m) : m + s.gap * DAY;
  a.since = Math.max(m, bas);
  a.exam = examDay(s, bas);
  const mean = a.marks.reduce((x, y) => x + y, 0) / a.marks.length;
  let said = `Kâğıt ${mark} geldi; geçtin. ${a.term + 1}. dönem ${dateText(a.since, false)} başlıyor.`;
  if (s.level && s.level > 1 && s.days && !a.burs && mean >= 80 && p.money + p.fin.bank < 12000) {
    a.burs = true;
    said += ` Not ortalaman ${Math.round(mean)}: ${s.donem ? "rektör bursu" : "burs"} çıktı. ${s.donem ? "Harç yine harç, ama" : "Harç yok,"} ayda ${tl(BURS)}.`;
  } else if (a.burs && mean < 70) {
    a.burs = false;
    said += " Ortalama düştü, bursun kesildi.";
  }
  return said;
}
export const BURS = 425;
/** Not passed: a second go two weeks on, or the term again. */
function failed(w: World, what: string): string {
  const p = w.player,
    a = p.school.at!,
    s = schoolOf(a.id),
    m = minuteOf(w);
  bump(p, "moral", -5);
  p.done.kaldi = (p.done.kaldi ?? 0) + 1;
  if (!a.again) {
    a.again = 1;
    a.exam = (dayOf(m) + 14) * DAY + examHour(s);
    return `${what} Bütünleme ${dateText(a.exam, false)}.`;
  }
  a.again = 0;
  a.steps = r2(a.steps * 0.4);
  a.since = m + Math.min(s.gap, 21) * DAY;
  a.exam = examDay({ ...s, span: Math.round(s.span * 0.75) }, a.since);
  return `${what} Bu dönem baştan; yeni sınav ${dateText(a.exam, false)}.`;
}
/** The paper for the wall. */
function finish(w: World, mark: number): string {
  const p = w.player,
    q = p.school,
    s = schoolOf(q.at!.id);
  if (s.donem && q.level < 3) q.f.yabanci = 1; // the only degree one has is from abroad (sim/work/sgh.ts: denklik)
  if (s.level) q.level = Math.max(q.level, s.level);
  if (s.doc && !q.docs.includes(s.doc)) q.docs.push(s.doc);
  delete q.left[s.id === "uni2" ? "uni" : s.id];
  if (s.donem) q.f.sgh = 1;
  else if (s.semt) q.f.bgz = BOGAZICI.findIndex((x) => x.id === s.id) + 1;
  q.at = null;
  q.f.yeni = minuteOf(w);
  p.done.diploma = (p.done.diploma ?? 0) + 1;
  bump(p, "moral", 12);
  inch(p, "itibar", s.level === 3 ? 6 : 3, 85);
  if (s.level) inch(p, "nufuz", s.level * 1.5, 40);
  w.feed.push({ m: minuteOf(w), text: `${p.name} ${dative(s.name)} veda etti: ${paperOf(s)} artık duvarda.` });
  rumour(w, "is", "sen", `${p.name} okulu bitirmiş. Çerçeveciye gidip gelmiş, elinde koca bir kâğıtla.`, 3);
  return `Kâğıt ${mark} geldi, bitti. ${s.donem ? `${SGH_SOZ.bitti} ` : ""}${paperOf(s)} elinde: ince, sert, imzası silik. Çerçeve yirmi lira tuttu.`;
}
export const paperOf = (s: School): string => (s.bolum ? `${s.donem ? "SGH" : "Boğaziçi"} diploması, ${s.bolum}` : s.level === 3 ? "Üniversite diploması" : s.level === 2 ? "Ön lisans diploması" : DOCS[s.doc!]);

/** A frozen place opens again: what was missed is missed, but the examination moves with the days that were lost. */
export function kaydiAc(w: World, m: number): void {
  const a = w.player.school.at!, s = schoolOf(a.id), lost = m - a.frozen;
  a.exam = examDay({ ...s, span: Math.max(7, Math.round((a.exam + lost - m) / DAY)) }, m);
  a.frozen = 0;
}

// ---- the minute -------------------------------------------------------------------------------------------------------------------------
export function schoolMinute(w: World, m: number): void {
  const p = w.player,
    q = p.school,
    a = q.at;
  if (m % 10) return;
  if (q.f.bolum && !a && !p.sleepUntil && !p.held) {
    // whoever came with a place at the university is enrolled on the first morning
    const said = enrol(w, hazirBolum(w));
    text(w, "okul", `${said} ${KAMPUS.kayit}`, { kind: "bilgi" });
    return;
  }
  if (a && todOf(m) === hm(9) && schoolOf(a.id).semt) {
    yanSira(w);
    if (a.id.startsWith("bgz.")) kampusHaber(w, m);
  }
  if (a) {
    const s = schoolOf(a.id),
      day = dayOf(m),
      away = p.held === "cezaevi" || p.held === "tutuklu" || p.held === "asker";
    // the examination that nobody came to
    if (!a.frozen && m > a.exam + 30 && p.career.at?.k !== "sinav" && p.held !== "sinav") {
      const said = failed(w, "Sınavda yoktun.");
      text(w, "okul", `${s.name}: ${said}`, { kind: "okulhaber" });
    }
    if (todOf(m) === hm(9)) {
      if (s.trade && !s.trade.includes(p.career.job?.post ?? "")) {
        q.at = null;
        text(w, "okul", `${s.name}: Tezgâhtan ayrılınca ders de bitiyor. Kaydın silindi.`, { kind: "okulhaber" });
        return;
      }
      // fees on the tenth, the grant with them
      if (a.paid < month(m) && dateOf(m).d >= 10 && a.since <= m) {
        if (a.burs) {
          a.paid = month(m);
          p.fin.bank = r2(p.fin.bank + BURS);
          text(w, "okul", `Bursun yattı: ${tl(BURS)}.`, { kind: "bilgi", read: true });
        } else if (!s.month || pay(w, s.month)) {
          a.paid = month(m);
          if (a.frozen && !s.donem) {
            kaydiAc(w, m);
            text(w, "okul", `${s.name}: Harcın yattı, kaydın açıldı.`, { kind: "bilgi", read: true });
          }
        } else if (!a.frozen) {
          a.frozen = m;
          text(w, "okul", `${s.name}: Harç yatmadı (${tl(s.month)}). Kaydın donduruldu; yatırınca açılır.`, { kind: "okulhaber" });
        }
      }
      if (a.frozen && (m - a.frozen > 90 * DAY || away)) {
        if (m - a.frozen > 90 * DAY && !away) {
          keepTerms(q);
          q.at = null;
          text(w, "okul", `${s.name}: Üç aydır harç yok; kaydın silindi.`, { kind: "okulhaber" });
          return;
        }
      }
      if (!a.frozen && day === dayOf(a.exam) - 3 && planOn(w)) text(w, "okul", `${s.name}: Sınavın ${whenWord(w, a.exam)}${ekranda(a.exam) ? ", evde ekranda" : s.semt ? `, ${okulNerede(s)}` : s.ferry ? ", karşı yakada" : ", Sahaf Pasajı üst kat"}. ${how(w)}`, { kind: "okulhaber" });
      // whoever sits nearby lends their notes, if they think well of the player
      if (!a.frozen && a.pals.length && a.steps < s.per && hash(w.seed, day, 83) < 0.05) {
        const pal = a.pals.find((id) => (w.npcs.find((n) => n.id === id)?.rel.player ?? 0) >= 14 && hasNumber(w, id));
        if (pal && planOn(w)) text(w, pal, pick2(w, ["Akşam çalışıyoruz, notları birleştirdik. Gelir misin?", "Üç soruyu çözemedik, senin aklın lazım. Bir saat?"]), { kind: "calisma", opts: [{ id: "gel", label: "Gelirim" }, { id: "yok", label: "Bu akşam olmaz" }], until: m + 11 * 60 });
      }
    }
  }
  // a week with the paper on the wall, and somebody has heard
  if (q.f.yeni && m > q.f.yeni + 6 * DAY && todOf(m) === hm(11)) {
    q.f.yeni = 0;
    q.f.haber = m;
  }
}
/** An evening over the same table: a step for the player, and the other thinks better of them. */
export function groupStudy(w: World, id: string, come: boolean): string {
  const p = w.player,
    a = p.school.at;
  if (!come || !a) {
    like(w, id, -1);
    return "Tamam, notları yine de yollarım.";
  }
  a.steps = r2(a.steps + 1.2 * sinksIn(w));
  like(w, id, 4);
  for (const o of a.pals) if (o !== id) like(w, o, 2);
  p.energy = Math.max(6, p.energy - 9);
  bump(p, "moral", 1.5);
  return pick2(w, ["Çözdük. Üçüncü soru yanlış basılmış meğer.", "Sen olmasan o konuyu geçmiştik."]);
}
/** What an old life is given: it is what they came with, whatever has happened since. */
export const ATTR_OF = (s: School): string => ATTR_LABELS[s.attr][0];
