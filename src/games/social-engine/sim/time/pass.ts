// Letting time go by. The days are lived, not summed up: every tick of them runs through the same `step` as when the
// player is watching, with the routine at the wheel. What this file adds is an eye that looks the street and the
// player's affairs over once a minute, and says "stop" when something has come up that is theirs to decide; and a
// notebook, from which the story of the days is told afterwards (sim/time/diary.ts).
import { evdenUzak } from "../yer.ts";
import type { Msg, World } from "../../core/types.ts";
import { DAY, TPM, dayOf, minuteOf, todOf } from "../../core/time.ts";
import { level } from "../../core/prices.ts";
import { r2, tl } from "../../core/money.ts";
import { dative } from "../../core/suffix.ts";
import { netWorth } from "../money/finance.ts";
import { OFFICES, sender } from "../phone.ts";
import { handOver, watch } from "./routine.ts";
import { heatingSeason, usesStove } from "./winter.ts";
import { whenWord } from "./agenda.ts";
import { momentView, ownToAnswer } from "../work/career.ts";
import { turfDef } from "../../world/crime/turf.ts";
import { areaName } from "../../world/district.ts";
import { step } from "../engine.ts";
import { ATTRS, learnt } from "../rpg.ts";
import { TOLD, carried, ofTheYear, paperFor, paperStep, sift, yearWhy, type Paper } from "./years.ts";

/** What stops the clock. The first of these weigh the most. */
export const WEIGHT = ["son", "can", "kavga", "polis", "hastane", "baskin", "mahkeme", "asker", "ev", "isten", "okul", "hal", "borc", "kira", "aile", "hastalik", "fatura", "dukkan", "mulk", "davet", "mesaj", "is"] as const;
export type StopKind = (typeof WEIGHT)[number];
/** Where to go about it: a page of the telephone, a counter, a neighbour, a corner of the street. */
export type Go = { app?: string; arg?: string; svc?: string; npc?: string; at?: [number, number]; tab?: string };
export type Stop = { k: StopKind; m: number; text: string; go?: Go; /** The message that can be answered on the spot. */ msg?: number; /** Something at work waits for an answer. */ ask?: true };

/** What the eye had seen a minute ago. It is looked with once for every minute that goes by, so everything here is a plain
 * number or something already there: nothing is put together, and nothing thrown away. */
type Eye = {
  msg: number; fight: boolean; over: boolean; held: string | null; owed: number; evicted: number; gas: number; /** How many of light, water and line have been cut. */ cut: number; coal: boolean; flu: boolean; ill: boolean;
  arrests: number; sabika: number; trial: number; hot: boolean; icra: number; stage: number; missed: number; late: number; kind: string; tier: number; prop: string | null | undefined; raid: number; kids: number; expecting: number; divorce: number; love: number; biz: boolean;
  /** What waits for an answer at work, by its minute and step; and the wage. */
  at: number;
  /** Guests at the door, by the minute they came; an evening of two families that is still to come. */
  visit: number; feast: number;
  aclik: boolean; saglik: boolean; moral: boolean; para: boolean; items: number;
};
const blank = (): Eye => ({ msg: 0, fight: false, over: false, held: null, owed: 0, evicted: 0, gas: 0, cut: 0, coal: false, flu: false, ill: false, arrests: 0, sabika: 0, trial: 0, hot: false, icra: 0, stage: 0, missed: 0, late: 0, kind: "", tier: 0, prop: undefined, raid: 0, kids: 0, expecting: 0, divorce: 0, love: 0, biz: false, at: 0, visit: 0, feast: 0, aclik: false, saglik: false, moral: false, para: false, items: 0 });
/** Bad enough to say so; once said, not again until it has got clearly better. */
const low = (was: boolean, v: number, at: number): boolean => v >= (was ? at - 12 : at);
function look(w: World, m: number, was: Eye, e: Eye): Eye {
  const p = w.player,
    f = p.fin,
    l = p.law,
    r = p.crew.raid;
  e.msg = p.phone.next;
  e.fight = w.fight !== null;
  e.over = !!w.over;
  e.held = p.held;
  e.owed = p.rent.owed;
  e.evicted = p.done.evicted ?? 0;
  e.cut = p.bills ? Object.keys(p.bills.cut).length : 0;
  e.gas = p.gas ?? 0;
  e.coal = !(p.coal ?? 0) && usesStove(p) && heatingSeason(m);
  e.flu = (p.body.flu ?? 0) > m;
  e.ill = p.body.ill;
  e.arrests = l.arrests;
  e.sabika = l.sabika;
  e.trial = l.trial;
  e.hot = l.heat >= (was.hot ? 20 : 25);
  e.icra = f.icra?.debt ?? 0;
  e.stage = f.icra?.stage ?? 0;
  e.missed = f.loan?.missed ?? 0;
  e.late = f.mortgage?.missed ?? 0;
  e.kind = p.home.kind;
  e.tier = p.home.tier;
  e.prop = p.home.prop;
  e.raid = r ? r.m : 0;
  e.kids = p.love.kids.length;
  e.expecting = p.love.expecting;
  e.divorce = p.love.divorce?.until ?? 0;
  e.love = p.love.stage;
  e.biz = p.biz !== null || p.shop !== null;
  e.at = p.career.at ? p.career.at.m * 8 + (p.career.at.step ?? 0) + 1 : 0;
  e.visit = p.family?.visit && m >= p.family.visit.from ? p.family.visit.from : 0;
  e.feast = (p.love.stage === 3 && p.love.plan?.on?.m) || 0;
  e.aclik = low(was.aclik, p.hunger, 93);
  e.saglik = low(was.saglik, 100 - p.stats.saglik, 75);
  e.moral = low(was.moral, 100 - p.stats.moral, 88);
  e.para = p.money + f.bank < (was.para ? 25 : 5);
  e.items = p.house.items.length + p.house.box.length;
  return e;
}

/** Words that come from somebody but call for nobody. */
const GREETING = new Set(["selam", "cuma"]),
  MINOR = new Set(["hos", "tuzak", "maas"]);
const short = (t: string): string => (t.length > 96 ? `${t.slice(0, 94).replace(/\s+\S*$/, "")}…` : t);
/** What a message is, for whoever is letting time go by; null if it can wait in the telephone. */
export function weigh(w: World, q: Msg, quiet: string[]): Stop | null {
  if (q.read || MINOR.has(q.kind)) return null;
  if (q.ref?.startsWith("sube:")) return { k: "borc", m: q.m, text: short(q.text), go: { app: "dukkan", arg: "sube" }, msg: q.id };
  const from = sender(w, q.from),
    greeting = GREETING.has(q.kind),
    money = q.kind === "kira" || q.kind === "paket" || q.kind === "fatura" || q.kind === "karthazir" || q.kind === "bes" || q.from === "sukran" || q.from === "gsm" || q.from === "banka" || q.from === "galeri" || q.from === "kiralik";
  if (greeting ? quiet.includes("selam") : money ? quiet.includes("para") && (q.from !== "banka" || q.kind === "karthazir") : false) return null;
  // word from a friend can be left unread too, but not a debt, a warning, or word from the street
  if (!greeting && !money && !OFFICES[q.from] && ["davet", "zaman", "borc", "hikaye", "bilgi", "yaris"].includes(q.kind) && quiet.includes("mesaj")) return null;
  const s = (k: StopKind, text: string, go: Go = { app: "konu", arg: q.from }): Stop => ({ k, m: q.m, text, go, msg: q.id });
  // the front page of the first of January says what a day's work is worth now: once a year that is worth looking up for
  if (q.from === "gazete") return quiet.includes("mesaj") ? null : s("mesaj", `${from}: “${short(q.text)}”`);
  if (q.kind === "davet" && w.player.routine.invite !== "sor") return null; // the character answers those
  if (q.kind === "davet") return s("davet", `${from} seni ${whenWord(w, q.n!)} için ${q.ref?.includes("ev") ? "evinde" : "çayda"} görmek istiyor.`);
  if (q.kind === "zaman") return s("davet", `${from} ne zaman buluşacağınızı soruyor.`);
  if (q.kind === "borc") return s("borc", `${from} senden ${tl(q.n!)} borç istiyor.`);
  if (q.kind === "kira" || q.from === "sukran") return s("kira", `${from} kirayı yazdı: “${short(q.text)}”`);
  if (q.kind === "paket") return s("fatura", "Telefon paketin bitti; yenilenmezse kimse sana ulaşamaz.");
  if (q.kind === "fatura") return s("fatura", short(q.text), { app: "banka", arg: "fatura" });
  if (q.kind === "karthazir" || q.kind === "bes") return quiet.includes("para") ? null : s("mesaj", `${from}: “${short(q.text)}”`);
  if (q.from === "banka") return s("borc", `Banka yazdı: “${short(q.text)}”`);
  if (q.from === "galeri" || q.from === "kiralik") return s("fatura", `${from}: “${short(q.text)}”`);
  if (q.from === "karakol") return s(/^Plaka/.test(q.text) ? "polis" : "ev", `Polis Merkezi yazdı: “${short(q.text)}”`);
  if (q.kind === "saat") return s("hastalik", `Kolundaki saat titredi: “${short(q.text)}”`);
  if (q.kind === "sinav") return s("is", "Ehliyet sınavına girme hakkın açıldı.");
  if (q.kind === "alici") return s("is", `Aracına alıcı çıktı: ${tl(q.n!)} veriyor.`);
  if (q.kind === "elden") return s("is", `${from} ilanındaki mal için yazdı.`);
  if (q.kind === "celp") return s("asker", short(q.text));
  if (q.from === "sube") return s("asker", `Şubeden: “${short(q.text)}”`);
  if (q.kind === "okulhaber") return s("okul", short(q.text), { app: "okul" });
  if (q.kind === "calisma") return s("okul", `${from}, sınıftan: “${short(q.text)}”`);
  if (q.kind === "ayrilik") return s("aile", `${from} yazdı: “${short(q.text)}”`);
  if (q.kind === "iskolu") return s("isten", `${short(q.text)}`, { app: "is" });
  if (q.from === "memleket") return quiet.includes("aile") ? null : s("aile", `Memleketten: “${short(q.text)}”`, { app: "aile" });
  if (q.kind === "ozlem") return s("aile", `${from} yazdı: “${short(q.text)}”`);
  if (q.kind === "isteklif") return s("is", `${from} sana iş bulmuş: “${short(q.text)}”`);
  if (q.kind === "masa" || q.from === "keten" || q.from === "bulut") return s("baskin", `${from}: “${short(q.text)}”`);
  if (q.kind === "faizci" || q.from === "sabri" || q.from === "munir") return s("borc", `${from}: “${short(q.text)}”`);
  if (q.kind === "vergi") return s("dukkan", `${from}: “${short(q.text)}”`);
  if (q.from === "not") return quiet.includes("mesaj") ? null : s("mesaj", `Kendine not: “${short(q.text)}”`);
  if (q.from === "saglik") return s("hal", `${from}: “${short(q.text)}”`);
  if (q.from === "garaj" || q.from === "usta") return s("mesaj", `${from}: “${short(q.text)}”`, { app: "arac" });
  if (q.from === "isyeri") return quiet.includes("is") ? null : s("is", `İş yerinden: “${short(q.text)}”`, { app: "is" });
  if (q.kind === "siparis") return s("is", `${from} iş soruyor: “${short(q.text)}”`, { app: "is" });
  if (q.kind === "kirazam") return s("mulk", `${from}: “${short(q.text)}”`, { app: "mulk" });
  if (q.from === "kiraci" || (q.from === "nevzat" && q.ref?.startsWith("mulk:"))) return quiet.includes("is") ? null : s("mulk", `${from}: “${short(q.text)}”`, { app: "mulk" });
  if (["toptan", "sgk", "saadet", "nevzat"].includes(q.from)) return quiet.includes("is") ? null : s("dukkan", `${from}: “${short(q.text)}”`, { app: "dukkan" });
  if (q.kind === "gece") return s("mesaj", "Gizli numaradan bir gece işi teklif edildi.");
  if (q.kind === "hikaye") return s("mesaj", `${from} seninle yüz yüze konuşmak istiyor.`, { npc: q.from, app: "konu", arg: q.from });
  if (q.kind === "tayfa" && q.ref?.startsWith("baskin")) return s("baskin", `Tayfadan haber: “${short(q.text)}”`);
  if (q.from === "anne") return s("mesaj", `Bir anne yazdı: “${short(q.text)}”`);
  if (q.kind === "tayfa") return s("mesaj", `${from}, tayfadan: “${short(q.text)}”`);
  return s("mesaj", `${from} yazdı: “${short(q.text)}”`);
}

/** Under which heading a question about money stops the clock. */
export const moneyStop = (id: string): StopKind => (id === "kur" ? "borc" : id === "gun" || id === "gunde" ? "davet" : "ev");
const NOTHING: Stop[] = [];
/** Whether there is anything to be judged at all: nothing has changed under the eye, and nothing falls due this minute. */
function calmMinute(p: World["player"], a: Eye, b: Eye, m: number): boolean {
  for (const x of p.phone.ious) if (x.due === m) return false;
  return (
    a.msg === b.msg && a.held === b.held && a.fight === b.fight && a.over === b.over && a.owed === b.owed && a.gas === b.gas && a.cut === b.cut && a.coal === b.coal && a.flu === b.flu && a.ill === b.ill && a.hot === b.hot && a.evicted === b.evicted &&
    a.arrests === b.arrests && a.sabika === b.sabika && a.trial === b.trial && a.icra === b.icra && a.stage === b.stage && a.missed === b.missed && a.late === b.late && a.kind === b.kind && a.tier === b.tier && a.prop === b.prop && a.raid === b.raid &&
    a.kids === b.kids && a.expecting === b.expecting && a.divorce === b.divorce && a.love === b.love && a.biz === b.biz && a.at === b.at && a.visit === b.visit && a.feast === b.feast && a.aclik === b.aclik && a.saglik === b.saglik && a.moral === b.moral && a.para === b.para && a.items === b.items &&
    b.trial - m !== 16 * 60 && b.raid - m !== 20
  );
}
/** Everything that has come up in this minute, the weightiest first. */
function judge(w: World, a: Eye, b: Eye, m: number, quiet: string[]): Stop[] {
  const p = w.player;
  if (calmMinute(p, a, b, m)) return NOTHING;
  const out: Stop[] = [],
    say = (k: StopKind, text: string, go?: Go): void => void out.push({ k, m, text, ...(go ? { go } : {}) });
  if (b.over && !a.over) say("son", "Hayatın burada bitti.");
  if (b.fight && !a.fight) say("kavga", w.fight!.why === "soygun" ? "Karanlıkta biri önünü kesti." : w.fight!.why === "hirsiz" ? "Evde bir hırsızla burun buruna geldin." : `${w.fight!.name} karşına dikildi.`);
  if (b.held !== a.held) {
    if (b.held === "nezaret" || b.held === "tutuklu") say("polis", b.held === "tutuklu" ? "Tutuklandın; duruşmayı içeride bekliyorsun." : "Polis seni aldı; bu gece nezarettesin.", { svc: "avukat" });
    if (b.held === "cezaevi") say("mahkeme", `Hapis cezası aldın; ${Math.ceil((p.sleepUntil - m) / DAY)} gün içeridesin.`);
    if (b.held === "hastane") say("hastane", "Yere yığıldın; gözünü hastanede açtın.");
    if (a.held === "asker") say("asker", w.toast?.text ?? "Tezkereyi aldın, döndün.");
    if (a.held === "memleket") say("aile", w.toast?.text ?? "Memleketten döndün.", { app: "aile" });
    if (a.held === "uzak") say("ev", w.toast?.text ?? "Döndün.");
    if (b.held === "kaldirim") say("hal", "Uykusuzluktan olduğun yerde sızdın.");
    if (a.held === "cezaevi" || a.held === "nezaret" || a.held === "tutuklu") if (!b.held) say("polis", (a.held === "cezaevi" && w.toast?.text) || "Dışarıdasın. Mahalle bıraktığın yerde, sen biraz değiştin.");
  }
  if (b.arrests === a.arrests && b.sabika > a.sabika && !out.length) say("mahkeme", "Sabıkana yeni bir satır eklendi.", { svc: "karakol" });
  if (b.trial && !a.trial && !out.some((q) => q.k === "polis")) say("mahkeme", `Hakkında dava açıldı: ${whenWord(w, b.trial)}.`, { svc: "avukat" });
  if (!b.trial && a.trial && !p.held) say("mahkeme", w.toast?.text ?? "Mahkeme kararını verdi.", { svc: "avukat" });
  if (b.trial && b.trial - m === 16 * 60) say("mahkeme", `Yarın ${whenWord(w, b.trial).split(" ")[1]} saatinde duruşman var${p.law.lawyer ? "" : "; avukatın yok"}.`, { svc: "avukat" });
  if (b.hot && !a.hot) say("polis", "Polis adını sormaya başladı; bir süre ortalıkta görünmemek iyi olur.", { svc: "avukat" });
  if (b.evicted > a.evicted) say("ev", "Evden çıkarıldın; eşyaların bodrum kata indi.", { app: "banka" });
  else if (b.kind !== a.kind || b.tier !== a.tier || b.prop !== a.prop) say("ev", w.toast?.tick === w.tick ? w.toast.text : "Banka evini sattırdı; yeni bir çatı bulman gerek.", { svc: "emlak" });
  if (b.items < a.items) say("ev", "Evine hırsız girdi.", { app: "konu", arg: "karakol" });
  if (b.raid && b.raid !== a.raid) say("baskin", `${turfDef(p.crew.raid!.turf).of} köşesine baskın geliyor: ${whenWord(w, p.crew.raid!.m)}.`, { app: "tayfa" });
  if (p.crew.raid?.come && m === Math.max(p.crew.raid.m - 20, 0)) say("baskin", `Baskına yirmi dakika var; ${turfDef(p.crew.raid.turf).of} köşesinde olacağını söylemiştin.`, { at: [...turfDef(p.crew.raid.turf).corner] });
  if (b.icra > a.icra || b.stage > a.stage) say("borc", b.stage > a.stage && b.stage === 2 ? "Haciz memurları kapıdaydı; kazancının dörtte biri kesilecek." : `Hakkında icra takibi başladı: ${tl(b.icra)}.`, { app: "banka" });
  if (b.missed > a.missed || b.late > a.late) say("borc", "Kredi taksitin ödenemedi; hesapta yeterli para yoktu.", { app: "banka" });
  for (const x of p.phone.ious) if (x.v < 0 && m === x.due) say("borc", `Bugün ${dative(sender(w, x.who))} ${tl(-x.v)} borcunun günü.`, { app: "banka" });
  if (b.owed > a.owed && !quiet.includes("para")) say("kira", `Kira günü geldi: ${tl(b.owed)}.`, { app: "banka" });
  const away = p.held === "asker"; // the stove and the gas are nobody's worry there
  if (b.gas > a.gas && !away) say("fatura", `Doğalgaz faturası ödenemedi, gaz kesildi: ${tl(b.gas)}.`, { tab: "life" });
  if (b.cut > a.cut && !away) say("fatura", w.toast?.tick === w.tick ? w.toast.text : "Evde bir şey kesildi.", { app: "banka", arg: "fatura" });
  if (b.coal && !a.coal && !away && !quiet.includes("para")) say("fatura", "Kömürün kalmadı; soba bu gece yanmayacak.", { tab: "life" });
  if (b.kids > a.kids) say("aile", `${p.love.kids.at(-1)!.name} dünyaya geldi.`);
  if (b.expecting && !a.expecting) say("aile", "Bir bebeğiniz olacak.");
  if (b.divorce && !a.divorce) say("aile", "Eşin boşanma davası açtı.", { svc: "nikah" });
  if (b.visit && !a.visit) say("aile", w.toast?.tick === w.tick ? w.toast.text : "Memleketten geldiler, kapıdalar.", { app: "aile" });
  if (a.feast && !b.feast && b.love === 3 && a.love === 3 && !b.at && !p.held) say("aile", w.toast?.tick === w.tick ? w.toast.text : "İki aile seni bekledi.", { app: "aile", arg: "dugun" });
  if (b.love < a.love) say("aile", a.love === 4 ? "Evliliğin bitti." : "Aranızdaki şey bitti.");
  if (a.biz && !b.biz) say("borc", w.toast?.tick === w.tick ? w.toast.text : "İşin battı; kepengi indirdiler.", { app: "banka" });
  if (b.at && b.at !== a.at && p.career.at) {
    const v = momentView(w)!;
    if (p.career.at.k === "aile") {
      if (!quiet.includes("aile") || ownToAnswer(p.career.at)) out.push({ k: "aile", m, text: p.career.at.id === "ara" ? `${v.who.name} arıyor. ${v.text}` : v.text, ask: true });
    } else if (p.career.at.k === "takvim") {
      // the days of the calendar: for whoever does not want to miss them, and what is one's own to say in any case
      if (ownToAnswer(p.career.at) || !quiet.includes("takvim")) out.push({ k: "davet", m, text: v.text, ask: true });
    } else if (p.career.at.k === "para") {
      if (!quiet.includes("para") || ownToAnswer(p.career.at)) out.push({ k: moneyStop(p.career.at.id), m, text: v.text, ask: true });
    } else if (p.career.at.k === "kiraci" || p.career.at.k === "kapi") {
      if (!quiet.includes("is")) out.push({ k: "mulk", m, text: v.text, ask: true });
    } else if (p.career.at.k === "can") out.push({ k: "can", m, text: `${v.title}. ${v.text}`, ask: true }); // whatever has been left to the character, never this
    else if (p.career.at.k === "un" || p.career.at.k === "mah" || p.career.at.k === "aks" || p.career.at.k === "dis") {
      if (!quiet.includes("mesaj") || ownToAnswer(p.career.at)) out.push({ k: "davet", m, text: `${v.title}. ${v.text}`, ask: true });
    } else if (p.career.at.k === "hal") {
      // a pan on fire, what one wants of a life, an evening one has paid for: never passed over; whether the stove is off, only for whoever wants to hear it
      if (!quiet.includes("saglik") || ownToAnswer(p.career.at)) out.push({ k: "hal", m, text: `${v.title}. ${v.text}`, ask: true });
    } else if (p.career.at.k === "huy") {
      // an evening somebody inside speaks up in: for whoever would rather not hear of the ordinary ones
      if (!quiet.includes("saglik") || ownToAnswer(p.career.at)) out.push({ k: "hal", m, text: `${v.title}. ${v.text}`, ask: true });
    } else if (p.career.at.k !== "an" && p.career.at.k !== "dukkan") out.push({ k: p.career.at.k === "asker" ? "asker" : p.career.at.k === "icerde" ? "polis" : p.career.at.k === "nizam" ? "baskin" : p.career.at.k === "sinav" ? "okul" : "is", m, text: `${v.title}. ${v.text}`, ask: true });
    else if (!quiet.includes("is")) out.push({ k: "is", m, text: v.text, ask: true });
  }
  if (!quiet.includes("saglik")) {
    if (b.flu && !a.flu) say("hastalik", "Grip oldun; ilaç iki günde toparlar.", { svc: "eczane" });
    if (b.ill && !a.ill) say("hastalik", "Bir şey kapmışsın; bakılmadan geçmeyecek. Köşe Han, giriş kat.", { svc: "saglik" });
  }
  if (b.aclik && !a.aclik) say("hal", p.money < 2 ? "Karnın aç, cebinde yemek parası yok." : `Açlıktan başın dönüyor; ${areaName(p.x, p.y)} civarındasın.`);
  if (b.saglik && !a.saglik) say("hal", "Sağlığın iyi değil; böyle giderse yığılıp kalacaksın.", { svc: "eczane" });
  if (b.moral && !a.moral) say("hal", "İçinden hiçbir şey yapmak gelmiyor; moralin dipte.");
  // at whatever hour that is: whoever has been to sleep on a pavement finds out at two in the morning
  if (b.para && !a.para && !away) say("hal", `Paran bitti: ${tl(p.money + p.fin.bank)}.`);
  // what has been written: whatever says the same thing as something above is not said twice
  if (b.msg > a.msg)
    for (const q of p.phone.msgs) {
      if (q.id < a.msg) continue;
      const s = weigh(w, q, quiet);
      if (!s) continue;
      const twin = out.find((x) => x.k === s.k && ["baskin", "ev", "fatura", "kira"].includes(s.k));
      if (twin) twin.msg ??= s.msg;
      else out.push(s);
    }
  return out.sort((x, y) => WEIGHT.indexOf(x.k) - WEIGHT.indexOf(y.k));
}

// ---- the passing itself ---------------------------------------------------------------------------------------------------------
/** How things stood when the time began to pass: what the story is told against. */
export type Start = { m: number; money: number; worth: number; rel: Record<string, number>; attr: Record<string, number>; level: number; stats: Record<string, number>; done: Record<string, number>; met: number; rent: number; learnt: Record<string, number>; /** How high prices stood (core/prices.ts). */ lev?: number };
export type Pass = {
  from: number;
  to: number;
  eye: Eye;
  /** The other pair of glasses: the two are worn in turn. */
  spare: Eye;
  start: Start;
  /** Net by heading for the year, and gross flows for the player. Revaluation is neither income nor spending. */
  purse: Record<string, number>;
  received: number;
  spent: number;
  seen: number;
  /** What was said in the street meanwhile, worth telling. */
  news: { m: number; text: string }[];
  feedAt: number;
  stops: Stop[];
  /** Days on which something was done: work, sport, company. */
  days: Record<string, number[]>;
  /** Of a year only the first month is lived (sim/time/years.ts). */
  paper?: Paper;
};
export const PASSES = { yarin: "Yarına", hafta: "Haftaya", ay: "Aya", yil: "Seneye" } as const;
/** Start from the next alarm, or keep the current hour when repeating a pass (e.g. after discharge). */
export function passTo(w: World, how: keyof typeof PASSES, repeat = false): number {
  const m = minuteOf(w),
    wake = w.player.routine.wake,
    next = repeat ? m + DAY : (todOf(m) < wake - 30 ? dayOf(m) : dayOf(m) + 1) * DAY + wake;
  return next + (how === "hafta" ? 6 : how === "ay" ? 29 : how === "yil" ? 29 + TOLD : 0) * DAY;
}
/** Why a year cannot go by at once just now, though a month could; "" if it can. */
export { yearWhy };
/** What of the year is worth a sentence at the end of it. */
export const yearSaid = (w: World, pass: Pass): string[] => (pass.paper?.on ? ofTheYear(w, pass.paper) : []);
/** Whether time can be let go by just now, and if not, why. */
export function passWhy(w: World): string | null {
  const p = w.player;
  if (w.over) return "Bu hayat bitti.";
  if (w.fight) return "Kavganın ortasındasın.";
  if (w.convo) return "Önce konuşmanı bitir.";
  if (evdenUzak(w)) return "Başka semttesin. Günler evde geçirilir; önce eve dön.";
  if (p.opening?.at || (p.opening && dayOf(minuteOf(w)) < 1)) return "Bugün ilk günün; bugünü kendin yaşa.";
  return null;
}
const starting = (w: World): Start => {
  const p = w.player;
  return { m: minuteOf(w), money: p.money + p.fin.bank, worth: netWorth(w), rel: Object.fromEntries(w.npcs.map((n) => [n.id, n.rel.player ?? 0])), attr: { ...p.rpg.attr }, level: p.rpg.level, stats: { ...p.stats }, done: { ...p.done }, met: Object.keys(p.met).length, rent: p.rent.owed, learnt: Object.fromEntries(ATTRS.map((a) => [a, learnt(p, a)])), ...(level() === 1 ? {} : { lev: level() }) };
};
export function beginPass(w: World, to: number, year = false): Pass {
  const pass: Pass = { from: minuteOf(w), to, eye: look(w, minuteOf(w), blank(), blank()), spare: blank(), start: starting(w), purse: {}, received: 0, spent: 0, seen: w.player.money + w.player.fin.bank, news: [], feedAt: minuteOf(w), stops: [], days: {}, ...(year ? { paper: paperFor(Math.max(to - TOLD * DAY, minuteOf(w) + 14 * DAY)) } : {}) };
  handOver(w, true);
  return pass;
}
/** The clock is stopped while a choice is made. No minute sees that payment, and time may end here. */
export function atStop(w: World, pass: Pass): { change: number; rent: number } {
  const p = w.player,
    change = r2(p.money + p.fin.bank - pass.seen),
    rent = Math.max(0, Math.min(-change, r2(pass.eye.owed - p.rent.owed)));
  return { change, rent };
}
/** Go on after a stop. Keep the decision out of the recurring income and expenses used to project a year. */
export function resumePass(w: World, pass: Pass): void {
  const { change, rent } = atStop(w, pass);
  if (rent) file(pass, "kira", -rent);
  if (change + rent) file(pass, "seçim", change + rent);
  turn(w, pass, minuteOf(w));
  pass.seen = w.player.money + w.player.fin.bank;
  pass.feedAt = Math.max(pass.feedAt, minuteOf(w));
  handOver(w, true);
}
/** Look again; what was seen before is handed back. */
function turn(w: World, pass: Pass, m: number): Eye {
  const was = pass.eye;
  pass.eye = look(w, m, was, pass.spare);
  pass.spare = was;
  return was;
}
function file(pass: Pass, k: string, by: number): void {
  pass.purse[k] = (pass.purse[k] ?? 0) + by;
  if (k === "erime") return;
  if (by > 0) pass.received += by;
  else pass.spent -= by;
}
/** Whether a day has seen something. */
const mark = (pass: Pass, k: string, day: number): void => {
  const l = (pass.days[k] ??= []);
  if (l[l.length - 1] !== day) l.push(day);
};
const WORKS = new Set(["mesai", "is", "sor", "teslim", "pazar", "olta", "sat"]);

/** What passes through the player's own hands is written down under what it was for as it happens. */
let noted: Pass | null = null,
  told = 0;
const note = (k: string, by: number): void => {
  file(noted!, k || "diğer", by);
  told += by;
};
/** One minute more. Returns what stops the clock, or nothing. */
export function passMinute(w: World, pass: Pass): Stop[] {
  const p = w.player,
    gigs = p.done.gig ?? 0;
  noted = pass;
  told = 0;
  watch.purse = note;
  // from here on the year is told, not lived, unless somebody has been carried off in it: that is lived to its end
  const told_ = pass.paper && minuteOf(w) >= pass.paper.from && !w.fight && !carried(p.held) ? pass.paper : null;
  if (told_) paperStep(w, told_, pass);
  else {
    do step(w);
    while (w.tick % TPM && !w.over);
  }
  watch.purse = null;
  const m = minuteOf(w),
    day = dayOf(m),
    now = p.money + p.fin.bank,
    rest = now - pass.seen - told;
  // what came or went without the player's hand in it: a shift paid out, a rent received, a debt swept away
  if (Math.abs(rest) > 0.004) file(pass, (p.done.gig ?? 0) > gigs ? "vardiya" : rest > 0 ? "gelen" : "giden", rest);
  pass.seen = now;
  const at = p.held === "mesai" || p.held === "dukkan" || p.held === "vardiya" || p.held === "pazar" || p.held === "kurek" ? "is" : p.held === "idman" || p.held === "halisaha" ? "spor" : (p.routine.at?.k ?? "");
  if (WORKS.has(at) && todOf(m) % 10 === 0) mark(pass, "is", day);
  if (at === "spor" || at === "kosu") mark(pass, "spor", day);
  if (at === "dost" || at === "soz") mark(pass, "dost", day);
  // the street's own news, before it scrolls away
  if (m - pass.feedAt >= 30) {
    for (const f of w.feed) if (f.m > pass.feedAt && f.m <= m) pass.news.push(f);
    if (pass.news.length > 160) pass.news.splice(0, pass.news.length - 160);
    pass.feedAt = m;
  }
  const was = turn(w, pass, m);
  let stops = judge(w, was, pass.eye, m, p.routine.quiet);
  if (told_) stops = sift(w, told_, stops);
  if (stops.length) pass.stops.push(...stops);
  return stops;
}
const share = (m: number, from: number, to: number): number => Math.max(0, Math.min(1, (m - from) / Math.max(1, to - from)));
/** How far it has got. The month of a year that is lived takes longer to go by than the eleven that are told. */
export function passed(w: World, pass: Pass): number {
  const m = minuteOf(w),
    y = pass.paper?.from;
  return !y || y <= pass.from ? share(m, pass.from, pass.to) : 0.68 * share(m, pass.from, y) + 0.32 * share(m, y, pass.to);
}
/** The wheel back to the player. */
export function endPass(w: World): void {
  handOver(w, false);
}
