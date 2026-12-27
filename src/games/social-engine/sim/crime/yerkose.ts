// The corner of a quarter away from Daramcık (world/areas/kose.ts). One may say good evening, stand a round of tea, stand there for a night; or want it for
// oneself. Whoever holds it takes a week's money, and has to be there on the night the others come back for it.
import type { World, YerKose } from "../../core/types.ts";
import { DAY, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { level } from "../../core/prices.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { HERE } from "../../world/district.ts";
import { semtAdi, semtOf, semtte, kayitOf } from "../../world/areas/index.ts";
import type { Kose } from "../../world/areas/kose.ts";
import { ilceOf } from "../../world/turkiye.ts";
import { burasi } from "../yer.ts";
import { hold } from "../body/vice.ts";
import { fromPurse } from "../money/estate.ts";
import type { Group, View } from "../money/finance.ts";
import { hasNumber, text } from "../phone.ts";
import { raconRate, train } from "../rpg.ts";
import { bump } from "../stats.ts";
import { cornerHours, type Stander } from "./crew.ts";
import { startFight } from "./fight.ts";
import { raconAct, raconGrup, raconKavga } from "./racon.ts";

export const YERKOSE = new Set(["yerkose"]);
const clamp = (v: number, lo = 0, hi = 100): number => Math.max(lo, Math.min(hi, v));
const CAY = 60,
  NOBET = 170,
  ADAM = 190;
/** An evening is one evening until two in the morning. */
const gece = (m: number): number => dayOf(m - hm(4));
export const koseBurada = (w: World): Kose | undefined => (HERE.id === burasi(w) ? semtOf(burasi(w))?.kose : undefined);
const hal = (w: World): YerKose => ((w.player.kose ??= {})[burasi(w)] ??= { rel: 0, selam: -9, cay: -9, nobet: -9, kavga: -99, zarf: -99 });
const oku = (w: World, id = burasi(w)): YerKose | undefined => w.player.kose?.[id];
/** What a week of it brings: as much as the district has. */
export const haftalik = (w: World, id = burasi(w)): number => Math.round((340 * (ilceOf(kayitOf(id)?.ilce ?? "")?.gecim ?? 1) * level()) / 10) * 10;
const para = (v: number): number => Math.round(v * level());
const racon = (w: World, v: number): void => void (w.player.law.racon = clamp(w.player.law.racon + v * (v > 0 ? raconRate(w.player) : 1)));
/** Whose it is, for the ground, for whoever stands there and for the page. */
export const kimin = (w: World): "sen" | "onlar" => (oku(w)?.sen ? "sen" : "onlar");
/** Friends of the corner are not stopped in that quarter's dark (sim/crime/fight.ts). */
export const kollanir = (w: World): boolean => !!koseBurada(w) && (kimin(w) === "sen" || (oku(w)?.rel ?? 0) >= 30);
const arasi = (v: number): string => (v >= 60 ? "ağabeyler gibi" : v >= 30 ? "selamlaşıyorsunuz" : v >= 5 ? "göz aşinalığı" : v > -15 ? "tanımıyorlar" : "yolun oradan geçmesin");

export function yerkoseView(w: World): View {
  const k = koseBurada(w),
    p = w.player,
    m = minuteOf(w),
    q = oku(w),
    rel = q?.rel ?? 0,
    out = cornerHours(m),
    n = gece(m);
  if (!k) return { title: "Köşe", sub: "Bu semtin köşesinde kimse durmuyor.", lines: [], groups: [] };
  const groups: Group[] = [];
  if (!q?.sen) {
    groups.push({
      title: k.tayfa, note: !out ? "Akşam altıdan sonra gelirler." : rel >= 30 ? k.soz.dost[n % k.soz.dost.length] : k.soz.tanimaz,
      actions: [
        { id: "selam", label: "Selam ver", off: !out ? "köşe boş" : q?.selam === n ? "verdin" : undefined },
        { id: "cay", label: `Bir tur çay ısmarla · ${tl(para(CAY))}`, off: !out ? "köşe boş" : (q?.cay ?? -9) > n - 3 ? "yeni içtiler" : undefined },
        { id: "nobet", label: `İki saat kapıda dur · ${tl(para(NOBET))}`, off: !out ? "köşe boş" : rel < 20 ? "önce tanısınlar" : (q?.nobet ?? -9) > n - 2 ? "dün durdun" : p.energy < 25 ? "ayakta duramıyorsun" : undefined },
      ],
    });
    groups.push({
      title: "Köşeyi istemek", note: `${k.reis} bunu iki kere sormaz. Kazanırsan ${semtte(burasi(w))} köşe senden sorulur: haftada ${tl(haftalik(w))}, ama almaya gelirler.`,
      actions: [{ id: "iste", label: `"Burası artık benim" de (kavga)`, off: !out ? "köşe boş" : p.law.racon < 12 ? "adını duyan yok, racon 12" : (q?.kavga ?? -99) > n - 7 ? "bir hafta geçsin" : undefined }],
    });
  } else {
    groups.push({
      title: "Senin köşen", note: q.gelen !== undefined ? k.soz.geldi : k.soz.senin,
      actions: [
        ...(q.gelen !== undefined ? [{ id: "karsila", label: `${k.reis} ile yüzleş (kavga)`, off: out && gece(q.gelen) === n ? undefined : "akşamı bekle" }] : []),
        { id: "zarf", label: `Haftalığı topla · ${tl(haftalik(w))}`, off: dowOf(m) !== 4 && dowOf(m) !== 5 ? "cuma ve cumartesi" : q.zarf > n - 5 ? "topladın" : undefined },
        { id: "adam", label: q.adam ? "Bekleyenleri gönder" : `İki kişi beklet · haftada ${tl(para(ADAM))}` },
        { id: "birak", label: `Köşeyi ${k.reis}'e geri ver` },
      ],
    });
  }
  return { title: k.yer, sub: q?.sen ? "Akşamları orada kimin durduğuna bakıp senin adını söylüyorlar." : `${k.tayfa}, reisleri ${k.reis}.`, lines: [["Kimin", q?.sen ? "senin" : k.tayfa], ["Aranız", arasi(rel)], ["Raconun", String(Math.round(p.law.racon))]], groups: out ? [...groups, ...raconGrup(w)] : groups };
}
export function yerkoseAct(w: World, id: string): string {
  if (id.startsWith("rc:")) return cornerHours(minuteOf(w)) ? raconAct(w, id) : "Köşede kimse yok.";
  const k = koseBurada(w),
    p = w.player,
    m = minuteOf(w),
    n = gece(m),
    out = cornerHours(m);
  if (!k) return "";
  const q = hal(w);
  if (!q.sen && !out) return "Köşede kimse yok.";
  if (id === "selam" && !q.sen) {
    if (q.selam === n) return "Selamın alındı; ikincisi sayılmaz.";
    q.selam = n;
    q.rel = clamp(q.rel + (p.law.racon >= 25 ? 5 : 3), -100);
    train(w, "sokak", 2);
    const l = q.rel >= 30 ? k.soz.dost : k.soz.selam;
    return l[Math.floor(hash(w.seed, n, hashStr(k.yer)) * l.length)];
  }
  if (id === "cay" && !q.sen) {
    if (q.cay > n - 3) return "Yeni içtiler.";
    if (!fromPurse(w, para(CAY), "ikram")) return `Bir tur ${tl(para(CAY))}.`;
    q.cay = n;
    q.rel = clamp(q.rel + 9, -100);
    return k.soz.cay;
  }
  if (id === "nobet" && !q.sen) {
    if (q.rel < 20 || q.nobet > n - 2 || p.energy < 25) return "Bu gece olmaz.";
    q.nobet = n;
    q.rel = clamp(q.rel + 5, -100);
    p.energy = Math.max(4, p.energy - 16);
    p.money = r2(p.money + para(NOBET));
    p.law.heat = clamp(p.law.heat + 1.5);
    racon(w, 1);
    train(w, "sokak", 5);
    hold(w, "semt", 120);
    return k.soz.nobet;
  }
  if (id === "iste" && !q.sen) {
    if (p.law.racon < 12 || q.kavga > n - 7) return "Daha değil.";
    q.kavga = n;
    dovus(w, k);
    return "";
  }
  if (id === "karsila" && q.sen && q.gelen !== undefined) {
    if (!out || gece(q.gelen) !== n) return "Akşamı bekle.";
    dovus(w, k);
    return "";
  }
  if (id === "zarf" && q.sen) {
    if ((dowOf(m) !== 4 && dowOf(m) !== 5) || q.zarf > n - 5) return "Daha günü değil.";
    q.zarf = n;
    const v = haftalik(w) - (q.adam ? para(ADAM) : 0);
    p.crew.kasa = r2(p.crew.kasa + v);
    p.law.heat = clamp(p.law.heat + 3);
    return `Zarflar toplandı${q.adam ? ", bekleyenlerin payı ayrıldı" : ""}: ${tl(v)}. Tayfanın kasasına girdi.`;
  }
  if (id === "adam" && q.sen) {
    if (q.adam) delete q.adam;
    else q.adam = 1;
    return q.adam ? "İki kişi bulundu. Biri uzun, biri konuşkan; ikisi bir adam eder." : "Gönderdin. Köşe bu gece kendi başına.";
  }
  if (id === "birak" && q.sen) {
    kaybet(w, burasi(w));
    q.rel = clamp(q.rel + 25, -100);
    racon(w, -3);
    return `${k.reis} anahtar bekliyordu; köşenin anahtarı olmaz. Elini sıktı.`;
  }
  return "";
}
const dovus = (w: World, k: Kose): void => {
  startFight(w, { name: k.reis, skill: k.kuvvet, armed: 1 }, "yer", false);
  if (w.fight) w.fight.look = k.look[0];
};
function kaybet(w: World, id: string): void {
  const q = w.player.kose![id];
  for (const x of ["sen", "adam", "gelen"] as const) delete q[x];
}
/** The fight over it has ended, one way or the other. */
export function yerKavga(w: World, how: string): string {
  const masa = raconKavga(w, how);
  if (masa) return masa;
  const k = koseBurada(w);
  if (!k) return "";
  const q = hal(w),
    iyi = how === "yendi" || how === "korkuttu";
  if (q.sen) {
    delete q.gelen;
    if (iyi) {
      racon(w, 3);
      return "Köşe yerinde kaldı.";
    }
    kaybet(w, burasi(w));
    return k.soz.aldi;
  }
  if (iyi) {
    Object.assign(q, { sen: 1, zarf: gece(minuteOf(w)) });
    q.rel = clamp(q.rel - 15, -100);
    racon(w, 5);
    bump(w.player, "taninirlik", 3);
    w.feed.push({ m: minuteOf(w), text: `${semtte(burasi(w))} ${k.yer} el değiştirmiş; ${w.player.name} diyorlar.` });
    return k.soz.yendi;
  }
  q.rel = clamp(q.rel - 12, -100);
  return how === "yatisti" ? "Laf lafı kesti. Kimse kimseye bir şey demedi." : k.soz.yenildi;
}

/** Whoever stands there of an evening: at the corner, a step apart. */
export function yerStanders(w: World): Stander[] {
  const k = koseBurada(w);
  if (!k || !cornerHours(minuteOf(w))) return [];
  const q = oku(w),
    [x, y] = k.at;
  if (q?.sen && !q.adam && q.gelen === undefined) return [];
  return k.look.map((look, i) => ({ id: `yerkose:${i}`, look: q?.sen && q.adam && q.gelen === undefined ? { ...look, top: (look.top + 5) % 12, hair: (look.hair + 2) % 6 } : look, x: x + (i ? 0.9 : -0.4), y: y + (i ? 0.35 : -0.1), fx: i ? -1 : 0, fy: i ? 0 : 1 }));
}
/** Once a day, at noon, for every corner one has; and the hour the night is over they have come on. */
export function yerkoseMinute(w: World, m: number): void {
  const l = w.player.kose;
  if (!l) return;
  const tod = todOf(m);
  if (tod !== hm(12) && tod !== hm(2)) return;
  for (const id in l) {
    const q = l[id],
      k = semtOf(id)?.kose;
    if (!q.sen || !k) continue;
    if (tod === hm(12)) {
      if (q.gelen === undefined && gece(m) - q.kavga > 6 && rnd2(w) < (q.adam ? 0.045 : 0.09)) {
        q.gelen = m + hm(20) - hm(12) + DAY;
        q.kavga = gece(m);
        text(w, w.player.crew.hands[0] && hasNumber(w, w.player.crew.hands[0].id) ? w.player.crew.hands[0].id : "gizli", `${semtAdi(id)}: ${k.soz.geldi} Yarın akşam altıyla gece iki arası orada ol; olmazsan köşe onların.`);
      }
    } else if (q.gelen !== undefined && m > q.gelen) {
      // nobody of one's own was there; two for pay may hold it once
      delete q.gelen;
      if (q.adam && rnd2(w) < 0.4) text(w, "gizli", `${semtAdi(id)}: beklettiğin ikisi köşeyi tuttu. Uzun olanın dişi gitti, konuşkan hâlâ konuşuyor.`);
      else {
        kaybet(w, id);
        text(w, "gizli", `${semtAdi(id)}: ${k.soz.aldi}`);
        racon(w, -4);
      }
    }
  }
}
