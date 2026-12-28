// What only a few quarters have, each with its own rules: a covered bazaar where the first price is a greeting; the boat up the Bosporus, with one more
// thing to see on every trip; a home match every other weekend; the paddock at the races. Daramcık has a team as well, on its artificial turf. It hangs
// on the places of a quarter (mekan.ts) and comes after the first screen. Everything new is drawn from the life's second dice.
import type { World } from "../../core/types.ts";
import { DAY, DAY_NAMES, clockText, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, pick2, rnd2 } from "../../core/rng.ts";
import { tl } from "../../core/money.ts";
import type { Mekan } from "../../world/areas/mekan.ts";
import { GOODS } from "../../world/money/goods.ts";
import { BOGAZ, CARSI, HATLAR, ESYA, MAC, MAHALLELER, PADOK, RAKIPLER, TAKIM, TUR, type Hat } from "../../world/play/semtoyun.ts";
import { AV, CARSI_PL, ESYA_PL, KARANLIK, NEON, WISLA } from "../../world/play/varsovaoyun.ts";
import { FIRST } from "../../world/district.ts";
import { faytonAct, faytonGrup } from "./ada.ts";
import { kampusAct, kampusGrup, kampusYeri } from "../work/bogazici.ts";
import { duy } from "../body/duygu.ts";
import { lodos } from "../body/fate.ts";
import { hold } from "../body/vice.ts";
import type { Group } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { kept, roomFor, worth } from "../money/trade.ts";
import { benimki } from "../money/ozel.ts";
import { chanceOf } from "../people/story.ts";
import { train } from "../rpg.ts";
import { bump, unwind } from "../stats.ts";
import { burasi, ulkesi } from "../yer.ts";
import { racesOf, RACE_TIMES } from "./gamble.ts";

const clamp = (v: number, lo = 0, hi = 100): number => Math.max(lo, Math.min(hi, v));
const r5 = (v: number): number => Math.max(5, Math.round(v / 5) * 5);
const kapi = (off: string): { off?: string } => (off ? { off } : {});
const ZAR = (v: number): string => ` · 🎲 %${Math.round(v * 100)}`;
const gunu = (w: World): number => dayOf(minuteOf(w));
const bugun = (w: World, k: string): boolean => w.player.done[k] === gunu(w);
const parasi = (w: World, v: number): string => (w.player.money + w.player.fin.bank < v ? "para yetmiyor" : "");
const buyuk = (t: string): string => t.replace(/^./, (c) => c.toLocaleUpperCase("tr"));

// ---- the covered bazaar ----------------------------------------------------------------------------------------------------------------------------------
/** What is said over the counter, and what lies on it: in the yard in Praga they are others. */
const sozu = (w: World): typeof CARSI => (ulkesi(burasi(w)) === "pl" ? { ...CARSI, ...CARSI_PL } : CARSI), esyasi = (w: World): Record<string, string> => (ulkesi(burasi(w)) === "pl" ? ESYA_PL : ESYA);
type Tezgah = { k: string; cond: number; flaw: boolean; ilk: number; dip: number };
/** The three things on the counter today. */
export function tezgah(w: World, q: Pick<Mekan, "id">): Tezgah[] {
  const g = gunu(w), key = hashStr(q.id), mal = Object.keys(esyasi(w));
  return [0, 1, 2].map((i) => {
    const k = mal[(Math.floor(hash(w.seed ^ key, g, 3) * mal.length) + i * (mal.length % 5 ? 5 : 3)) % mal.length], h = (n: number): number => hash(w.seed ^ key, g * 7 + i, n), cond = 42 + Math.floor(h(5) * 54), flaw = h(6) < 0.4;
    return { k, cond, flaw, ilk: r5(worth(k, cond, false) * (1.55 + h(7) * 0.7)), dip: r5(worth(k, cond, flaw) * (0.8 + h(8) * 0.2)) };
  });
}
const pazar = (w: World, q: Pick<Mekan, "id">) => (w.player.pazarlik?.y === q.id && w.player.pazarlik.g === gunu(w) ? w.player.pazarlik : undefined);
const elSans = (w: World): number => chanceOf(w.player, { attr: "zihin", diff: 4 }), dilSans = (w: World, sabir: number): number => clamp(chanceOf(w.player, { attr: "karizma", diff: 5 }) - (3 - sabir) * 0.06, 0.05, 0.95);
export function carsiGrup(w: World, q: Pick<Mekan, "id">): Group[] {
  const t = pazar(w, q);
  if (bugun(w, `cr:${q.id}`)) return [{ title: "Tezgâh", note: ulkesi(burasi(w)) === "pl" ? "Bugün bir tezgâhta yeterince konuştun. Avlu yarın da burada." : "Bugün bir tezgâhta yeterince konuştun. Çarşı yarın da kapalı çarşı.", actions: [] }];
  if (!t) return [{ title: "Tezgâhta üç şey", note: sozu(w).not, actions: tezgah(w, q).map((m, i) => ({ id: `sec${"abc"[i]}`, label: `${GOODS[m.k].name} · ${tl(m.ilk)}` })) }];
  const m = tezgah(w, q)[t.i];
  return [{
    title: GOODS[m.k].name, note: esyasi(w)[m.k], lines: [["İstiyor", tl(t.iste)], ["Sabrı", ["bitti", "az kaldı", "var", "bol"][t.sabir]]], actions: [
      { id: "elle", label: `Eline al, bak${ZAR(elSans(w))}`, ...kapi(t.elle ? "baktın" : "") },
      { id: "yari", label: `“Yarısı” de${ZAR(dilSans(w, t.sabir))}`, ...kapi(t.iste <= m.dip ? "daha inmez" : "") },
      ...(t.elle === 2 && m.flaw && !t.kusur ? [{ id: "kusur", label: "Kusurunu göster" }] : []),
      { id: "yuru", label: "Dön, yürü" },
      { id: "al", label: `Al · ${tl(t.iste)}`, ...kapi(parasi(w, t.iste)) },
    ],
  }];
}
export function carsiAct(w: World, q: Pick<Mekan, "id">, id: string): string {
  const p = w.player, t = pazar(w, q), son = (): void => {
    delete p.pazarlik;
    p.done[`cr:${q.id}`] = gunu(w);
  };
  if (id.startsWith("sec")) {
    const i = "abc".indexOf(id[3]), m = tezgah(w, q)[i];
    p.pazarlik = { y: q.id, g: gunu(w), i, iste: m.ilk, sabir: 3 };
    return esyasi(w)[m.k];
  }
  if (!t) return "";
  const m = tezgah(w, q)[t.i];
  if (id === "elle") {
    const ok = rnd2(w) < elSans(w);
    t.elle = ok ? 2 : 1;
    train(w, "zihin", ok ? 5 : 3);
    hold(w, "semt", 5);
    if (!ok) return `🎲 Tutmadı. ${pick2(w, sozu(w).gormedin)}`;
    return `🎲 Tuttu. ${m.flaw ? pick2(w, sozu(w).kotu).replace("{kusur}", GOODS[m.k].flaw).replace(/^./, (c) => c.toLocaleUpperCase("tr")) : pick2(w, sozu(w).iyi)}`;
  }
  if (id === "yari") {
    const ok = rnd2(w) < dilSans(w, t.sabir);
    train(w, "karizma", ok ? 5 : 3);
    hold(w, "semt", 6);
    if (ok) {
      t.iste = Math.max(m.dip, r5(t.iste - (t.iste - m.dip) * 0.5));
      return `🎲 Tuttu. ${pick2(w, sozu(w).indi)} Şimdi ${tl(t.iste)}.`;
    }
    t.sabir--;
    if (t.sabir > 0) return `🎲 Tutmadı. ${pick2(w, sozu(w).inmedi)}`;
    son();
    return `🎲 Tutmadı. ${sozu(w).kustu}`;
  }
  if (id === "kusur") {
    t.kusur = 1;
    t.iste = Math.max(m.dip, r5(t.iste * 0.78));
    return `${pick2(w, sozu(w).kusur)} Şimdi ${tl(t.iste)}.`;
  }
  if (id === "yuru") {
    if (!t.yuru && t.iste > m.dip * 1.08 && rnd2(w) < 0.64) {
      t.yuru = 1;
      t.iste = Math.max(m.dip, r5(t.iste * 0.74));
      train(w, "sokak", 4);
      return `${pick2(w, sozu(w).cagirdi)} ${tl(t.iste)}.`;
    }
    son();
    return pick2(w, sozu(w).gitti);
  }
  if (id === "al") {
    const e = p.elden;
    if (kept(e) + (GOODS[m.k].big ? 2 : 1) > roomFor(w)) return sozu(w).yer;
    if (!fromPurse(w, t.iste, "elden")) return "Para yetmiyor.";
    e.items.push({ id: e.next++, k: m.k, paid: t.iste, cond: m.cond, flaw: m.flaw, known: t.elle === 2, fixed: false, ask: 0, since: minuteOf(w) });
    const ucuz = t.iste <= m.dip * 1.05;
    bump(p, "moral", ucuz ? 6 : 3);
    p.done.carsi = (p.done.carsi ?? 0) + 1;
    son();
    return `${pick2(w, sozu(w).aldin)} Telefonunda, Elden sayfasında duruyor.`;
  }
  return "";
}

// ---- up the Bosporus --------------------------------------------------------------------------------------------------------------------------------------
const TUR_TL = 15;
const gordu = (w: World, y: "avrupa" | "anadolu"): number[] => BOGAZ[y].map((_, i) => i).filter((i) => w.player.done[`bt:${y}:${i}`]);
/** The boat that leaves from here, where it is not the one up the Bosporus. */
type HatId = keyof typeof HATLAR | "wisla";
const hatOf = (k: HatId): Hat => (k === "wisla" ? WISLA : HATLAR[k]);
const hatti = (w: World): HatId | undefined => ({ balat: "halic", eyupsultan: "halic", adalar: "ada", staremiasto: "wisla" } as const)[burasi(w) as "balat"];
const hatta = (w: World, k: HatId): number[] => hatOf(k).yer.map((_, i) => i).filter((i) => w.player.done[`bt:${k}:${i}`]);
function hatGrup(w: World, k: HatId): Group[] {
  const h = hatOf(k), l = k !== "wisla" && lodos(w, gunu(w)), ay = dateOf(minuteOf(w)).mo, off = h.aylar && !h.aylar.includes(ay) ? `${ay > h.aylar[0] ? "seneye " : ""}mayısta` : l ? "lodos var" : bugun(w, "bt") ? "bugün gittin" : parasi(w, h.tl) || (w.player.energy < 6 ? "gözün kapanıyor" : "");
  return [{ title: h.ad, note: l ? TUR.lodos : h.not, lines: [["Defterin", `${hatta(w, k).length}/${h.yer.length} yer`]], actions: [{ id: "hat", label: `${h.dugme} · ${tl(h.tl)}`, not: `${h.dk} dk`, ...kapi(off) }] }];
}
function hatAct(w: World, k: HatId): string {
  const p = w.player, h = hatOf(k), once = hatta(w, k);
  if (!fromPurse(w, h.tl, "eğlence")) return "Para yetmiyor.";
  p.done.bt = gunu(w);
  bump(p, "moral", 5);
  bump(p, "maneviyat", 1);
  unwind(p, gunu(w));
  duy(w, "vapurda");
  hold(w, "semt", h.dk);
  const kalan = h.yer.map((_, i) => i).filter((i) => !once.includes(i));
  if (!kalan.length) return h.bitti;
  const i = kalan[Math.floor(rnd2(w) * kalan.length)], son = kalan.length === 1;
  p.done[`bt:${k}:${i}`] = 1;
  if (son) bump(p, "moral", 8);
  return `${h.yer[i][0]}. ${h.yer[i][1]}${son ? ` ${h.defter}` : ""}`;
}
function turGrup(w: World): Group[] {
  const k = hatti(w);
  if (k) return hatGrup(w, k);
  const l = lodos(w, gunu(w)), a = gordu(w, "avrupa").length, b = gordu(w, "anadolu").length, off = l ? "lodos var" : bugun(w, "bt") ? "bugün gittin" : parasi(w, TUR_TL) || (w.player.energy < 6 ? "gözün kapanıyor" : "");
  return [{
    title: "Boğaz turu", note: l ? TUR.lodos : TUR.not, lines: [["Defterin", `${a + b}/${BOGAZ.avrupa.length + BOGAZ.anadolu.length} yer`]], actions: [
      { id: "avrupa", label: `Avrupa yakasına otur · ${tl(TUR_TL)}`, not: "80 dk", ...kapi(off) }, { id: "anadolu", label: `Anadolu yakasına otur · ${tl(TUR_TL)}`, not: "80 dk", ...kapi(off) },
    ],
  }];
}
function turAct(w: World, y: "avrupa" | "anadolu"): string {
  const p = w.player, l = BOGAZ[y], once = gordu(w, y);
  if (!fromPurse(w, TUR_TL, "eğlence")) return "Para yetmiyor.";
  p.done.bt = gunu(w);
  bump(p, "moral", 6);
  bump(p, "maneviyat", 1);
  unwind(p, gunu(w));
  duy(w, "vapurda");
  hold(w, "semt", 80);
  const kalan = l.map((_, i) => i).filter((i) => !once.includes(i));
  if (!kalan.length) return TUR.bitti;
  const i = kalan[Math.floor(rnd2(w) * kalan.length)];
  p.done[`bt:${y}:${i}`] = 1;
  const hepsi = gordu(w, "avrupa").length + gordu(w, "anadolu").length === BOGAZ.avrupa.length + BOGAZ.anadolu.length;
  if (hepsi) {
    bump(p, "moral", 10);
    bump(p, "itibar", 2);
  }
  return `${l[i][0]}. ${l[i][1]}${hepsi ? ` ${TUR.defter}` : ""}`;
}

// ---- match day --------------------------------------------------------------------------------------------------------------------------------------------
export type Mac = { gun: number; saat: number; rakip: string; biz: number; onlar: number };
const LIG = [8, 9, 10, 11, 12, 1, 2, 3, 4, 5];
/** The home match of that day, if there is one: every other weekend from August to May; Daramcık's eleven plays on Sundays, all the year round. How it
 *  ends has been settled since the life began, whoever watches. */
export function macOf(w: World, semt: string, gun: number): Mac | null {
  if (!TAKIM[semt]) return null;
  const kendi = semt === FIRST, hafta = Math.floor((gun - dowOf(gun * DAY)) / 7), h = (n: number): number => hash(w.seed ^ hashStr(`mac.${semt}`), hafta, n);
  if ((((hafta + hashStr(semt)) % 2) + 2) % 2 || (!kendi && !LIG.includes(dateOf(gun * DAY).mo))) return null;
  if (dowOf(gun * DAY) !== (kendi || h(1) < 0.5 ? 6 : 5)) return null;
  const l = kendi ? MAHALLELER : RAKIPLER, [rakip, guc] = l[Math.floor(h(2) * l.length)], gol = (beklenen: number, n: number): number => {
    let k = 0, p = Math.exp(-beklenen), toplam = p;
    while (h(n) > toplam && k < 5) toplam += p *= beklenen / ++k;
    return k;
  };
  return { gun, saat: hm(19), rakip, biz: gol(1.75, 3), onlar: gol(0.5 + guc * 1.1, 4) };
}
/** The next one from that day on, within a season's rest. */
export function siradaki(w: World, semt: string, gun = gunu(w)): Mac | null {
  for (let i = 0; i < 100; i++) {
    const s = macOf(w, semt, gun + i);
    if (s && (i || todOf(minuteOf(w)) < s.saat + 15)) return s;
  }
  return null;
}
const hal = (w: World, semt: string) => w.player.tribun?.[semt];
const sezon = (w: World): number => dateOf(minuteOf(w)).y - (dateOf(minuteOf(w)).mo < 7 ? 1 : 0);
/** Whether they think one brings luck: what the last four of the matches one has seen came to. */
export function ugur(w: World, semt: string): 1 | 0 | -1 {
  const l = (hal(w, semt)?.son ?? "").slice(-4);
  return l.split("g").length - 1 >= 3 ? 1 : l.slice(-3) === "mmm" ? -1 : 0;
}
const BILET = 45, KOMBINE = 480, KOFTE = 18;
const biletTl = (w: World, semt: string): number => (semt === FIRST ? 0 : hal(w, semt)?.kombine === sezon(w) ? 0 : ugur(w, semt) > 0 ? 30 : BILET);
export function tribunGrup(w: World, semt = burasi(w)): Group[] {
  const t = TAKIM[semt], q = hal(w, semt), m = minuteOf(w), p = w.player, bu = macOf(w, semt, gunu(w)), sira = siradaki(w, semt), u = ugur(w, semt), kendi = semt === FIRST;
  if (!t) return [];
  const lines: [string, string][] = [
    ["Takım", `${t.ad} · ${t.renk}`],
    ...(sira ? [[sira.gun === gunu(w) ? "Bugün" : "Sıradaki maç", `${sira.gun === gunu(w) ? "" : `${dateOf(sira.gun * DAY).d} ${AY[dateOf(sira.gun * DAY).mo - 1]} ${DAY_NAMES[dowOf(sira.gun * DAY)].toLocaleLowerCase("tr")}, `}${clockText(sira.saat)} · ${sira.rakip}`] as [string, string]] : []),
    ...(q ? [["Gördüğün", `${say(q.son, "g")} galibiyet, ${say(q.son, "b")} beraberlik, ${say(q.son, "m")} mağlubiyet`] as [string, string]] : []), ...(u ? [["Namın", u > 0 ? "uğurlu" : "uğursuz"] as [string, string]] : []),
  ];
  const tod = todOf(m), once = !!bu && tod >= bu.saat - 150 && tod < bu.saat + 15, girdi = q?.gun === gunu(w), v = biletTl(w, semt);
  const giris = kapi(!once ? "turnike kapalı" : girdi ? "maçı gördün" : parasi(w, v) || (p.energy < 14 ? "yorgunsun" : ""));
  const out: Group[] = [{
    title: kendi ? "Mahallenin takımı" : "Maç günü", note: bu && (once || girdi) ? (u > 0 ? MAC.ugurlu : u < 0 ? MAC.ugursuz : undefined) : MAC.yok, lines, actions: bu ? [
      { id: "mac", label: `Tribüne gir, sesini ver${v ? ` · ${tl(v)}` : ""}`, not: "2 saat", ...giris }, { id: "maczar", label: `Otur, seyret${v ? ` · ${tl(v)}` : ""}`, not: "2 saat", ...giris },
      { id: "kofte", label: `Köfte ekmek, atkı · ${tl(KOFTE)}`, ...kapi(!once ? "ocak sönük" : bugun(w, "mackofte") ? "yedin" : parasi(w, KOFTE)) },
    ] : [],
  }];
  if (girdi && !q!.cikti) out.push({
    title: "Çıkış", actions: [
      { id: "yokus", label: "Kalabalıkla yürü", not: "20 dk" }, { id: "bekle", label: "Tribün boşalsın, bekle", not: "35 dk" }, ...(kendi ? [] : [{ id: "laf", label: `Rakip otobüsüne el salla${ZAR(chanceOf(p, { attr: "sokak", diff: 4 }))}` }]),
    ],
  });
  if (!kendi && q?.kombine !== sezon(w)) out.push({ title: "Gişe", actions: [{ id: "kombine", label: `Sezonluk kombine · ${tl(KOMBINE)}`, ...kapi(!LIG.includes(dateOf(m).mo) ? "sezon bitti" : parasi(w, KOMBINE)) }] });
  // (on the pitch in Daramcık there is a match of one's own as well: these go by another name there)
  return kendi ? out.map((g) => ({ ...g, actions: g.actions.map((a) => ({ ...a, id: `tk:${a.id}` })) })) : out;
}
const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const say = (l: string, k: string): number => l.split(k).length - 1;
export function tribunAct(w: World, id: string, el: number | null, semt = burasi(w)): string {
  const p = w.player, izin = tribunGrup(w, semt).flatMap((g) => g.actions), a = izin.find((x) => x.id === (semt === FIRST ? `tk:${id}` : id));
  if (!a) return "";
  if (a.off) return `${buyuk(a.off)}.`;
  const q = ((p.tribun ??= {})[semt] ??= { gun: -9, son: "" });
  if (id === "kombine") {
    if (!fromPurse(w, KOMBINE, "eğlence")) return "Para yetmiyor.";
    q.kombine = sezon(w);
    bump(p, "moral", 5);
    return MAC.kombine;
  }
  if (id === "kofte") {
    if (!fromPurse(w, KOFTE, "yemek")) return "Para yetmiyor.";
    p.done.mackofte = gunu(w);
    p.hunger = clamp(p.hunger - 32);
    bump(p, "moral", 3);
    hold(w, "semt", 15);
    return MAC.kofte;
  }
  if (id === "mac" || id === "maczar") {
    const s = macOf(w, semt, gunu(w))!, v = biletTl(w, semt), ses = id === "mac" ? clamp(el ?? 0.35 + rnd2(w) * 0.4, 0, 1) : 0;
    if (v && !fromPurse(w, v, "eğlence")) return "Para yetmiyor.";
    const sonuc = s.biz > s.onlar ? "g" : s.biz === s.onlar ? "b" : "m";
    q.gun = gunu(w);
    delete q.cikti;
    q.son = (q.son + sonuc).slice(-40);
    p.energy = clamp(p.energy - (id === "mac" ? 14 : 6), 4, 100);
    bump(p, "moral", (sonuc === "g" ? 9 : sonuc === "b" ? 3 : -2) + (id === "mac" ? 2 + ses * 3 : 1));
    bump(p, "sosyallik", 1.2);
    if (ses >= 0.72) bump(p, "taninirlik", 0.6);
    if (id === "mac") train(w, "karizma", 3);
    unwind(p, gunu(w));
    if (sonuc !== "b") duy(w, sonuc === "g" ? "mactan" : "macgitti");
    hold(w, "semt", 120);
    return `${s.biz}–${s.onlar}, ${s.rakip} karşısında. ${pick2(w, sonuc === "g" ? MAC.yendi : sonuc === "b" ? MAC.berabere : MAC.yenildi)}${id === "mac" ? ` ${pick2(w, ses >= 0.6 ? MAC.sesli : MAC.sessiz)}` : ""}`;
  }
  q.cikti = 1;
  if (id === "yokus") {
    bump(p, "moral", 2);
    hold(w, "semt", 20);
    return pick2(w, MAC.yokus);
  }
  if (id === "bekle") {
    bump(p, "maneviyat", 1);
    bump(p, "moral", 2);
    hold(w, "semt", 35);
    return pick2(w, MAC.bekle);
  }
  const ok = rnd2(w) < chanceOf(p, { attr: "sokak", diff: 4 });
  train(w, "sokak", ok ? 4 : 2);
  if (ok) bump(p, "moral", 4);
  else {
    p.law.heat = clamp(p.law.heat + 4);
    bump(p, "moral", -3);
  }
  return `🎲 ${ok ? `Tuttu. ${MAC.laf}` : `Tutmadı. ${MAC.lafOlmaz}`}`;
}

// ---- the paddock ------------------------------------------------------------------------------------------------------------------------------------------
function padokGrup(w: World): Group[] {
  const tod = todOf(minuteOf(w)), i = RACE_TIMES.findIndex((t) => t > tod), kos = i >= 0 ? racesOf(gunu(w))[i] : null;
  return [{
    title: "Padok", note: PADOK.not, lines: kos ? [["Sıradaki koşu", `${i + 1}. · ${clockText(kos.time)} · ${kos.horses.length} at`]] : [["Koşular", "bugünlük bitti"]], actions: [
      { id: "padok", label: `Ringin kenarına in${ZAR(chanceOf(w.player, { attr: "zihin", diff: 5 }))}`, not: "15 dk", ...kapi(!kos ? "atlar ahırda" : w.player.done.padok === gunu(w) * 10 + i ? "bu koşuya baktın" : "") }, { id: "go:ganyan", label: "Gişeye geç" },
    ],
  }];
}
function padokAct(w: World): string {
  const p = w.player, i = RACE_TIMES.findIndex((t) => t > todOf(minuteOf(w))), kos = racesOf(gunu(w))[i];
  if (!kos) return "";
  p.done.padok = gunu(w) * 10 + i;
  const ok = rnd2(w) < chanceOf(p, { attr: "zihin", diff: 5 }), l = [...kos.horses].sort((a, b) => b.p - a.p), at = ok ? l[0] : l[1 + Math.floor(rnd2(w) * (l.length - 1))], benim = benimki(w, "buc.mulk");
  train(w, "zihin", ok ? 5 : 3);
  bump(p, "moral", 2);
  hold(w, "semt", 15);
  if (benim?.usta && !benim.dert && !bugun(w, "geckalan")) {
    p.done.geckalan = gunu(w);
    bump(p, "moral", 6);
    return PADOK.gec;
  }
  return `🎲 ${ok ? "Tuttu" : "Tutmadı"}. ${pick2(w, ok ? PADOK.tuttu : PADOK.tutmadi).replace("{at}", at.name)}`;
}

/** Daramcık has a pier of its own: the boat calls there too, and is asked for at the gate (gecis.ts). */
export const iskeleGrup = (w: World): Group[] => turGrup(w).map((g) => ({ ...g, actions: g.actions.map((a) => ({ ...a, id: `tur:${a.id}` })) }));
export const iskeleAct = (w: World, id: string): string => (id === "avrupa" || id === "anadolu") && !turGrup(w)[0].actions.find((a) => a.id === id)?.off ? turAct(w, id) : "";

// ---- the neons of Warsaw ------------------------------------------------------------------------------------------------------------------------------------
const yanan = (w: World, semt: string): number[] => (NEON[semt]?.isik ?? []).map((_, i) => i).filter((i) => w.player.done[`neon:${semt}:${i}`]);
const karanlik = (m: number): boolean => todOf(m) >= KARANLIK[dateOf(m).mo - 1] * 60 || todOf(m) < hm(4);
/** On foot and looking up, once it is dark: one a night, two in every quarter. */
export function neonGrup(w: World): Group[] {
  const m = minuteOf(w), hepsi = Object.keys(NEON), kac = hepsi.reduce((n, s) => n + yanan(w, s).length, 0), off = !karanlik(m) ? "daha aydınlık" : bugun(w, "neon") ? "bu akşam çıktın" : w.player.energy < 8 ? "gözün kapanıyor" : "";
  return [{ title: AV.ad, note: karanlik(m) ? AV.not : AV.gunduz, lines: [["Defterin", `${kac}/${hepsi.reduce((n, s) => n + NEON[s].isik.length, 0)} neon`]], actions: [{ id: "neon", label: AV.dugme, not: `${AV.dk} dk`, ...kapi(off) }] }];
}
function neonAct(w: World): string {
  const p = w.player, semt = burasi(w), kalan = NEON[semt].isik.map((_, i) => i).filter((i) => !yanan(w, semt).includes(i));
  p.done.neon = gunu(w);
  p.energy = clamp(p.energy - 5);
  bump(p, "moral", kalan.length ? 5 : 2);
  hold(w, "semt", AV.dk);
  if (!kalan.length) return AV.burada;
  const i = kalan[Math.floor(rnd2(w) * kalan.length)], [ad, soz] = NEON[semt].isik[i];
  p.done[`neon:${semt}:${i}`] = 1;
  const son = Object.keys(NEON).every((s) => yanan(w, s).length === NEON[s].isik.length);
  if (son) {
    bump(p, "moral", 10);
    bump(p, "itibar", 2);
  }
  return `${ad}. ${soz}${son ? ` ${AV.defter}` : ""}`;
}

// ---- where they hang --------------------------------------------------------------------------------------------------------------------------------------
/** The yard in Praga haggles like a covered bazaar, and the carriages of the islands are those of the islands. */
const pazarlik = (q: Mekan): boolean => q.tur === "carsi" || q.id === "prg.tezgah", adada = (q: Mekan): boolean => q.tur === "fayton" && q.id.startsWith("adl.");
export const oyunGrup = (w: World, q: Mekan): Group[] => kampusYeri(q.id) ? kampusGrup(w, q) : NEON[burasi(w)]?.yer === q.id ? neonGrup(w) :
  pazarlik(q) ? carsiGrup(w, q) : q.tur === "vapurturu" ? turGrup(w) : q.tur === "tribun" ? tribunGrup(w) : q.tur === "hipodrom" ? padokGrup(w) : adada(q) ? faytonGrup(w) : [];
export function oyunAct(w: World, q: Mekan, id: string, el: number | null): string {
  if (kampusYeri(q.id)) return kampusAct(w, id);
  if (id === "neon") return NEON[burasi(w)]?.yer === q.id ? neonAct(w) : "";
  if (pazarlik(q)) return carsiAct(w, q, id);
  if (q.tur === "vapurturu" && id === "hat" && hatti(w)) return hatAct(w, hatti(w)!);
  if (q.tur === "vapurturu" && !hatti(w) && (id === "avrupa" || id === "anadolu")) return turAct(w, id);
  if (q.tur === "tribun") return tribunAct(w, id, el);
  if (adada(q)) return faytonAct(w, id);
  return q.tur === "hipodrom" && id === "padok" ? padokAct(w) : "";
}
