// The language of the other country, learned on the telephone: six words a day, each of them one's own once it has been right three times; and the paper that
// says so, which nobody becomes a citizen without (world/oturum.ts: `dil`). One is asked what has gone worst so far, so whoever keeps at it gets there.
import { DILTR } from "../../world/street/gurbet.ts";
import type { World } from "../../core/types.ts";
import { DAY, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { pick2, rint2, rnd2 } from "../../core/rng.ts";
import { tl } from "../../core/money.ts";
import { DERS, KELIMELER, NOT, SINAV } from "../../world/street/lehce.ts";
import type { Group, View } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { text } from "../phone.ts";
import { train } from "../rpg.ts";
import { bump } from "../stats.ts";
import { disariVar } from "./sinir.ts";

export const TAM = 3;
const DERSTE = 6, SINAVDA = 12, GECER = 8, SINAV_AVRO = 120;
const ESIK: [string, number][] = [["B1", 80], ["A2", 42], ["A1", 15]];
type Dil = NonNullable<World["player"]["dil"]>;
const guc = (d: Dil | undefined, i: number): number => Number(d?.k[i] ?? 0);
const yazGuc = (d: Dil, i: number, v: number): void => void (d.k = d.k.padEnd(i + 1, "0").replace(new RegExp(`^(.{${i}}).`), `$1${Math.max(0, Math.min(TAM, v))}`));
export const bilinen = (w: World): number => [...(w.player.dil?.k ?? "")].filter((c) => Number(c) >= TAM).length;
/** How far one is: "", A1, A2 or B1. */
export const seviye = (w: World): string => ESIK.find(([, n]) => bilinen(w) >= n)?.[0] ?? "";
/** Which language is learnt here: that of the other country. Whoever was born in Poland learns Turkish, out of the same words the other way round. */
const turkce = (w: World): boolean => w.player.ucus?.yurt === "pl";
export const dilAdi = (w: World): string => (turkce(w) ? DILTR.ad : "Lehçe");
/** What is said about Polish, said about Turkish. */
const dile = (w: World, t: string): string => (turkce(w) ? t.replaceAll("Lehçe", DILTR.ad).replace("“świetnie”", "“aferin”").replace("“Do zobaczenia,” dedi. Görüşürüz demek, tehdit değil.", "“Görüşürüz,” dedi. Tehdit değil, veda.") : t);
/** A word of it, and what it says. */
const kelime = (w: World, i: number): [string, string] => (turkce(w) ? [KELIMELER[i][1], KELIMELER[i][0]] : KELIMELER[i]);
export const seviyeNo = (w: World): number => ["", "A1", "A2", "B1"].indexOf(seviye(w));
/** Whether there is any reason to learn it: a country to go to, or it has been begun. */
export const lehceVar = (w: World): boolean => disariVar() || !!w.player.dil;

/** Three (or four) meanings to choose from, the right one among them. */
function sor(w: World, d: Dil): void {
  const s = d.d!, i = s.l[0], n = s.sinav ? 4 : 3, o = [i];
  while (o.length < n) {
    const x = rint2(w, 0, KELIMELER.length - 1);
    if (!o.includes(x)) o.push(x);
  }
  for (let k = o.length - 1; k > 0; k--) {
    const j = rint2(w, 0, k);
    [o[k], o[j]] = [o[j], o[k]];
  }
  Object.assign(s, { o, ters: rnd2(w) < (s.sinav ? 0.6 : 0.3) });
}
/** What is asked today: half of it what one has met before and does not have yet, the weakest first; the rest is new. */
function dersi(w: World, d: Dil): number[] {
  const l = KELIMELER.map((_, i) => i), eski = l.filter((i) => guc(d, i) > 0 && guc(d, i) < TAM).sort((a, b) => guc(d, a) - guc(d, b) || a - b), yeni = l.filter((i) => !guc(d, i)), biten = l.filter((i) => guc(d, i) >= TAM);
  const out = [...eski.slice(0, yeni.length ? 4 : DERSTE)];
  for (const i of [...yeni, ...eski]) if (out.length < DERSTE && !out.includes(i)) out.push(i);
  while (out.length < DERSTE) {
    const i = biten[rint2(w, 0, biten.length - 1)];
    if (!out.includes(i)) out.push(i);
  }
  return out;
}
/** An hour in a class where everybody says it together (sim/work/sgh.ts): so many of the words that are weakest go one step up, and nobody is asked. */
export function kursta(w: World, n: number): void {
  const d = (w.player.dil ??= { k: "", g: -1 });
  for (const i of dersi(w, d).slice(0, n)) yazGuc(d, i, guc(d, i) + 1);
  train(w, "zihin", 2);
}
const sinavGunu = (w: World): number => {
  let g = dayOf(minuteOf(w)) + 28;
  while (dowOf(g * DAY) !== 5) g++;
  return g;
};
const sinavTl = (w: World): number => Math.round(SINAV_AVRO * w.eco.eur);
export function lehceView(w: World): View {
  const p = w.player, d = p.dil, m = minuteOf(w), g = dayOf(m), n = bilinen(w), sv = seviye(w), s = d?.d,
    ileri = [...ESIK].reverse().find(([, k]) => n < k),
    lines: [string, string][] = [["Seviyen", d?.b1 ? "B1, belgeli" : sv || "henüz yok"], ["Bildiğin", `${n} / ${KELIMELER.length}`], ...(ileri ? [[`${ileri[0]} için`, `${ileri[1] - n} kelime`] as [string, string]] : [])];
  if (s) {
    const [pl, tr] = kelime(w, s.l[0]), toplam = s.sinav ? SINAVDA : DERSTE;
    const sorulan = s.ters ? tr.replace(/^./, (c) => c.toLocaleUpperCase("tr")) : pl;
    return { title: sorulan, sub: s.ters ? (turkce(w) ? "Türkçesi hangisi?" : "Lehçesi hangisi?") : "Ne demek?", lines: [["Soru", `${toplam - s.l.length + 1} / ${toplam}`], ["Doğru", String(s.n)]], groups: [{ title: s.sinav ? "B1 sınavı" : "Bugünkü ders", actions: s.o.map((i, k) => ({ id: `cevap:${k}`, label: kelime(w, i)[s.ters ? 0 : 1] })) }] };
  }
  const groups: Group[] = [{ title: "Bugünkü ders", actions: [{ id: "ders", label: "Altı kelime", off: d?.g === g ? "yarın yenisi gelir" : p.energy < 10 ? "gözün kapanıyor" : undefined }] }];
  if (!d?.b1 && (n >= 60 || d?.sinav)) {
    const t = sinavTl(w), bugun = d?.sinav === g, saat = todOf(m) >= hm(8) && todOf(m) < hm(20);
    groups.push({ title: "B1 belgesi", note: d?.sinav && !bugun ? `Sınavın ${dateText(d.sinav * DAY, false)}, sekizle yirmi arası.` : "Vatandaşlık bunu ister. On iki sorudan sekizi.", actions: d?.sinav ? [{ id: "sinav", label: "Sınava gir", off: !bugun ? "günü gelmedi" : saat ? undefined : "sekizle yirmi arası" }] : [{ id: "yazil", label: `Sınava yazıl · ${tl(t)}`, off: p.money + p.fin.bank < t ? "yetmiyor" : undefined }] });
  }
  return { title: dilAdi(w), sub: turkce(w) ? DILTR.sub : DERS.sub, lines, groups };
}
export function lehceAct(w: World, action: string): string {
  const p = w.player, m = minuteOf(w), g = dayOf(m), [verb, arg] = action.split(":"), off = lehceView(w).groups.flatMap((q) => q.actions).find((a) => a.id === action);
  if (!off || off.off) return off?.off ? `${off.off.replace(/^./, (c) => c.toLocaleUpperCase("tr"))}.` : "";
  const d = (p.dil ??= { k: "", g: -1 });
  if (verb === "yazil") {
    if (!fromPurse(w, sinavTl(w), "okul")) return "Yetmiyor.";
    d.sinav = sinavGunu(w);
    return SINAV.yaz.replace("{t}", dateText(d.sinav * DAY, false));
  }
  if (verb === "ders" || verb === "sinav") {
    if (verb === "ders") d.g = g;
    else delete d.sinav;
    const l = verb === "ders" ? dersi(w, d) : [];
    while (verb === "sinav" && l.length < SINAVDA) {
      const i = rint2(w, 0, KELIMELER.length - 1);
      if (!l.includes(i)) l.push(i);
    }
    d.d = { l, n: 0, o: [], ...(verb === "sinav" ? { sinav: true as const } : {}) };
    sor(w, d);
    p.energy = Math.max(4, p.energy - (verb === "ders" ? 3 : 9));
    return verb === "ders" ? pick2(w, DERS.basla) : SINAV.basla;
  }
  const s = d.d!, i = s.l.shift()!, ok = s.o[Number(arg)] === i, [pl, tr] = kelime(w, i), eskisi = seviyeNo(w);
  if (ok) s.n++;
  if (!s.sinav) yazGuc(d, i, guc(d, i) + (ok ? 1 : -1));
  const soz = `${pick2(w, turkce(w) ? (ok ? DILTR.dogru : DILTR.yanlis) : ok ? DERS.dogru : DERS.yanlis)} ${pl}: ${tr}.${!turkce(w) && NOT[pl] ? ` ${NOT[pl]}` : ""}`;
  if (s.l.length) {
    sor(w, d);
    return soz;
  }
  delete d.d;
  if (s.sinav) {
    const gecti = s.n >= GECER;
    if (gecti) d.b1 = true;
    bump(p, "moral", gecti ? 12 : -5);
    return `${soz} ${dile(w, gecti ? SINAV.gecti : SINAV.kaldi).replace("{n}", String(s.n))}`;
  }
  train(w, "zihin", 2 + s.n / 2);
  bump(p, "moral", s.n >= 5 ? 1.5 : 0.5);
  const yeni = seviyeNo(w) > eskisi ? ` ${dile(w, DERS.seviye[seviye(w)])}` : "";
  return `${soz} ${s.n === DERSTE ? dile(w, DERS.tam) : pick2(w, DERS.bitti).replace("{n}", String(s.n))}${yeni}`;
}
/** For the diary, and for whoever forgets it. */
export const lehceDates = (w: World): { m: number; title: string; note: string }[] => (w.player.dil?.sinav ? [{ m: w.player.dil.sinav * DAY + hm(20), title: `${dilAdi(w)} B1 sınavı`, note: `Sekizle yirmi arası, telefondaki ${dilAdi(w)} sayfasından` }] : []);
export function lehceMinute(w: World, m: number): void {
  const d = w.player.dil;
  if (!d?.sinav || dayOf(m) < d.sinav || (dayOf(m) === d.sinav && todOf(m) < hm(20))) return;
  delete d.sinav;
  bump(w.player, "moral", -2);
  text(w, "konsolos", dile(w, SINAV.kacti));
}
