// The places a quarter lives by (world/areas/mekan.ts): what is written there is laid out and done here, the same way for all of them; and what a kind of
// place does by itself wherever it stands. In a pavyon a table is opened and a bill grows that nobody mentions until one gets up; a club has a floor, a
// tavern a glass, a bath hot water, a market cheap bags towards evening, a wholesale hall crates to be carried before dawn. Somebody of the quarter is
// often in there as well, and gets to know one. Everything new is drawn from the life's second dice. It comes after the first screen (core/late.ts).
import type { Npc, World } from "../../core/types.ts";
import { DAY, DAY_NAMES, clockText, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, pick2, rnd2 } from "../../core/rng.ts";
import { dahi } from "../../core/suffix.ts";
import { r2, tl } from "../../core/money.ts";
import { SPOTS, buildingById } from "../../world/district.ts";
import { semtOf } from "../../world/areas/index.ts";
import { WOMEN } from "../../world/people.ts";
import { KISA } from "../../world/areas/kapida.ts";
import { ICKILI, type Eylem, type Mekan, type Tur } from "../../world/areas/mekan.ts";
import { BALON, DEDIKODU, HAL_, ICKI, KUREK_, MUDAVIM, OYUN_HAVASI, PAVYON, PAZAR, PEDAL, PIST, POTA_, SANAYI_, SESSIZ_TANIS, TANIS, YIKAN } from "../../world/play/mekan.ts";
import { duy } from "../body/duygu.ts";
import { lodos } from "../body/fate.ts";
import { consume, has, hold } from "../body/vice.ts";
import type { Action, Group, View } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { raconAct, raconGrup } from "../crime/racon.ts";
import type { OyunId } from "./el.ts";
import { oyunAct, oyunGrup } from "./semtoyun.ts";
import { acikAct, acikBench, acikGrup, acikMinute, kendiSporu } from "./acikhava.ts";
import { isRaining, say } from "../people/npc.ts";
import { chanceOf } from "../people/story.ts";
import { clamp } from "../people/told.ts";
import { train } from "../rpg.ts";
import { bump, unwind } from "../stats.ts";
import { GROCERY_MAX, GROCERY_MEALS } from "../street/selvili.ts";
import { needsRepair } from "../street/bakim.ts";
import { repairPrice, tamirEt } from "../street/wheels.ts";
import { aracSemti, burasi, semtiOf } from "../yer.ts";

export const mekanMi = (id: string): boolean => id.startsWith("mekan:");
export const mekanOf = (w: World, id: string): Mekan | undefined => semtOf(burasi(w))?.mekanlar?.find((q) => q.id === id.slice(6));
/** An evening has one number until five in the morning. */
const gece = (m: number): number => dayOf(m - hm(5));
const lira = (v: number): string => tl(r2(v));

// ---- when ------------------------------------------------------------------------------------------------------------------------------------------------
const icinde = ([a, b]: [number, number], tod: number): boolean => (b <= a ? tod >= a || tod < b : tod >= a && tod < b);
const saatText = ([a, b]: [number, number]): string => `${clockText(a)}–${clockText(b % DAY)}`;
function gunText(g: number): string {
  if (g === 127) return "her gün";
  const l = DAY_NAMES.filter((_, i) => (g >> i) & 1);
  const sira = l.length > 2 && l.every((t, i) => DAY_NAMES.indexOf(t) === DAY_NAMES.indexOf(l[0]) + i);
  return g === 63 ? "pazar kapalı" : g === 126 ? "pazartesi kapalı" : l.length === 1 ? `yalnız ${l[0].toLocaleLowerCase("tr")}` : (sira ? [`${l[0]}–${l.at(-1)}`] : l).map((t) => t.toLocaleLowerCase("tr")).join(", ");
}
const kisin = (m: number): boolean => [11, 12, 1, 2, 3].includes(dateOf(m).mo);
/** Why one cannot go in just now; "" while it is open. */
export function kapali(w: World, q: Mekan, m = minuteOf(w)): string {
  const tod = todOf(m),
    dun = q.saat[1] <= q.saat[0] && tod < q.saat[1], // the end of last night
    gun = dowOf(m - (dun ? DAY : 0));
  if (!(((q.gunler ?? 127) >> gun) & 1)) return `Bugün kapalı · ${gunText(q.gunler ?? 127).replace(/^(?!.*kapalı)/, "açık günler: ")}`;
  if (!icinde(q.saat, tod)) return `Kapalı · ${saatText(q.saat)}`;
  if (q.tur === "teleferik" && lodos(w, dayOf(m))) return "Rüzgâr var, kabinler durdu";
  if (q.tur === "sandal" && kisin(m)) return "Kışın kayıklar ters çevrili duruyor";
  if ((q.tur === "sandal" || q.tur === "bisiklet") && isRaining(w, m)) return "Yağmur dinsin, öyle";
  return "";
}

// ---- how often, how much ---------------------------------------------------------------------------------------------------------------------------------
/** Whether one is past the desk at which a ticket is torn. */
export const iceride = (w: World, q: Mekan): boolean => !q.giris || kac(w, q, "giris") > 0;
const kac = (w: World, q: Mekan, id: string): number => {
  const v = w.player.done[`mk:${q.id}:${id}`] ?? 0;
  return Math.floor(v / 10) === gece(minuteOf(w)) ? v % 10 : 0;
};
const say_ = (w: World, q: Mekan, id: string): number => {
  const p = w.player;
  p.done[`mk:${q.id}:${id}`] = gece(minuteOf(w)) * 10 + Math.min(9, kac(w, q, id) + 1);
  return (p.done[`mk#${q.id}:${id}`] = (p.done[`mk#${q.id}:${id}`] ?? 0) + 1);
};
/** On how many different evenings one has been there. */
export const kacGece = (w: World, q: Mekan): number => w.player.done[`mk#${q.id}`] ?? 0;
export const MUDAVIM_GECE = 6;
export const mudavim = (w: World, q: Mekan): boolean => kacGece(w, q) >= MUDAVIM_GECE;
const fiyat = (w: World, q: Mekan, v: number): number => (mudavim(w, q) ? Math.round(v * 1.8) / 2 : v);

// ---- who ------------------------------------------------------------------------------------------------------------------------------------------------
const uyanik = (n: Npc): boolean => n.hidden !== "away" && n.act.type !== "sleep";
/** Markets where nobody sells anything to eat: cloth, toys, rings, pictures, what is left of a house; and a pot of rice, which is not taken home. */
const ERZAKSIZ = new Set(["gop.tezgah", "umr.tezgah", "bkr.pazar", "eyp.kutu", "ort.pazar", "stm.resim", "mcd.sokak", "blt.carsi", "sis.pazar"]);
/** At work in that very house: behind its door, or at the counter that stands inside it. */
const evinde = (q: Mekan, n: Npc): boolean => {
  const b = q.yer ? buildingById(q.yer) : undefined, t = n.job?.spot ? SPOTS[n.job.spot] : undefined;
  return n.job?.place === q.yer || (!!b && !!t && t.x >= b.x0 && t.x < b.x1 && t.y >= b.y0 && t.y < b.y1);
};
/** Whoever something is done with is there: out and about, or at work in that very house. */
function burada(w: World, q: Mekan, n: Npc): string {
  if (!w.player.met[n.id]) return `önce ${n.title} ile tanış`;
  if (!uyanik(n)) return n.hidden === "away" ? `${n.title} dışarıda` : `${n.title} uyuyor`;
  const iste = n.act.type === "work" || n.act.type === "workHidden";
  if (iste && !evinde(q, n)) return `${n.title} işte`;
  return (n.rel.player ?? 0) < -10 ? `${n.title} sana kırgın` : "";
}
/** From what age to what age one is likely to be met there; in a pavyon it is mostly men who sit alone. */
const YAS: Partial<Record<Tur, [number, number]>> = { pavyon: [26, 68], kulup: [18, 38], bar: [19, 52], meyhane: [24, 75], lunapark: [18, 45], bisiklet: [18, 60], halisaha: [18, 45], spor: [18, 50], okulbahcesi: [18, 32], sandal: [18, 70] };
const uyar = (q: Mekan, n: Npc): boolean => n.age >= (YAS[q.tur]?.[0] ?? 18) && n.age <= (YAS[q.tur]?.[1] ?? 99) && (q.tur !== "pavyon" || !WOMEN.has(n.id) || hash(hashStr(n.id), 9865) < 0.2);
/** Who of the quarter is in there of an evening: a few, others every night. */
export function icerdekiler(w: World, q: Mekan): Npc[] {
  const m = minuteOf(w);
  return w.npcs.filter((n) => semtiOf(n) === burasi(w) && uyar(q, n) && uyanik(n) && n.act.type !== "work" && n.act.type !== "workHidden" && hash(w.seed ^ hashStr(n.id), gece(m), hashStr(q.id)) < 0.14).slice(0, 3);
}
/** One is seen there: those one knows think a little more of one, and now and then one gets to know somebody. */
function gorul(w: World, q: Mekan): string {
  const p = w.player, m = minuteOf(w);
  let soz = "";
  for (const n of icerdekiler(w, q)) {
    if (p.met[n.id]) n.rel.player = clamp((n.rel.player ?? 0) + 0.6, -100, 100);
    else if (!soz && rnd2(w) < 0.45) {
      p.met[n.id] = { n: 1, day: dayOf(m), facts: 0, small: -1, news: -1 };
      p.done.met = (p.done.met ?? 0) + 1;
      n.rel.player = clamp((n.rel.player ?? 0) + 3, -100, 100);
      const lines = q.tur === "muze" || q.tur === "ziyaret" ? SESSIZ_TANIS : TANIS;
      soz = dahi(pick2(w, lines).replaceAll("{a}", n.title));
    }
  }
  return soz;
}
/** The first thing done there on an evening counts as having been there. */
function gel(w: World, q: Mekan): string {
  const p = w.player, m = minuteOf(w), key = `mk@${q.id}`;
  if (p.done[key] === gece(m)) return "";
  p.done[key] = gece(m);
  p.done[`mk#${q.id}`] = kacGece(w, q) + 1;
  p.done.mekan = (p.done.mekan ?? 0) + 1;
  bump(p, "sosyallik", 0.8);
  if (q.dedikodu?.length || ICKILI.includes(q.tur)) p.done[`mkd:${q.id}`] = dayOf(m);
  return kacGece(w, q) === MUDAVIM_GECE ? MUDAVIM : "";
}

// ---- what it leaves ---------------------------------------------------------------------------------------------------------------------------------------
const OGRET: Record<string, "irade" | "beden" | "zihin" | "karizma" | "sokak" | "maske"> = { ir: "irade", be: "beden", zi: "zihin", ka: "karizma", so: "sokak", ma: "maske" };
export function etki(w: World, fx: string, n?: Npc): void {
  const p = w.player;
  for (const q of fx.split(" ")) {
    const [, k, s] = /^([a-z]+)(-?[\d.]+)$/.exec(q) ?? [], v = Number(s);
    if (!v) continue;
    if (OGRET[k]) train(w, OGRET[k], v);
    else if (k === "m") bump(p, "moral", v);
    else if (k === "e") p.energy = clamp(p.energy + v, 4, 100);
    else if (k === "i") bump(p, "itibar", v * 0.5);
    else if (k === "v") bump(p, "maneviyat", v);
    else if (k === "s") bump(p, "saglik", v);
    else if (k === "t") p.hunger = clamp(p.hunger - v, 0, 100);
    else if (k === "p") p.money = Math.max(0, r2(p.money + v));
    else if (k === "k") p.law.heat = clamp(p.law.heat + v, 0, 100);
    else if (k === "a") p.body.alkol = clamp(p.body.alkol + v * 12, 0, 100);
    else if (k === "b" && n) n.rel.player = clamp((n.rel.player ?? 0) + v, -100, 100);
  }
}
const DINLENDIRIR = new Set<Tur>(["koru", "manzara", "caybahcesi", "hamam", "kaplica", "sandal", "bisiklet", "ziyaret", "nargile", "teleferik", "sahne", "sinema"]);

// ---- the page ---------------------------------------------------------------------------------------------------------------------------------------------
const yok = (w: World, sum: number, e = 0): string => (w.player.money + w.player.fin.bank < sum ? "para yetmiyor" : w.player.energy < e + 4 ? "yorgunsun" : "");
const kapiOff = (off: string): { off?: string } => (off ? { off } : {});
function isOff(w: World, q: Mekan, e: Eylem): string {
  const m = minuteOf(w), n = e.biri ? w.npcs.find((x) => x.id === e.biri) : undefined;
  if (kac(w, q, e.id) >= (e.kere ?? 1)) return "bugünlük bu kadar";
  if (e.saat && !icinde(e.saat, todOf(m))) return saatText(e.saat);
  if (e.mevsim && (e.mevsim === "kis") !== kisin(m)) return e.mevsim === "kis" ? "kışın" : "havalar ısınınca";
  if (e.acik && isRaining(w, m)) return "yağmurda olmaz";
  if (q.tur === "pavyon" && !masaOf(w, q)) return "önce masa aç";
  return (n ? burada(w, q, n) : "") || yok(w, q.tur === "pavyon" ? 0 : fiyat(w, q, e.tl ?? 0), e.enerji);
}
/** What is eaten there, how far it fills one, and why it cannot be had just now (sim/street/karin.ts). */
export const yenir = (w: World, q: Mekan): { ad: string; tl: number; doy: number; off: string }[] =>
  q.isler.flatMap((e) => {
    const doy = Number(/(?:^| )t(\d+)/.exec(e.etki)?.[1] ?? 0);
    return doy ? [{ ad: e.ad, tl: fiyat(w, q, e.tl ?? 0), doy, off: isOff(w, q, e) }] : [];
  });
const isBtn = (w: World, q: Mekan, e: Eylem): Action => ({
  id: `is:${e.id}`, label: `${e.ad}${e.tl && q.tur !== "pavyon" ? ` · ${lira(fiyat(w, q, e.tl))}` : ""}${e.zar ? ` · 🎲 %${Math.round(chanceOf(w.player, { attr: e.zar[0], diff: e.zar[1] }) * 100)}` : ""}`, not: `${e.dk} dk`, ...kapiOff(isOff(w, q, e)),
});
const SAYI = ["", "bir", "iki", "üç", "dört", "beş", "altı"];
/** Whoever sits there: those one knows by name, the others by their number. */
const kimler = (bilinen: string[], yabanci: number): string => [...bilinen, ...(yabanci ? [`${SAYI[yabanci] ?? yabanci} yabancı`] : [])].join(", ");
export function mekanView(w: World, id: string): View {
  const q = mekanOf(w, id), p = w.player, m = minuteOf(w);
  if (!q) return { title: "Kapı", sub: "Burası başka bir yermiş.", lines: [], groups: [], closed: "Kapalı" };
  const why = kapali(w, q), borc = p.done[`mkb:${q.id}`] ?? 0, girdi = iceride(w, q), l = why ? [] : icerdekiler(w, q),
    out = (groups: Group[]): View => ({
      title: q.ad, sub: why ? `${KISA[q.tur].replace(/^./, (c) => c.toLocaleUpperCase("tr"))} · ${why.startsWith("Bugün") ? saatText(q.saat) : gunText(q.gunler ?? 127)}` : q.karsila[Math.floor(hash(w.seed, gece(m), hashStr(q.id)) * q.karsila.length)],
      lines: [["Cebinde", tl(p.money)], ...(kacGece(w, q) ? [["Buraya", mudavim(w, q) ? "müdavimsin" : `${kacGece(w, q)}. gelişin`] as [string, string]] : []), ...(l.length ? [["İçeride", kimler(l.filter((n) => p.met[n.id]).map((n) => n.title), l.filter((n) => !p.met[n.id]).length)] as [string, string]] : [])],
      closed: why || undefined, groups: why ? [] : groups,
    });
  if (borc) return out([{ title: "Defter", note: "Adının altı iki kere çizili.", actions: [{ id: "borc", label: `Eski hesabı kapat · ${lira(borc)}`, ...kapiOff(yok(w, borc)) }] }]);
  if (!girdi) return out([{ title: "Kapı", actions: [{ id: "gir", label: `İçeri gir · ${lira(q.giris!)}`, ...kapiOff(yok(w, q.giris!)) }] }]);
  const benim = { title: q.tur === "pavyon" ? "Gece" : ICKILI.includes(q.tur) ? "Masada" : "Burada", actions: q.isler.map((e) => isBtn(w, q, e)) };
  return out(q.tur === "pavyon" ? pavyonGrup(w, q, benim) : [benim, ...turGrup(w, q)]);
}

// ---- what a kind of place does by itself -------------------------------------------------------------------------------------------------------------------
const TL = { bira: 14, duble: 26, hamam: 35, kaplica: 40, kurek: 15, pedal: 8, balon: 5, kasa: 25, file: 20 };
const aksamPazari = (m: number): boolean => todOf(m) >= hm(17, 30);
const fileTl = (w: World, q: Mekan): number => (q.tur === "hal" ? 14 : aksamPazari(minuteOf(w)) ? 11 : TL.file);
/** The worst off of one's own cars that stand in this quarter. */
const aracim = (w: World) => w.player.cars.filter((c) => c.how === "own" && c.k !== "bisiklet" && !c.towed && aracSemti(w, c) === burasi(w)).sort((a, b) => a.cond - b.cond)[0];
function turGrup(w: World, q: Mekan): Group[] {
  const p = w.player, m = minuteOf(w), t = q.tur, bir = (id: string, sum: number, e: number, n = 1): { off?: string } => kapiOff(kac(w, q, id) >= n ? "bugünlük yeter" : yok(w, fiyat(w, q, sum), e));
  const out: Group[] = [];
  if (t === "kulup") out.push({ title: "Pist", note: "Otuz beş dakika, sonra bacaklar konuşur.", actions: [{ id: "dans", label: "Piste çık", ...bir("dans", 0, 13, 3) }, { id: "danszar", label: "Kalabalığa karış", ...bir("dans", 0, 13, 3) }] });
  if (t === "kulup" || t === "bar" || t === "meyhane") {
    const raki = t === "meyhane";
    out.push({ title: raki ? "Kadeh" : "Bar", actions: [{ id: raki ? "raki" : "bira", label: `${raki ? "Bir duble rakı" : "Bir bira"} · ${lira(fiyat(w, q, raki ? TL.duble : TL.bira))}`, ...kapiOff(yok(w, fiyat(w, q, raki ? TL.duble : TL.bira))) }, { id: "su", label: "Bir bardak su", ...bir("su", 0, 0) }] });
  }
  if (t === "hamam" || t === "kaplica") out.push({ title: t === "hamam" ? "Göbek taşı" : "Havuz", actions: [{ id: "yikan", label: `${t === "hamam" ? "Kese ve köpük" : "Sıcak suda bir saat"} · ${lira(fiyat(w, q, TL[t]))}`, not: "60 dk", ...bir("yikan", TL[t], 0) }] });
  if (t === "sandal") out.push({ title: "Kayık", actions: [{ id: "kurek", label: `Kürek çek · ${lira(TL.kurek)}`, not: "45 dk", ...bir("kurek", TL.kurek, 9) }, { id: "kurekzar", label: "Bırak akıntı götürsün", ...bir("kurek", TL.kurek, 9) }] });
  if (t === "bisiklet") out.push({ title: "Yol", actions: [{ id: "pedal", label: `Bir tur at · ${lira(TL.pedal)}`, not: "50 dk", ...bir("pedal", TL.pedal, 12) }] });
  if (t === "lunapark") out.push({ title: "Tezgâh", actions: [{ id: "balon", label: `Balon vur · ${lira(TL.balon)}`, ...bir("balon", TL.balon, 2, 3) }] });
  if (t === "spor" && !kendiSporu(q.id)) out.push({ title: "Pota", actions: [{ id: "pota", label: "Birkaç atış", not: "25 dk", ...bir("pota", 0, 10) }] });
  if ((t === "pazar" && !ERZAKSIZ.has(q.id)) || t === "hal") {
    const v = fileTl(w, q), dolu = (p.inv.erzak ?? 0) + GROCERY_MEALS > GROCERY_MAX;
    out.push({ title: "File", note: t === "pazar" ? (aksamPazari(m) ? "Akşam pazarı. Tezgâhlar toplanırken fiyat da toplanır." : "Beş buçuktan sonra yarı fiyatına iner.") : "Kasayla alana ucuz.", actions: [{ id: "file", label: `Haftalık erzak · ${lira(v)}`, ...kapiOff(dolu ? "dolabın dolu" : yok(w, v)) }] });
  }
  if (t === "hal") out.push({ title: "Kamyon", actions: [{ id: "kasa", label: `Kasa taşı · ${lira(TL.kasa)} alırsın`, not: "2 saat", ...kapiOff(kac(w, q, "kasa") ? "bugünlük yeter" : p.energy < 26 ? "belin taşımaz" : !icinde([hm(2), hm(9)], todOf(m)) ? "kamyonlar gece ikide gelir" : "") }] });
  if (t === "racon") out.push(...raconGrup(w));
  out.push(...oyunGrup(w, q), ...acikGrup(w, q));
  if (t === "sanayi") {
    const c = aracim(w), v = c ? r2(repairPrice(c) * 0.75) : 0;
    out.push({ title: "Usta", note: "Üç dükkân yan yana, fiyat kırışırlar.", actions: [{ id: "tamir", label: c ? `Aracını baktır · ${lira(v)}` : "Aracını baktır", ...kapiOff(!c ? "aracın bu semtte değil" : !needsRepair(c) ? "bir şeyi yok" : yok(w, v)) }] });
  }
  return out;
}

// ---- a table in a pavyon ----------------------------------------------------------------------------------------------------------------------------------
type Masa = NonNullable<World["player"]["masa"]>;
const masaOf = (w: World, q: Mekan): Masa | undefined => (w.player.masa?.y === q.id && w.player.masa.g === gece(minuteOf(w)) ? w.player.masa : undefined);
const MASA_TL = 45, ISTEK_TL = 20, KONUK_TL = 70;
const siseTl = (w: World, q: Mekan, n: number): number => 85 + Math.floor(hash(w.seed ^ hashStr(q.id), gece(minuteOf(w)), 40 + n) * 9) * 5;
const kadro = (q: Mekan, t: string, more: Record<string, string> = {}): string => {
  const k = q.kadro!;
  return t.replaceAll("{s}", k.assolist).replaceAll("{g}", k.garson).replaceAll("{k}", k.kapi).replace(/\{(\w+)\}/g, (all, x: string) => more[x] ?? all);
};
function pavyonGrup(w: World, q: Mekan, benim: Group): Group[] {
  const p = w.player, t = masaOf(w, q), dolu = (n: number): { off?: string } => kapiOff(p.energy < n + 4 ? "gözün kapanıyor" : "");
  if (!t) return [{ title: "Masa", note: "Fiyat listesi yok. Sorana gülümserler.", actions: [{ id: "masa", label: "Masa aç", not: "çerez, iki kadeh", ...kapiOff(kac(w, q, "kalk") ? "bu gecelik bu kadar" : "") }] }];
  if (t.ode) {
    const s = chanceOf(p, { attr: "karizma", diff: 6 }), k = tanidikSans(w);
    return [{ title: "Hesap", note: `${lira(t.ode)}. Naneli şeker ikram.`, actions: [
      { id: "ode", label: `Öde · ${lira(t.ode)}`, ...kapiOff(yok(w, t.ode)) },
      { id: "itiraz", label: `“Bu ne?” · 🎲 %${Math.round(s * 100)}`, ...kapiOff(t.dedi ? "bir kere denendi" : "") },
      { id: "tanidik", label: `Bir isim söyle · 🎲 %${Math.round(k * 100)}`, ...kapiOff(t.dedi ? "bir kere denendi" : "") },
      { id: "yaz", label: "Deftere yazdır", not: "üç gün" },
      { id: "kac", label: `Merdivene koş · 🎲 %${Math.round(kacSans(w) * 100)}` },
    ] }];
  }
  return [
    { title: "Masan", lines: [["Şişe", String(t.sise)], ["Hesap", t.sor ? `${lira(t.tl)} dediler` : "sormadın"]], actions: [
      { id: "sise", label: "Bir şişe daha", not: "45 dk", ...dolu(5) }, { id: "istek", label: "Peçeteye şarkı yaz", not: `${q.kadro!.assolist}`, ...kapiOff(t.istek >= 4 ? "sıra başkasının" : "") },
      { id: "dans", label: "Oyun havasına kalk", ...kapiOff(kac(w, q, "dans") >= 3 ? "omuzların pes etti" : p.energy < 16 ? "ayakların istemiyor" : "") }, { id: "danszar", label: "Yerinden eşlik et", ...kapiOff(kac(w, q, "dans") >= 3 ? "omuzların pes etti" : p.energy < 16 ? "ayakların istemiyor" : "") },
      { id: "konuk", label: "Birini masana buyur et", ...kapiOff(t.konuk ? "oturuyor" : "") },
    ] },
    benim,
    { title: "Kalkmak", actions: [{ id: "sor", label: "Hesabı fısıldat", ...kapiOff(t.sor ? "sordun" : "") }, { id: "hesap", label: "Hesabı iste" }] },
  ];
}
const tanidikSans = (w: World): number => clamp(0.12 + w.player.law.racon / 130 + w.player.stats.nufuz / 220, 0.05, 0.9);
const kacSans = (w: World): number => clamp(0.3 + (w.player.rpg.attr.beden - 4) * 0.06 + (w.player.rpg.attr.sokak - 4) * 0.05 - (w.player.body.alkol >= 40 ? 0.2 : 0), 0.05, 0.8);
/** What it comes to when one gets up: dearer for whoever is far gone and never asked, fairer for whoever is known there. */
export function sisir(w: World, q: Mekan, t: Masa): number {
  const k = 1.15 + rnd2(w) * 0.5 + (w.player.body.alkol >= 50 ? 0.2 : 0) - (t.sor ? 0.15 : 0) - (mudavim(w, q) ? 0.25 : 0);
  return Math.max(MASA_TL, Math.round((t.tl * Math.max(1, k)) / 5) * 5);
}
function kalk(w: World, q: Mekan, borc = 0): void {
  const p = w.player;
  delete p.masa;
  say_(w, q, "kalk");
  if (borc) {
    p.done[`mkb:${q.id}`] = r2((p.done[`mkb:${q.id}`] ?? 0) + borc);
    p.done[`mkv:${q.id}`] = dayOf(minuteOf(w)) + 3;
  }
}
/** Whoever has somebody at home, and somebody at the table: it is known by the morning, more often than not. */
function duyulur(w: World): void {
  const p = w.player;
  if (p.love.who && p.love.stage >= 2 && rnd2(w) < 0.45) p.love.huzur = clamp(p.love.huzur - 9, 0, 100);
}
function pavyonAct(w: World, q: Mekan, id: string, el: number | null): string {
  const p = w.player, m = minuteOf(w), k = q.kadro!, t = masaOf(w, q), sozu = (l: readonly string[], n: number, more?: Record<string, string>): string => kadro(q, l[n % l.length], more);
  if (id === "masa") {
    const ilk = gel(w, q), n = p.done[`mk#${q.id}:masa`] ?? 0;
    say_(w, q, "masa");
    p.masa = { y: q.id, g: gece(m), tl: MASA_TL, sise: 0, istek: 0 };
    etki(w, "a1 m3");
    return [sozu(PAVYON.masa, n), gorul(w, q), ilk].filter(Boolean).join(" ");
  }
  if (!t) return "Önce masa aç.";
  if (id === "sise") {
    t.tl += siseTl(w, q, t.sise);
    t.sise++;
    etki(w, "a2 m4 e-5 t6");
    p.body.last.alkol = m;
    p.body.dep.alkol = Math.min(100, (p.body.dep.alkol ?? 0) + 0.8);
    hold(w, "semt", 45);
    return sozu(PAVYON.sise, t.sise - 1 + gece(m));
  }
  if (id === "istek") {
    const parca = k.parcalar[(gece(m) + t.istek) % k.parcalar.length], n = (p.done[`mk#${q.id}:istek`] ?? 0) % PAVYON.istek.length;
    t.tl += ISTEK_TL;
    t.istek++;
    say_(w, q, "istek");
    etki(w, t.istek === 1 ? "m6 v1" : "m2");
    duy(w, "pistte", "", 0.4);
    hold(w, "semt", 12);
    return kadro(q, n === 1 && p.bio.sex === "k" ? PAVYON.istekKadin[0] : PAVYON.istek[n], { p: parca });
  }
  if (id === "dans") {
    const s = dans(w, el), hava = OYUN_HAVASI[Math.floor(hash(w.seed, m, 9861) * OYUN_HAVASI.length)];
    say_(w, q, "dans");
    if (s >= 0.72) t.tl = Math.max(MASA_TL, t.tl - 15); // the house likes a full floor
    return `${hava}. ${sozu(s >= 0.72 ? PAVYON.oyunIyi : s >= 0.42 ? PAVYON.oyunOrta : PAVYON.oyunKotu, m)}`;
  }
  if (id === "konuk") {
    const n = p.done["mk:yonca"] ?? 0;
    t.konuk = 1;
    t.tl += KONUK_TL;
    p.done["mk:yonca"] = n + 1;
    etki(w, "m4 ka1");
    duyulur(w);
    hold(w, "semt", 30);
    return n < PAVYON.konuk.length ? kadro(q, PAVYON.konuk[n]) : n === PAVYON.konuk.length ? kadro(q, PAVYON.konukSon) : kadro(q, PAVYON.konukYeni[0]);
  }
  if (id === "sor") {
    t.sor = 1;
    return sozu(PAVYON.sor, m, { tl: lira(t.tl) });
  }
  if (id === "hesap") {
    t.ode = sisir(w, q, t);
    return sozu(PAVYON.hesap, m, { tl: lira(t.ode) });
  }
  if (!t.ode) return "";
  if (id === "ode") {
    if (!fromPurse(w, t.ode, "eğlence")) return "Yetmiyor.";
    bump(p, "taninirlik", 0.4);
    kalk(w, q);
    return sozu(PAVYON.ode, m);
  }
  if (id === "itiraz" || id === "tanidik") {
    const isim = id === "tanidik", ok = rnd2(w) < (isim ? tanidikSans(w) : chanceOf(p, { attr: "karizma", diff: 6 }));
    t.dedi = 1;
    train(w, isim ? "sokak" : "karizma", ok ? 5 : 3);
    if (ok) t.ode = Math.max(MASA_TL, Math.round((t.ode * (isim ? 0.5 : 0.68)) / 5) * 5);
    else bump(p, "moral", -2);
    return ok ? kadro(q, isim ? PAVYON.tanidik : PAVYON.itirazIyi, { tl: lira(t.ode) }) : kadro(q, isim ? PAVYON.tanidikYok : PAVYON.itirazKotu);
  }
  if (id === "yaz") {
    kalk(w, q, t.ode);
    return kadro(q, PAVYON.yaz);
  }
  if (id === "kac") {
    const ok = rnd2(w) < kacSans(w), v = t.ode;
    p.energy = clamp(p.energy - 10, 4, 100);
    train(w, "beden", 3);
    bump(p, "itibar", ok ? -1 : -3);
    kalk(w, q, ok ? v : r2(v * 1.25));
    return kadro(q, PAVYON.kactin, { tl: lira(ok ? v : r2(v * 1.25)) });
  }
  return "";
}

/** One's turn on a floor: `el` is how it went under one's own feet, or null. */
function dans(w: World, el: number | null): number {
  const p = w.player, m = minuteOf(w), s = clamp((el ?? 0.34 + rnd2(w) * 0.42 + (p.rpg.attr.beden - 4) * 0.02) - (p.body.alkol >= 50 ? 0.12 : 0), 0, 1);
  p.done.dans = (p.done.dans ?? 0) + 1;
  if (s > (p.done.dansEn ?? 0) / 100) p.done.dansEn = Math.round(s * 100);
  p.energy = clamp(p.energy - 13, 4, 100);
  bump(p, "moral", s >= 0.72 ? 7 : s >= 0.42 ? 4.5 : 2);
  bump(p, "sosyallik", 0.8);
  if (s >= 0.72) bump(p, "taninirlik", 0.5);
  train(w, "beden", 3);
  unwind(p, dayOf(m));
  duy(w, "pistte", "", 0.6 + s * 0.4);
  hold(w, "dans", 35);
  return s;
}
function turAct(w: World, q: Mekan, id: string, el: number | null): string {
  const p = w.player, m = minuteOf(w), ode = (v: number): boolean => !v || fromPurse(w, fiyat(w, q, v), "eğlence"),
    uc = (s: number, l: { iyi: string[]; orta?: string[]; kotu: string[] }): string => pick2(w, s >= 0.68 ? l.iyi : s >= 0.4 && l.orta ? l.orta : l.kotu);
  if (id === "dans") {
    say_(w, q, "dans");
    return uc(dans(w, el), PIST);
  }
  if (id === "bira" || id === "raki") {
    if (!ode(id === "bira" ? TL.bira : TL.duble)) return "Yetmiyor.";
    p.inv[id] = has(p, id) + 1;
    const said = consume(w, id, true);
    return `${pick2(w, ICKI[id])}${/bayıl|kustu|hastane/i.test(said) ? ` ${said}` : ""}`;
  }
  if (id === "su") {
    say_(w, q, "su");
    p.body.alkol = clamp(p.body.alkol - 4, 0, 100);
    return pick2(w, ICKI.su);
  }
  if (id === "yikan" && (q.tur === "hamam" || q.tur === "kaplica")) {
    if (!ode(TL[q.tur])) return "Yetmiyor.";
    say_(w, q, "yikan");
    p.closet.kir = 0;
    etki(w, q.tur === "hamam" ? "m6 v1 e6" : "m5 s2 e8");
    unwind(p, dayOf(m));
    hold(w, "semt", 60);
    return pick2(w, YIKAN[q.tur]);
  }
  if (id === "kurek") {
    if (!ode(TL.kurek)) return "Yetmiyor.";
    say_(w, q, "kurek");
    const s = el ?? 0.3 + rnd2(w) * 0.5;
    p.done.kurek = (p.done.kurek ?? 0) + 1;
    etki(w, `m${s >= 0.68 ? 7 : 4} e-9 be3`);
    unwind(p, dayOf(m));
    hold(w, "semt", 45);
    return uc(s, KUREK_);
  }
  if (id === "pedal") {
    if (!ode(TL.pedal)) return "Yetmiyor.";
    say_(w, q, "pedal");
    etki(w, "m5 e-12 be4 s0.5");
    unwind(p, dayOf(m));
    hold(w, "semt", 50);
    return pick2(w, PEDAL);
  }
  if (id === "balon" || id === "pota") {
    if (id === "balon" && !ode(TL.balon)) return "Yetmiyor.";
    say_(w, q, id);
    const s = el ?? 0.25 + rnd2(w) * 0.6;
    etki(w, id === "balon" ? `m${s >= 0.68 ? 5 : 1}` : `m${s >= 0.68 ? 6 : 3} e-10 be3`);
    hold(w, "semt", id === "balon" ? 8 : 25);
    return uc(s, id === "balon" ? BALON : POTA_);
  }
  if (id === "file") {
    if (!fromPurse(w, fileTl(w, q), "market")) return "Yetmiyor.";
    p.inv.erzak = (p.inv.erzak ?? 0) + GROCERY_MEALS;
    p.done.pazar = (p.done.pazar ?? 0) + 1;
    p.hunger = Math.max(0, p.hunger - 12); // (one tastes one's way along the stalls)
    return pick2(w, aksamPazari(m) && q.tur === "pazar" ? PAZAR.aksam : PAZAR.gunduz);
  }
  if (id === "kasa") {
    say_(w, q, "kasa");
    p.money = r2(p.money + TL.kasa);
    etki(w, "e-24 be4 i1");
    hold(w, "semt", 120);
    return `${pick2(w, HAL_.kasa)} ${lira(TL.kasa)}.`;
  }
  if (id === "tamir") {
    const c = aracim(w), v = c ? r2(repairPrice(c) * 0.75) : 0;
    if (!c || !fromPurse(w, v, "araç")) return "Yetmiyor.";
    tamirEt(c);
    hold(w, "semt", 40);
    return pick2(w, SANAYI_);
  }
  return id.startsWith("ah_") ? acikAct(w, q, id, el) : oyunAct(w, q, id, el);
}
export function mekanAct(w: World, id: string, action: string): string {
  const q = mekanOf(w, id), p = w.player, [verb, arg] = action.split(":");
  if (!q) return "";
  const v = mekanView(w, id), a = v.groups.flatMap((g) => g.actions).find((x) => x.id === action || (x.id === verb && arg !== undefined && verb !== "is"));
  if (v.closed) return `${v.closed}.`;
  if (!a || a.off) return a?.off ? `${a.off.replace(/^./, (c) => c.toLocaleUpperCase("tr"))}.` : "";
  if (verb === "borc") {
    const sum = p.done[`mkb:${q.id}`];
    if (!fromPurse(w, sum, "borç")) return "Yetmiyor.";
    delete p.done[`mkb:${q.id}`];
    delete p.done[`mkv:${q.id}`];
    return kadro(q, PAVYON.borcOde, { tl: lira(sum) });
  }
  if (verb === "gir") {
    if (!fromPurse(w, q.giris!, "eğlence")) return "Yetmiyor.";
    say_(w, q, "giris");
    return [q.karsila[(kacGece(w, q) + 1) % q.karsila.length], gel(w, q)].filter(Boolean).join(" ");
  }
  const el = arg !== undefined && verb !== "is" ? Number(arg) : null, zar = verb.endsWith("zar"), is = zar ? verb.slice(0, -3) : verb;
  if (verb !== "is" && q.tur === "pavyon") return pavyonAct(w, q, is, Number.isFinite(el) ? el : null);
  const ilk = gel(w, q);
  if (verb === "rc") return [raconAct(w, action), ilk].filter(Boolean).join(" ");
  if (verb !== "is") return [turAct(w, q, is, Number.isFinite(el) ? el : null), gorul(w, q), ilk].filter(Boolean).join(" ");
  const e = q.isler.find((x) => x.id === arg)!, n = e.biri ? w.npcs.find((x) => x.id === e.biri) : undefined, tutar = fiyat(w, q, e.tl ?? 0), t = masaOf(w, q);
  if (t && e.tl) t.tl += e.tl; // it is put on the bill
  else if (tutar && !fromPurse(w, tutar, "eğlence")) return "Yetmiyor.";
  const ok = !e.zar || rnd2(w) < chanceOf(p, { attr: e.zar[0], diff: e.zar[1] }), kere = say_(w, q, e.id);
  if (e.zar) train(w, e.zar[0], ok ? 6 : 3);
  p.energy = clamp(p.energy - (e.enerji ?? 0), 4, 100);
  etki(w, ok ? e.etki : e.olmazEtki!, n);
  if (DINLENDIRIR.has(q.tur)) unwind(p, dayOf(minuteOf(w)));
  const l = ok ? e.olur : e.olmaz!, soz = [e.zar ? (ok ? "🎲 Tuttu." : "🎲 Tutmadı.") : "", l[(kere - 1) % l.length], gorul(w, q), ilk].filter(Boolean).join(" ");
  hold(w, "semt", e.dk);
  p.house.laf = soz;
  return soz;
}

/** Where somebody whose day is planned would go with an hour or two to spare: open, near enough in price, nothing that is put on a bill or danced all night;
 *  `n` turns it round from day to day. Never the pavyon: that is a door one goes through oneself. */
export function gidilir(w: World, n: number): [Mekan, string] | null {
  const p = w.player, son = Math.min(40, p.money * 0.08), l: [Mekan, string][] = [];
  if (p.masa) return null;
  for (const q of semtOf(burasi(w))?.mekanlar ?? []) {
    if (q.tur === "pavyon" || q.tur === "kulup" || p.done[`mkb:${q.id}`] || kapali(w, q)) continue;
    for (const e of q.isler) if (!isOff(w, q, e) && fiyat(w, q, e.tl ?? 0) + (q.giris ?? 0) <= son && !/(^| )(a|k)\d/.test(e.etki)) l.push([q, e.id]);
  }
  return l.length ? l[n % l.length] : null;
}

// ---- with one's own hands (ui/play/el.ts) ------------------------------------------------------------------------------------------------------------------
export type MekanBench = { oyun: OyunId; ad: string; zor: number; el: number };
export function mekanBench(w: World, page: string, id: string): MekanBench | null {
  const q = mekanMi(page) ? mekanOf(w, page) : undefined, p = w.player, zor = (v: number): number => Math.max(0, Math.min(5, Math.round(v)));
  if (!q) return null;
  if (id.startsWith("ah_")) return acikBench(w, q, id);
  if (id === "dans") return { oyun: "dans", ad: q.tur === "pavyon" ? "Oyun havası" : "Pist", zor: zor((p.done.dans ?? 0) / 4), el: 0 };
  if (id === "kurek") return { oyun: "kurek", ad: "Kürek", zor: zor((p.done.kurek ?? 0) / 2), el: zor((p.rpg.attr.beden - 3) / 1.5) };
  if (id === "mac") return { oyun: "dans", ad: "Tezahürat", zor: zor(1 + (p.tribun?.[burasi(w)]?.son.length ?? 0) / 4), el: zor((p.rpg.attr.karizma - 3) / 2) };
  if (id === "balon") return { oyun: "nisan", ad: "Balonlar", zor: 1, el: 1 };
  return id === "pota" ? { oyun: "basket", ad: "Pota", zor: 1, el: zor((p.rpg.attr.beden - 3) / 1.5) } : null;
}

// ---- by itself ---------------------------------------------------------------------------------------------------------------------------------------------
/** A table one has walked away from, a name in the book, what is said the day after. */
export function mekanMinute(w: World, m: number): void {
  const p = w.player, t = p.masa, tod = todOf(m);
  if (t) {
    const q = semtOf(burasi(w))?.mekanlar?.find((x) => x.id === t.y);
    if (!q || t.g !== gece(m) || kapali(w, q, m)) {
      if (q) {
        const v = sisir(w, q, t);
        kalk(w, q, v);
        w.toast = { text: kadro(q, PAVYON.kapandi, { tl: lira(v) }), tick: w.tick };
      } else {
        p.done[`mkb:${t.y}`] = r2((p.done[`mkb:${t.y}`] ?? 0) + t.tl * 1.25);
        p.done[`mkv:${t.y}`] = dayOf(m) + 3;
        delete p.masa;
      }
    } else if (!p.held && Math.hypot(p.x - q.x, p.y - q.y) > 7) {
      const v = r2(sisir(w, q, t) * 1.1);
      kalk(w, q, v);
      bump(p, "itibar", -2);
      w.toast = { text: kadro(q, PAVYON.kactin, { tl: lira(v) }), tick: w.tick };
    }
  }
  if (tod !== hm(10, 30)) return;
  acikMinute(w, m);
  for (const q of semtOf(burasi(w))?.mekanlar ?? []) {
    if (p.done[`mkd:${q.id}`] === dayOf(m) - 1 && hash(w.seed, dayOf(m), hashStr(q.id)) < 0.4) {
      const l = q.dedikodu?.length ? q.dedikodu : DEDIKODU;
      say(w, m, l[Math.floor(hash(w.seed, dayOf(m), 9863) * l.length)].replaceAll("{ad}", p.name).replaceAll("{yer}", q.ad));
      bump(p, "taninirlik", 0.3);
    }
    const v = p.done[`mkv:${q.id}`];
    if (v !== undefined && p.done[`mkb:${q.id}`] && dayOf(m) >= v && q.kadro) {
      p.done[`mkv:${q.id}`] = dayOf(m) + 3;
      p.done[`mkb:${q.id}`] = r2(p.done[`mkb:${q.id}`] * 1.1);
      bump(p, "itibar", -2);
      bump(p, "moral", -4);
      w.toast = { text: kadro(q, PAVYON.bekler[dayOf(m) % PAVYON.bekler.length]), tick: w.tick };
    }
  }
}
