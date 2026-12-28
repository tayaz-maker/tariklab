// Under the open sky: what one learns a step at a time where there is room for it (world/play/acikhava.ts). A step a day; the next is shown when the last
// has gone well; with one's own hands where there is a game for it, with the dice otherwise. Hills are for a book, a night in a tent happens once, and what
// lies in a wreck belongs to a museum. It hangs on the places of a quarter (sim/play/mekan.ts) and comes after the first screen. New chance: rnd2.
import type { World } from "../../core/types.ts";
import { DAY, clockText, dateOf, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { pick2, rnd2 } from "../../core/rng.ts";
import { tl } from "../../core/money.ts";
import type { Mekan } from "../../world/areas/mekan.ts";
import { KAMP, SPORLAR, TESTI, ZIRVE, ZIRVE_SOZ, type Spor } from "../../world/play/acikhava.ts";
import { hold } from "../body/vice.ts";
import { fromPurse } from "../money/estate.ts";
import type { Group } from "../money/finance.ts";
import { chanceOf } from "../people/story.ts";
import { isRaining } from "../people/npc.ts";
import { train } from "../rpg.ts";
import { bump, unwind } from "../stats.ts";
import { etki, type MekanBench } from "./mekan.ts";

type Acik = NonNullable<World["player"]["acik"]>;
const acikOf = (w: World): Acik => (w.player.acik ??= { d: {}, zirve: [], kamp: 0 });
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const sporu = (id: string): Spor | undefined => SPORLAR.find((s) => s.id === id);
/** A place with a sport of its own does without the hoop that hangs in the others. */
export const kendiSporu = (yer: string): boolean => SPORLAR.some((s) => s.yer.includes(yer)) || yer in ZIRVE;
const kacinci = (w: World, s: Spor): number => w.player.acik?.d[s.id]?.n ?? 0;
export const bitti = (w: World, id: string): boolean => !!w.player.acik?.d[id]?.bit;
/** The step that is next, and after the last of them the last again. */
const adimi = (w: World, s: Spor): Spor["adim"][number] => s.adim[Math.min(kacinci(w, s), s.adim.length - 1)];
const sans = (w: World, s: Spor): number => clamp(chanceOf(w.player, { attr: s.attr, diff: adimi(w, s)[1] }) + (bitti(w, s.id) ? 0.12 : 0), 0.05, 0.95);
/** How well a hand has to have done for a step of this weight. */
export const gerek = (zor: number): number => 0.46 + zor * 0.035;
const aylar = (ay: number[]): string => (ay.includes(12) ? "eylül ile şubat arası" : ay[0] >= 9 ? "sonbaharda" : "havalar ısınınca");
function neden(w: World, s: Spor): string {
  const p = w.player, m = minuteOf(w), tod = todOf(m);
  if (p.done[`ah:${s.id}`] === dayOf(m)) return "bugünlük bu kadar";
  if (s.ay && !s.ay.includes(dateOf(m).mo)) return aylar(s.ay);
  if (s.saat && !s.saat.some(([a, b]) => tod >= a && tod < b)) return s.saat.map(([a, b]) => `${clockText(a)}–${clockText(b)}`).join(", ");
  if (s.kuru && isRaining(w, m)) return "yağmurda olmaz";
  if (p.body.alkol >= 10) return "ayık gel";
  if (p.stats.saglik < 35) return "önce iyileş";
  return p.energy < s.enerji + 4 ? "yorgunsun" : p.money + p.fin.bank < s.tl ? "para yetmiyor" : "";
}
export function acikGrup(w: World, q: Pick<Mekan, "id">): Group[] {
  const p = w.player, m = minuteOf(w), out: Group[] = [], a = p.acik, kapi = (off: string): { off?: string } => (off ? { off } : {});
  for (const s of SPORLAR) {
    if (!s.yer.includes(q.id) || (s.once && !bitti(w, s.once))) continue;
    const n = kacinci(w, s), son = bitti(w, s.id), [ad] = adimi(w, s), off = kapi(neden(w, s)), x = a?.d[s.id], para = s.tl ? ` · ${tl(s.tl)}` : "", zar = `🎲 %${Math.round(sans(w, s) * 100)}`, odul = s.odul?.[Math.min(n, s.adim.length - 1)] ?? 0;
    out.push({
      title: s.baslik, note: n ? undefined : s.not, lines: [["Basamak", son ? "hepsi tamam" : `${n + 1} / ${s.adim.length}`], ...(x?.en ? [["En iyi elin", `%${x.en}`] as [string, string]] : []), ...(odul ? [["Tutarsa", tl(son ? Math.round(odul / 2) : odul)] as [string, string]] : [])],
      actions: s.oyun ? [{ id: `ah_${s.id}`, label: `${ad}${para}`, not: `${s.dk} dk`, ...off }, { id: `ah_${s.id}zar`, label: `Zarla geç · ${zar}`, ...off }] : [{ id: `ah_${s.id}`, label: `${ad}${para} · ${zar}`, not: `${s.dk} dk`, ...off }],
    });
  }
  if (q.id in ZIRVE) {
    const var_ = a?.zirve.includes(q.id), tod = todOf(m);
    out.push({ title: ZIRVE_SOZ.baslik, note: var_ ? undefined : ZIRVE_SOZ.not, lines: [["Defterde", `${a?.zirve.length ?? 0} / ${Object.keys(ZIRVE).length}`]], actions: [{
      id: "ah_zirve", label: `${ZIRVE_SOZ.dugme} · ${ZIRVE[q.id][0]}`, not: "80 dk", ...kapi(p.done["ah:zirve"] === dayOf(m) ? "bacakların doldu" : isRaining(w, m) ? "yağmurda olmaz" : tod < hm(6) || tod >= hm(19) ? "gün ışığında" : p.energy < 22 ? "yorgunsun" : p.stats.saglik < 35 ? "önce iyileş" : ""),
    }] });
  }
  if (KAMP.yer.includes(q.id)) {
    const tod = todOf(m), [ilk, son] = KAMP.saat;
    out.push({ title: KAMP.baslik, note: KAMP.not, lines: [["Gece", `${Math.min(a?.kamp ?? 0, KAMP.gece.length)} / ${KAMP.gece.length}`]], actions: [{
      id: "ah_kamp", label: `${KAMP.dugme} · ${tl(KAMP.kirala)}`, ...kapi(!KAMP.ay.includes(dateOf(m).mo) ? "havalar ısınınca" : tod < ilk || tod >= son ? `${clockText(ilk)}–${clockText(son)}` : p.stats.saglik < 35 ? "önce iyileş" : p.money + p.fin.bank < KAMP.kirala ? "para yetmiyor" : ""),
    }] });
  }
  if (a?.testi === 1 && sporu("dalis")!.yer.includes(q.id)) out.push({ title: TESTI.baslik, note: TESTI.not, actions: [{ id: "ah_muze", label: TESTI.muze }, { id: "ah_eskici", label: `${TESTI.eskici} · ${tl(TESTI.eskiciTl)}`, not: "suç" }] });
  return out;
}
export function acikBench(w: World, q: Pick<Mekan, "id">, id: string): MekanBench | null {
  const s = sporu(id.slice(3));
  return s?.oyun && s.yer.includes(q.id) ? { oyun: s.oyun[0], ad: s.oyun[1], zor: clamp(adimi(w, s)[1] - 1, 0, 5), el: clamp(Math.round((w.player.rpg.attr[s.attr] - 3) / 1.5), 0, 5) } : null;
}
/** `el` is how it went under one's own hand, nought to one; null for the dice. */
export function acikAct(w: World, q: Pick<Mekan, "id">, id: string, el: number | null): string {
  const p = w.player, m = minuteOf(w), a = acikOf(w), ne = id.slice(3);
  if (ne === "zirve") {
    const [, soz] = ZIRVE[q.id], yeni = !a.zirve.includes(q.id);
    p.done["ah:zirve"] = dayOf(m);
    if (yeni) a.zirve.push(q.id);
    etki(w, yeni ? "m9 e-18 be4 v1 s1" : "m5 e-18 be3");
    unwind(p, dayOf(m));
    hold(w, "semt", 80);
    if (yeni && a.zirve.length === Object.keys(ZIRVE).length) {
      bump(p, "itibar", 1);
      return `${soz} ${ZIRVE_SOZ.son}`;
    }
    return yeni ? soz : ZIRVE_SOZ.yine;
  }
  if (ne === "kamp") {
    if (!fromPurse(w, KAMP.kirala, "gezi")) return "Yetmiyor.";
    p.done.yati = 4;
    p.done.yatisay = (p.done.yatisay ?? 0) + 1;
    hold(w, "yati", (dayOf(m) + 1) * DAY + hm(7) - m);
    return KAMP.not;
  }
  if (ne === "muze" || ne === "eskici") return a.testi === 1 ? testi(w, ne) : "";
  const s = sporu(ne);
  if (!s) return "";
  if (s.tl && !fromPurse(w, s.tl, "eğlence")) return "Yetmiyor.";
  const [, zor, iyi, kotu] = adimi(w, s), x = (a.d[s.id] ??= { n: 0 }), son = !!x.bit, ok = el === null ? rnd2(w) < sans(w, s) : el >= gerek(zor), once = Math.min(x.n, s.adim.length - 1);
  p.done[`ah:${s.id}`] = dayOf(m);
  p.done.acikhava = (p.done.acikhava ?? 0) + 1;
  if (el !== null) x.en = Math.max(x.en ?? 0, Math.round(clamp(el, 0, 1) * 100));
  p.energy = clamp(p.energy - s.enerji, 4, 100);
  etki(w, ok ? s.iyi : s.kotu);
  train(w, s.attr, ok ? 4 : 2);
  unwind(p, dayOf(m));
  hold(w, "semt", s.dk);
  const zarSoz = el === null ? (ok ? "🎲 Tuttu. " : "🎲 Tutmadı. ") : "", odul = ok ? Math.round((s.odul?.[once] ?? 0) / (son ? 2 : 1)) : 0;
  if (odul) p.money = Math.round((p.money + odul) * 100) / 100;
  const ek = odul ? ` ${tl(odul)}.` : "";
  if (son) return `${zarSoz}${s.yine[ok ? 0 : 1]}${ek}`;
  if (!ok) return `${zarSoz}${kotu}`;
  x.n++;
  if (x.n < s.adim.length) return `${zarSoz}${iyi}${ek}`;
  x.bit = dayOf(m);
  bump(p, "itibar", 1.5);
  bump(p, "taninirlik", 1);
  if (s.id === "dalis" && !a.testi) Object.assign(a, { testi: 1, testiG: dayOf(m) });
  return `${zarSoz}${iyi}${ek} ${s.son}`;
}
function testi(w: World, ne: "muze" | "eskici"): string {
  const p = w.player, m = minuteOf(w), a = acikOf(w);
  a.testiG = dayOf(m);
  if (ne === "muze") {
    a.testi = 2;
    etki(w, "m8 i6 v1");
    bump(p, "taninirlik", 2);
    w.feed.push({ m, text: TESTI.feed.replace("{ad}", p.name) });
    return TESTI.haber;
  }
  a.testi = 3;
  p.money += TESTI.eskiciTl;
  etki(w, "m-4 v-3 k6");
  return TESTI.sattin;
}
/** The morning after a night in a tent. */
export function kampSabah(w: World): string {
  const a = acikOf(w), [, soz, fx] = KAMP.gece[a.kamp % KAMP.gece.length], yeni = a.kamp < KAMP.gece.length;
  a.kamp++;
  w.player.done.slept = 1;
  etki(w, yeni ? fx : "m5");
  train(w, "irade", 2);
  return `${yeni ? soz : pick2(w, KAMP.gece)[1]}${a.kamp === KAMP.gece.length ? ` ${KAMP.defter}` : ""}`;
}
/** Every morning: what is owed to a museum is told in three days, by somebody; and an empty hold is noticed. */
export function acikMinute(w: World, m: number): void {
  const p = w.player, a = p.acik, gun = a?.testiG === undefined ? 0 : dayOf(m) - a.testiG;
  if (a?.testi === 1 && gun >= 3) {
    a.testi = 2;
    w.toast = { text: TESTI.gecti, tick: w.tick };
  }
  if (a?.testi === 3 && gun === 14 && p.done["ah:testi"] !== 1) {
    p.done["ah:testi"] = 1;
    etki(w, "k22 i-4 m-6");
    w.feed.push({ m, text: TESTI.duyuldu });
    w.toast = { text: TESTI.duyuldu, tick: w.tick };
  }
}
