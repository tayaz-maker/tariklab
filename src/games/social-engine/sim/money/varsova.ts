// Living and working in Warsaw. A contract is signed where the rooms are, by whoever may stay; no lorry comes, the home is there the same day and the boxes
// follow on a pallet. From then on one's money is złoty: what is in the pocket and the bank keeps its worth in that, not in lira. Whoever may not work yet is
// written a letter for the office for foreigners (sim/street/daire.ts), and the place is kept; whoever works without a paper is found one day. What rooms cost
// and what is said is in world/money/varsova.ts. It comes after the first screen.
import type { World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { plDuzey, zlotyde } from "../../core/para.ts";
import { hash, pick2, rint2 } from "../../core/rng.ts";
import { FIRST } from "../../world/district.ts";
import { ilceOf } from "../../world/turkiye.ts";
import { kayitOf, semtinden, semtte } from "../../world/areas/index.ts";
import { IS, KIRA_ZL, KONTRAT, MAKAS, ODALAR, PALET, PIT, TASIN, YURT } from "../../world/money/varsova.ts";
import { isOf } from "../../world/work/jobs.ts";
import type { UlkeId } from "../../world/ulke.ts";
import { IS_TR } from "../../world/street/gurbet.ts";
import { burasi, evSemti, ulkesi } from "../yer.ts";
import { bump } from "../stats.ts";
import { evSahibi } from "../upkeep.ts";
import { hasNumber, text } from "../phone.ts";
import { izinOf } from "../oturum.ts";
import { hakki, yurdu } from "../street/sinir.ts";
import { sghde } from "../work/sgh.ts";
import { ageOf, bossOf, onPayroll, resign } from "../work/career.ts";
import { packUp } from "../family/house.ts";
import { evAdi, evDegis } from "../family/tasinma.ts";
import { fromPurse } from "./estate.ts";

/** A sum in the złoty of a day, to the nearest ten, in what everything is kept in. */
const onluk = (n: number, m: number): number => r2((Math.round(n / 10) * 10) / zlotyde(m));
export const plEvde = (w: World): boolean => ulkesi(evSemti(w)) === "pl";
export const yurtMu = (semt: string, tier: number): boolean => semt === YURT.semt && tier === YURT.tier;
export const odaAdi = (semt: string, tier: number): string => (yurtMu(semt, tier) ? YURT.ad : ODALAR[tier]);
/** What rooms are let for there under a contract signed on a day. */
export function plKira(w: World, tier: number, semt: string, m = minuteOf(w)): number {
  if (yurtMu(semt, tier)) return onluk((sghde(w) ? YURT.ogrenci : YURT.konuk) * plDuzey(m), m);
  const k = kayitOf(semt)!;
  return onluk(KIRA_ZL[tier] * (ilceOf(k.ilce)?.kira ?? 1) * (k.kat ?? 1) * plDuzey(m), m);
}
/** Why a contract for rooms in a quarter cannot be signed now, or "". */
export function kontratEngeli(w: World, semt: string, tier?: number): string {
  const u = ulkesi(semt);
  if (u !== ulkesi(burasi(w))) return KONTRAT.orada;
  if (u !== yurdu(w)) {
    const h = hakki(w, u);
    if (!h) return KONTRAT.hakyok;
    // in Turkey it is the other way round: the contract comes first, and the permit asks for it
    if (h.tur === "kisa" && u === "pl") return KONTRAT.kisa;
  }
  return tier !== undefined && yurtMu(semt, tier) && !sghde(w) ? KONTRAT.ogrenci : "";
}
/** What is paid when it is signed, and whether there is anything to put on a pallet. */
export function sinirBedeli(w: World, rent: number): { all: number; kutu: boolean } {
  const h = w.player.house, kutu = h.items.length + h.box.length > 0;
  return { all: r2(rent * (onPayroll(w.player) ? 1.5 : 2) + (kutu ? PALET : 0)), kutu };
}
/** Rooms in the other country: one is there already, with a suitcase, and stays. */
export function sinirOtesi(w: World, tier: number, semt: string, rent: number, mulk = ""): string {
  const p = w.player, m = minuteOf(w), yurt = ulkesi(semt) === yurdu(w), es = p.love.stage >= 4 && p.love.who ? w.npcs.find((n) => n.id === p.love.who) : undefined;
  if (es && p.love.huzur < 50) {
    p.love.huzur = Math.max(0, p.love.huzur - 3);
    return TASIN.es;
  }
  const { all, kutu } = sinirBedeli(w, rent);
  if (!fromPurse(w, all, "taşınma")) return `Depozito, komisyon${kutu ? " ve palet" : ""} ${tl(all)} tutuyor.`;
  const dost = w.npcs.filter((n) => (n.area ?? FIRST) === evSemti(w) && n.id !== p.love.who && (n.rel.player ?? 0) >= 14 && hasNumber(w, n.id)).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))[0];
  packUp(w);
  const k = p.house.box.splice(0);
  if (k.length) p.house.palet = { m: m + (10 + rint2(w, 0, 6)) * DAY, k: [...(p.house.palet?.k ?? []), ...k] };
  p.tasin = { to: semt, tier, rent, at: m, ...(mulk ? { mulk } : {}) };
  evDegis(w);
  delete p.tasin;
  const once = p.money + p.fin.bank;
  p.money = r2(p.money * (1 - MAKAS));
  p.fin.bank = r2(p.fin.bank * (1 - MAKAS));
  text(w, "banka", TASIN.para.replace("{yer}", semtte(semt)).replace("{para}", ulkesi(semt) === "pl" ? "zloty" : "lira").replace("{n}", tl(once - p.money - p.fin.bank)), { kind: "bilgi" });
  if (dost) text(w, dost.id, pick2(w, TASIN.dost));
  bump(p, "moral", yurt ? 5 : 8);
  return `${pick2(w, yurt ? TASIN.donus : TASIN.imza)} ${evAdi(tier, semt)} senin${rent ? `; ayda ${tl(rent)}` : ""}. ${tl(all)} verdin${kutu ? ", palet içinde" : ""}.`;
}
/** Once a day, about the rent: the year is up, or the hostel has read who is a student. */
function kiraGunu(w: World, m: number): void {
  const h = w.player.home, f = (h.f ??= {});
  if (h.kind !== "kira" || h.rent <= 0) return;
  if (yurtMu(evSemti(w), h.tier)) {
    const yeni = plKira(w, h.tier, evSemti(w), m);
    if (dateOf(m).d === 1 && Math.abs(yeni - h.rent) > yeni * 0.02) {
      h.rent = yeni;
      text(w, "okul", TASIN.yurt[sghde(w) ? 1 : 0].replace("{n}", tl(yeni)));
    }
    return;
  }
  const yil = Math.floor((m - (h.since ?? m)) / (365 * DAY));
  if (yil <= (f.yil ?? 0)) return;
  f.yil = yil;
  const yeni = onluk(h.rent * zlotyde(m) * (plDuzey(m) / plDuzey(m - 365 * DAY)), m);
  if (yeni <= h.rent) return;
  h.rent = yeni;
  text(w, evSahibi(w), TASIN.zam.replace("{n}", tl(yeni)), { kind: "bilgi" });
}

// ---- work ------------------------------------------------------------------------------------------------------------------------------------------------------
export const isUlkesi = (id: string): UlkeId => ulkesi(semtinden(id));
/** Whether one may be put on anybody's books in a country: a citizen; a permit that says so; or such a permit asked for again before it ran out. */
export function calisabilir(w: World, m = minuteOf(w), ulke: UlkeId = "pl"): boolean {
  const u = w.player.ucus;
  if (yurdu(w) === ulke || u?.cifte === ulke) return true;
  if (u?.izin?.ulke === ulke && u.izin.bit > m) return !!izinOf(u.izin.id)?.calisir && !(u.yasak && u.yasak > m);
  const b = u?.basvuru;
  return b?.ulke === ulke && !!u!.gecmis?.some(([id, , son]) => izinOf(id)?.ulke === ulke && !!izinOf(id)?.calisir && son >= b.g);
}
/** The place that is kept for whoever waits for a card. */
export const sozu = (w: World, id?: string): NonNullable<NonNullable<World["player"]["ucus"]>["soz"]> | undefined => ((q) => (q && q.bit > minuteOf(w) && (!id || q.id === id) ? q : undefined))(w.player.ucus?.soz);
/** What is said about it in a country. */
export const sozleri = (ulke: UlkeId): typeof IS_TR => (ulke === "tr" ? IS_TR : IS);
/** The letter: it is what the office wants for a permit to work, and it holds the place meanwhile. */
export function mektup(w: World, id: string, rung: number): string {
  const m = minuteOf(w), u = (w.player.ucus ??= {}), bit = m + 200 * DAY;
  (u.kagit ??= {}).isi = bit;
  u.soz = { id, rung, bit };
  return sozleri(isUlkesi(id)).aldin.replace("{t}", dateText(bit, false));
}
/** Without a card, over the counter of somebody else: sooner or later there are two people in green. */
const BASKIN = 1 / 75;
const CEZA_ZL = 1000, CEZA_TL = 2400;
function isGunu(w: World, m: number): void {
  const p = w.player, c = p.career, u = (p.ucus ??= {}), yer: UlkeId = yurdu(w) === "pl" ? "tr" : "pl", j = c.job && isUlkesi(c.job.post) === yer ? c.job : null, olur = calisabilir(w, m, yer);
  if (u.soz && u.soz.bit <= m) delete u.soz;
  if (u.soz && olur && !u.soz.dedi && !j) {
    const post = isOf(u.soz.id);
    Object.assign(u.soz, { dedi: 1, bit: m + 21 * DAY });
    if (post) text(w, "isyeri", `${bossOf(w, post).name}: ${sozleri(yer).geldi.replace("{t}", dateText(u.soz.bit, false))}`, { kind: "bilgi" });
  }
  if (j && !olur && !j.off) {
    text(w, "isyeri", `${bossOf(w, isOf(j.post)!).name}: ${IS.haksiz}`, { kind: "bilgi" });
    return void resign(w);
  }
  if (j && !olur && j.day >= dayOf(m) - 1 && j.worked > 0 && hash(w.seed, dayOf(m), 7717) < BASKIN) {
    const ceza = yer === "tr" ? CEZA_TL : onluk(CEZA_ZL * plDuzey(m), m), son = m + 14 * DAY;
    if (!fromPurse(w, ceza, "ceza")) p.fin.icra = { debt: r2((p.fin.icra?.debt ?? 0) + ceza), since: m, stage: p.fin.icra?.stage ?? 1 };
    delete u.basvuru;
    delete u.soz;
    delete u.kagit?.isi;
    if (p.yol?.vize && yer === "pl") p.yol.vize = Math.min(p.yol.vize, m);
    if (u.evize) u.evize = Math.min(u.evize, m);
    Object.assign(u, { izin: { ulke: yer, id: `${yer}.is`, bit: son }, yasak: son + 365 * DAY });
    bump(p, "moral", -14);
    bump(p, "itibar", -3);
    const soz = sozleri(yer).baskin.replace("{n}", tl(ceza)).replace("{t}", dateText(son, false));
    resign(w);
    w.toast = { text: soz, tick: w.tick };
    text(w, "konsolos", soz);
    return;
  }
  // a permit that was given for a post ends with it, a month later
  if (u.izin?.id === `${yer}.is` && !j && !u.soz && u.izin.bit > m + 30 * DAY && u.cifte !== yer) {
    u.izin.bit = m + 30 * DAY;
    if (u.gecmis?.length) u.gecmis = u.gecmis.map((q, i, l) => (i === l.length - 1 ? [q[0], q[1], dayOf(m) + 30] : q));
    text(w, "konsolos", IS.bitti.replace("{t}", dateText(u.izin.bit, false)));
  }
}

// ---- the tax office ---------------------------------------------------------------------------------------------------------------------------------------------
/** From August 2019 nothing is taken from the wage of anybody under twenty-six. */
export const gencMi = (w: World, m = minuteOf(w)): boolean => ageOf(w) < 26 && dateOf(m).y * 100 + dateOf(m).mo >= 201908;
export const GENC_ARTI = 1.09;
/** A wage has been paid there, on the books: a month for the yearly declaration. */
export function plMaas(w: World, m: number): void {
  const pit = ((w.player.ucus ??= {}).pit ??= {}), y = String(dateOf(m).y);
  pit[y] = (pit[y] ?? 0) + 1;
  if (gencMi(w, m) && !w.player.done.pitgenc) {
    w.player.done.pitgenc = 1;
    text(w, "banka", PIT.genc, { kind: "bilgi" });
  }
}
/** The last day of April: what was taken every month for a year that had fewer of them comes back. */
function vergiGunu(w: World, m: number): void {
  const d = dateOf(m), pit = w.player.ucus?.pit;
  if (!pit || d.mo !== 4 || d.d !== 30) return;
  const y = String(d.y - 1), ay = pit[y] ?? 0;
  delete pit[y];
  if (ay < 1 || ay > 11) return;
  const k = d.y - 1 >= 2022 ? 1 : 0, n = r2(Math.min(PIT.ay[k] * (12 - ay), PIT.kesilen[k] * ay) / zlotyde(m));
  w.player.fin.bank = r2(w.player.fin.bank + n);
  text(w, "banka", PIT.iade.replace("{y}", y).replace("{a}", String(ay)).replace("{n}", tl(n)), { kind: "bilgi" });
}

/** Every ten minutes (sim/street/ucus.ts); most of it once a day at eleven. */
export function varsovaMinute(w: World, m: number): void {
  const p = w.player, h = p.house, tod = todOf(m);
  if (h.palet && m >= h.palet.m && tod >= hm(9) && tod < hm(20)) {
    h.box.push(...h.palet.k);
    delete h.palet;
    h.rev++;
    text(w, "nakliye", TASIN.palet);
  }
  if (tod !== hm(11)) return;
  if (plEvde(w)) kiraGunu(w, m);
  if (p.ucus && (p.ucus.soz || p.ucus.izin?.id.endsWith(".is") || (p.career.job && isUlkesi(p.career.job.post) !== yurdu(w)))) isGunu(w, m);
  vergiGunu(w, m);
}
