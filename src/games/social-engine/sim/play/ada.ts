// The islands: no motor there, so the carriage takes one round, short or long, with one more thing to see each time and a horse to be good to. The calendar
// is the real one: in December of 2019 the stables were shut, in January the carriages were gone, in the summer of 2020 quiet electric cars came. And a
// night away from one's own bed, here or in any other quarter, for whoever has missed the last boat. It comes after the first screen (core/late.ts).
import { kampSabah } from "./acikhava.ts";
import type { World } from "../../core/types.ts";
import { DAY, dateOf, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, pick2, rnd2 } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import type { Mekan } from "../../world/areas/mekan.ts";
import { FAYTON, YATI, YOLDA } from "../../world/play/ada.ts";
import { FIRST, buildingById } from "../../world/district.ts";
import { kapilarOf, kayitOf, semtAdi, semtOf } from "../../world/areas/index.ts";
import { ilceOf } from "../../world/turkiye.ts";
import { duy } from "../body/duygu.ts";
import { hold, wired } from "../body/vice.ts";
import type { Group } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { mulkOf } from "../money/ozel.ts";
import { text } from "../phone.ts";
import { train } from "../rpg.ts";
import { bump, unwind } from "../stats.ts";
import { faytonDevri } from "../street/akis.ts";
import { nextFerry } from "../street/ferry.ts";
import { burasi, evSemti } from "../yer.ts";

const kapi = (off: string): { off?: string } => (off ? { off } : {});
const gunu = (w: World): number => dayOf(minuteOf(w));
const parasi = (w: World, v: number): string => (w.player.money + w.player.fin.bank < v ? "para yetmiyor" : "");
const clamp = (v: number, lo = 0, hi = 100): number => Math.max(lo, Math.min(hi, v));

// ---- the carriage -----------------------------------------------------------------------------------------------------------------------------------------
type Tur = keyof typeof YOLDA;
const TARIFE: Record<Tur, { tl: number; dk: number; ad: string }> = { kucuk: { tl: 80, dk: 30, ad: "Küçük tur" }, buyuk: { tl: 105, dk: 70, ad: "Büyük tur" } };
const YENI: Record<Tur, number> = { kucuk: 12, buyuk: 20 };
const HAVUC = 2, CIFTLIK = 1400;
const gordu = (w: World, y: Tur): number[] => YOLDA[y].map((_, i) => i).filter((i) => w.player.done[`ft:${y}:${i}`]);
/** How well the horse knows one: a carrot a day, a hill walked beside it. */
export const boncuk = (w: World): number => w.player.done.boncuk ?? 0;
const tanir = (w: World): 0 | 1 | 2 => (boncuk(w) >= 9 ? 2 : boncuk(w) >= 3 ? 1 : 0);
export function faytonGrup(w: World): Group[] {
  const p = w.player, m = minuteOf(w), d = faytonDevri(m), bindi = p.done.fayton === gunu(w), a = gordu(w, "kucuk").length, b = gordu(w, "buyuk").length,
    lines: [string, string][] = [["Defterin", `${a + b}/${YOLDA.kucuk.length + YOLDA.buyuk.length} yer`]];
  if (d === "dur") return [
    { title: "Durak boş", note: p.done.boncukson ? FAYTON.bekle : gidiyor(m) ? FAYTON.vedaNot : FAYTON.dur, lines, actions: gidiyor(m) && !p.done.boncukson ? [
      { id: "ciftlik", label: `Boncuk’u bir çiftliğe yolla · ${tl(CIFTLIK)}`, ...kapi(tanir(w) ? parasi(w, CIFTLIK) : "onu daha tanımıyorsun") }, { id: "veda", label: "Boncuk’la vedalaş" },
    ] : [] },
  ];
  const at = d === "at", iki: Tur[] = ["kucuk", "buyuk"], yorgun = p.energy < 6 ? "gözün kapanıyor" : "";
  return [
    {
      title: at ? "Fayton" : "Elektrikli araç", note: at ? FAYTON.not : FAYTON.yeniNot, lines, actions: iki.flatMap((y) => {
        const v = at ? TARIFE[y].tl : YENI[y], not = `${at ? TARIFE[y].dk : Math.round(TARIFE[y].dk * 0.6)} dk`;
        return [
          { id: y, label: `${TARIFE[y].ad} · ${tl(v)}`, not, ...kapi(bindi ? "bugün gezdin" : parasi(w, v) || yorgun) },
          ...(at && y === "kucuk" ? [{ id: "pay", label: `Küçük tur, arabayı paylaş · ${tl(v / 2)}`, not, ...kapi(bindi ? "bugün gezdin" : parasi(w, v / 2) || yorgun) }] : []),
          ...(at && y === "buyuk" ? [{ id: "yuru", label: `Büyük tur, yokuşta in yürü · ${tl(v)}`, not, ...kapi(bindi ? "bugün gezdin" : parasi(w, v) || (p.energy < 16 ? "yorgunsun" : "")) }] : []),
        ];
      }),
    },
    ...(at ? [{ title: "Boncuk", note: ["Doru bir at. Seni daha bilmiyor.", "Doru bir at. Cebini biliyor.", "Doru bir at. Seni biliyor."][tanir(w)], actions: [{ id: "havuc", label: `Havuç ver · ${tl(HAVUC)}`, ...kapi(p.done.havuc === gunu(w) ? "bugün yedi" : parasi(w, HAVUC)) }] }] : []),
  ];
}
/** The weeks in which the horses went. */
const gidiyor = (m: number): boolean => dateOf(m).y === 2020 && dateOf(m).mo <= 3;
export function faytonAct(w: World, id: string): string {
  const p = w.player, m = minuteOf(w), a = faytonGrup(w).flatMap((g) => g.actions).find((x) => x.id === id), at = faytonDevri(m) === "at";
  if (!a) return "";
  if (a.off) return `${a.off.replace(/^./, (c) => c.toLocaleUpperCase("tr"))}.`;
  if (id === "havuc") {
    if (!fromPurse(w, HAVUC, "eğlence")) return "Para yetmiyor.";
    const l = tanir(w);
    p.done.havuc = gunu(w);
    p.done.boncuk = boncuk(w) + 1;
    bump(p, "moral", 1.5 + l);
    bump(p, "maneviyat", 0.5);
    hold(w, "semt", 5);
    return pick2(w, FAYTON.havuc[l]);
  }
  if (id === "ciftlik" || id === "veda") {
    if (id === "ciftlik" && !fromPurse(w, CIFTLIK, "eğlence")) return "Para yetmiyor.";
    p.done.boncukson = gunu(w);
    if (id === "ciftlik") p.done.boncukevi = 1;
    bump(p, "maneviyat", id === "ciftlik" ? 7 : 2);
    bump(p, "moral", id === "ciftlik" ? 5 : -4);
    if (id === "ciftlik") bump(p, "itibar", 2);
    hold(w, "semt", 40);
    return id === "ciftlik" ? FAYTON.ciftlik : FAYTON.veda;
  }
  const y: Tur = id === "kucuk" || id === "pay" ? "kucuk" : "buyuk", v = at ? (id === "pay" ? TARIFE[y].tl / 2 : TARIFE[y].tl) : YENI[y], l = YOLDA[y], once = gordu(w, y);
  if (!fromPurse(w, v, "eğlence")) return "Para yetmiyor.";
  p.done.fayton = gunu(w);
  bump(p, "moral", y === "buyuk" ? 7 : 4.5);
  unwind(p, gunu(w));
  duy(w, "vapurda");
  if (id === "pay") bump(p, "sosyallik", 1.5);
  if (id === "yuru") {
    p.energy = clamp(p.energy - 8, 4);
    p.done.boncuk = boncuk(w) + 1;
    bump(p, "maneviyat", 2);
    train(w, "beden", 2);
  }
  hold(w, "semt", at ? TARIFE[y].dk : Math.round(TARIFE[y].dk * 0.6));
  const son = !at ? pick2(w, FAYTON.yeni) : id === "pay" ? pick2(w, FAYTON.pay) : id === "yuru" ? pick2(w, FAYTON.yuru) : "", kalan = l.map((_, i) => i).filter((i) => !once.includes(i));
  if (!kalan.length) return `${FAYTON.bitti}${son ? ` ${son}` : ""}`;
  const i = kalan[Math.floor(rnd2(w) * kalan.length)];
  p.done[`ft:${y}:${i}`] = 1;
  const hepsi = gordu(w, "kucuk").length + gordu(w, "buyuk").length === YOLDA.kucuk.length + YOLDA.buyuk.length;
  if (hepsi) bump(p, "moral", 9);
  return `${l[i][0]}. ${l[i][1]}${hepsi ? ` ${FAYTON.defter}` : son ? ` ${son}` : ""}`;
}
/** What is heard of it by whoever has been on the island. Every morning at ten. */
export function adaMinute(w: World, m: number): void {
  if (todOf(m) !== hm(10)) return;
  const p = w.player, d = dateOf(m), no = d.y * 10000 + d.mo * 100 + d.d, bir = (k: string, soz: string, kim = "gazete"): void => {
    if (p.done[k]) return;
    p.done[k] = 1;
    text(w, kim, soz);
  };
  if (no < 20191220 || no > 20200831) return;
  if (no <= 20200115) bir("adadur", FAYTON.duyuru);
  else if (no <= 20200331) bir("adason", FAYTON.son);
  else if (no <= 20200627) {
    if (!p.done.boncukson) p.done.boncukson = dayOf(m);
    if (boncuk(w) >= 3 || p.done.boncukevi) bir("adamektup", p.done.boncukevi ? FAYTON.mektup : FAYTON.gitti, "mulk");
  } else bir("adayeni", FAYTON.geldi);
}

// ---- a night away -----------------------------------------------------------------------------------------------------------------------------------------
type Yatak = "oda" | "kendi" | "bank";
/** What a room costs: the quarter's own price, dearer on the island while the sea is warm. */
export function odaTl(w: World, semt = burasi(w)): number {
  const i = ilceOf(kayitOf(semt)?.ilce ?? ""), mo = dateOf(minuteOf(w)).mo;
  return Math.round((85 * (i?.kira ?? 0.8) * (i?.ada && mo >= 6 && mo <= 9 ? 1.6 : 1)) / 5) * 5;
}
/** A bed of one's own in this quarter: a flat that is not let, or a special property one can sleep in. */
export function kendiYeri(w: World, semt = burasi(w)): string {
  const p = w.player, q = mulkOf(semt), x = q && p.ozel?.find((k) => k.id === q.id);
  if (q?.yatak && x?.usta) return q.kisa;
  const d = p.props.find((k) => k.id.startsWith(`ev.${semt}.`) && !k.let);
  return d ? (buildingById(semtOf(semt)?.plan.homes[Number(d.id.split(".")[2])] ?? "")?.name ?? "kendi dairen") : "";
}
export function yatiGrup(w: World): Group[] {
  const p = w.player, m = minuteOf(w), tod = todOf(m), semt = burasi(w);
  if (semt === evSemti(w) || (tod >= hm(5) && tod < hm(19))) return [];
  const v = odaTl(w), kendi = kendiYeri(w), uyku = wired(p) ? "gözüne uyku girmiyor" : "", vapur = kapilarOf(semt).every((k) => k.tur === "iskele") && nextFerry(tod) < 0;
  return [{
    title: YATI.baslik, note: vapur ? YATI.vapur : YATI.not, actions: [
      ...(kendi ? [{ id: "yati:kendi", label: `Kendi yerinde uyu · ${kendi}`, ...kapi(uyku) }] : []),
      { id: "yati:oda", label: `Bir oda tut · ${tl(v)}`, ...kapi(uyku || parasi(w, v)) }, { id: "yati:bank", label: "Bankta sabahla · bedava", ...kapi(uyku) },
    ],
  }];
}
export function yatiAct(w: World, id: string): string {
  const p = w.player, m = minuteOf(w), a = yatiGrup(w)[0]?.actions.find((x) => x.id === `yati:${id}`), k = id as Yatak;
  if (!a) return "";
  if (a.off) return `Olmaz: ${a.off}.`;
  if (k === "oda" && !fromPurse(w, odaTl(w), "gezi")) return "Para yetmiyor.";
  const uyan = (todOf(m) >= hm(19) ? dayOf(m) + 1 : dayOf(m)) * DAY + (k === "bank" ? hm(6) : p.routine.wake);
  p.done.yati = ["oda", "kendi", "bank"].indexOf(k) + 1;
  p.done.yatisay = (p.done.yatisay ?? 0) + 1;
  hold(w, "yati", Math.max(60, uyan - m));
  return pick2(w, YATI[k]);
}
/** A minute of that night: a room is as good as a bed at home, a bench is a bench. */
export function yatiDakika(w: World, m: number): void {
  const p = w.player, bank = p.done.yati === 3, kis = [12, 1, 2].includes(dateOf(m).mo);
  p.energy = Math.max(p.energy, Math.min(bank ? 62 : 100, p.energy + (bank ? 0.14 : 0.24)));
  p.hunger = Math.min(100, p.hunger + 0.02);
  if (bank) {
    if (kis) p.cold = Math.min(90, (p.cold ?? 0) + 0.3);
    bump(p, "moral", -0.012);
  } else {
    p.cold = 0;
    bump(p, "moral", 0.003);
  }
}
export function yatiSabah(w: World): string {
  if (w.player.done.yati === 4) return kampSabah(w);
  const p = w.player, k: Yatak = (["oda", "kendi", "bank"] as const)[(p.done.yati ?? 1) - 1], kayip = k === "bank" && hash(w.seed, dayOf(minuteOf(w)), 811) < 0.25 ? Math.min(Math.floor(p.money), 10 + Math.floor(rnd2(w) * 40)) : 0;
  if (k !== "bank") p.done.slept = 1;
  if (kayip) p.money = r2(p.money - kayip);
  return `${pick2(w, YATI.sabah[k])}${kayip ? ` Cebinden ${tl(kayip)} eksilmiş.` : ""}`;
}
