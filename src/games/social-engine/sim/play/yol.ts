// A journey: where to, with whom, by what, for how much; a booklet and a stamp for whatever lies behind a border; a door with an hour, somebody who has the
// key meanwhile, three to five moments that are lived there, a card that arrives after one has, and a home that has been looked after or has not. One is
// off the map for as long as it lasts, as on a visit to one's people (sim/family/family.ts, whose rules for a wage, a court and a promised glass of tea hold
// here as well). The words are in world/play/yol.ts, the pictures in ui/play/yol.ts. It comes after the first screen (core/late.ts).
import type { Career, Npc, World, Yol } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, rnd2 } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { levelIn, monthNo } from "../../core/prices.ts";
import { isWinter } from "../../core/season.ts";
import { dative } from "../../core/suffix.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { Sahne } from "../../world/play/oyun.ts";
import { ACENTE, ANAHTAR, DONUS, KART_SAHNE, PASAPORT, SAATI, VIZE, YERLER, YOLDA, type Yer } from "../../world/play/yol.ts";
import { hemen, vizeOlmadi } from "../people/cakisma.ts";
import { duy } from "../body/duygu.ts";
import { fromPurse } from "../money/estate.ts";
import { clash, goneUntil } from "../family/family.ts";
import type { Group, View as Sheet } from "../money/finance.ts";
import { rumour } from "../people/gossip.ts";
import { hasNumber, text } from "../phone.ts";
import { train } from "../rpg.ts";
import { visible } from "../people/npc.ts";
import { bump, inch } from "../stats.ts";
import { clamp, leave, up, who } from "../people/told.ts";
import { hold } from "../body/vice.ts";

type At = NonNullable<Career["at"]>;
type Ask = (id: string, what: string, own?: boolean) => void;
type Ne = "otobus" | "araba" | "ucak";
export const emptyYol = (): Yol => ({ at: null, soz: null, pas: 0, vize: 0, bas: null, gitti: {}, posta: [], f: {} });
export const yolOf = (w: World): Yol => (w.player.yol ??= emptyYol());
export const yerOf = (id: string): Yer | undefined => YERLER.find((y) => y.id === id);
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, minuteOf(w), k) * l.length)];
const ymd = (m: number): string => {
  const q = dateOf(m);
  return `${q.y}-${String(q.mo).padStart(2, "0")}-${String(q.d).padStart(2, "0")}`;
};

// ---- what stands on the bill -----------------------------------------------------------------------------------------------------------------------------------------
/** What one pays for leaving the country, in the lira of its day: fifteen from 2007, fifty from the summer of 2019, and so on up. */
const HARC: [string, number][] = [["2007-04-01", 15], ["2019-08-01", 50], ["2022-03-18", 150], ["2024-08-12", 500], ["2025-01-01", 710], ["2025-09-09", 1000], ["2026-01-01", 1250], ["2027-01-01", 1598]];
export const cikisHarci = (m: number): number => r2(HARC.filter(([d]) => d <= ymd(m)).at(-1)![1] / levelIn(monthNo(m)));
/** The fee for a stamp, in euros: sixty, eighty from February 2020, ninety from June 2024. */
export const vizeAvro = (m: number): number => (ymd(m) >= "2024-06-11" ? 90 : ymd(m) >= "2020-02-02" ? 80 : 60);
const vizeTl = (w: World): number => Math.round(vizeAvro(minuteOf(w)) * w.eco.eur + 90);
const araba = (w: World): boolean => w.player.cars.some((c) => (c.k === "araba" || c.k === "panelvan") && c.how === "own" && !c.towed && c.cond > 30) && w.player.licence.st >= 2;
const cocuklar = (w: World): string[] => w.player.love.kids.map((k, i) => ({ k, i })).filter(({ k }) => minuteOf(w) - k.born < 17 * 365 * DAY).map(({ i }) => `cocuk:${i}`);
/** Whoever goes along pays for themselves, unless they are one's own. */
const bizden = (w: World, id: string): boolean => id.startsWith("cocuk:") || (w.player.love.who === id && w.player.love.stage >= 2);
export function hesap(w: World, y: Yer, ne: Ne, kim: string[]): number {
  const n = 1 + kim.filter((k) => bizden(w, k)).length * 0.8,
    way = ne === "araba" ? y.yakit : (ne === "ucak" ? y.ucak : y.otobus) * n;
  return Math.round(way + y.gun * y.gece * n + (y.tur === "yurtdisi" ? cikisHarci(minuteOf(w)) * n : 0));
}
/** Why one cannot go there at all, or "". */
export function yerWhy(w: World, y: Yer, m: number): string {
  const p = w.player,
    v = p.yol;
  if (y.ay && !y.ay.includes(dateOf(m).mo)) return `${["", "ocak", "şubat", "mart", "nisan", "mayıs", "haziran", "temmuz", "ağustos", "eylül", "ekim", "kasım", "aralık"][y.ay[0]]} gelince`;
  if (y.tur === "yurtdisi" && p.service.st === "kacak") return "önce askerlik şubesi";
  if (y.tur === "yurtdisi" && yasakli(w)) return "çıkış yasağın var";
  if ((y.belge === "pasaport" || y.belge === "vize") && (v?.pas ?? 0) < m + (y.gece + 2) * DAY) return "pasaport ister";
  if (y.belge === "vize" && (v?.vize ?? 0) < m + (y.gece + 1) * DAY) return "vize ister";
  return "";
}
/** A court that has not finished with one does not let one out of the country. */
export const yasakli = (w: World): boolean => !!w.player.law.trial;
/** The next time the door opens for it: two days begin on a Saturday, the others two mornings from now. */
export function kalkis(w: World, y: Yer): number {
  const day = dayOf(minuteOf(w));
  if (y.gece > 2) return (day + 2) * DAY + hm(8);
  let d = day + 1;
  while (dowOf(d * DAY) !== 5) d++;
  return d * DAY + hm(8);
}
/** A weekend is counted in days, anything longer in the nights that are paid for. */
const kacGun = (y: Yer): string => (y.gece <= 2 ? "2 gün" : `${y.gece} gece`);
export const donus = (y: Yer, m: number): number => (y.gece <= 2 ? (dayOf(m) + y.gece - 1) * DAY + hm(21) : (dayOf(m) + y.gece) * DAY + hm(20));

// ---- the counter ---------------------------------------------------------------------------------------------------------------------------------------------------------
const acik = (m: number): boolean => dowOf(m) < 6 && todOf(m) >= hm(9, 30) && todOf(m) < hm(19);
/** Who could be asked, the dearest first. */
const adaylar = (w: World): Npc[] => w.npcs.filter((n) => n.age >= 18 && n.hidden !== "away" && (n.hurt ?? 0) < minuteOf(w) && ((n.rel.player ?? 0) >= 40 || (w.player.love.who === n.id && w.player.love.stage >= 1))).sort((a, b) => (b.id === w.player.love.who ? 1000 : (b.rel.player ?? 0)) - (a.id === w.player.love.who ? 1000 : (a.rel.player ?? 0))).slice(0, 4);
export function gelirMi(w: World, n: Npc, y: Yer): number {
  const p = w.player,
    love = p.love.who === n.id ? 0.12 + p.love.stage * 0.13 : 0,
    work = n.job && n.job.kind !== "commute" ? 0.1 : n.job ? 0.06 : 0;
  if (love && p.love.stage >= 4) return 0.95;
  return clamp(0.18 + (n.rel.player ?? 0) / 160 + love - work * (y.gece > 2 ? 2.2 : 1) - (y.gece > 2 ? 0.08 : 0) - (y.tur === "yurtdisi" ? 0.08 : 0), 0.05, 0.93);
}
const sec = (w: World): { y: Yer; ne: Ne; kim: string } | null => {
  const v = w.player.yol,
    y = YERLER[(v?.f.sec ?? 0) - 1];
  if (!v || !y) return null;
  const ways = neyle(w, y);
  return { y, ne: ways[(v.f.ne ?? 0) % ways.length], kim: adaylar(w)[(v.f.kim ?? 0) - 1]?.id ?? "" };
};
const neyle = (w: World, y: Yer): Ne[] => [...(y.otobus ? ["otobus" as Ne] : []), ...(y.ucak ? ["ucak" as Ne] : []), ...(y.yakit && araba(w) ? ["araba" as Ne] : [])];
const NEAD: Record<Ne, string> = { otobus: "Otobüs", ucak: "Uçak", araba: "Kendi araban" };
const TURAD: [Yer["tur"], string, string][] = [["kacamak", "Hafta sonu", "Cumartesi sekizde, dönüş pazar akşamı."], ["tatil", "Uzunca", "İzin ister; işin varsa yıllık izninden gider."], ["yurtdisi", "Yurt dışı", "Kimlik, pasaport ya da vize; yanında çıkış harcı."]];
export function acenteSheet(w: World): Sheet {
  const p = w.player,
    m = minuteOf(w),
    v = p.yol,
    all = p.money + p.fin.bank,
    s = sec(w),
    lines: [string, string][] = [["Pasaport", (v?.pas ?? 0) > m ? PASAPORT.var.replace("{t}", dateText(v!.pas, false)) : v?.bas?.k === "pasaport" ? "yolda" : "yok"], ...((v?.pas ?? 0) > m || v?.vize ? [["Vize", (v?.vize ?? 0) > m ? PASAPORT.var.replace("{t}", dateText(v!.vize, false)) : v?.bas?.k === "vize" ? "dosyan inceleniyor" : "yok"] as [string, string]] : [])];
  if (!acik(m)) return { title: ACENTE.ad, sub: ACENTE.alt, closed: ACENTE.kapali, lines, groups: [] };
  if (v?.soz) {
    const y = yerOf(v.soz.yer)!;
    return { title: ACENTE.ad, sub: ACENTE.alt, lines, groups: [{ title: `Biletin: ${y.ad}`, note: `${dateText(v.soz.m, false)}, 08.00, servis bu kapıdan. ${NEAD[v.soz.ne]}${v.soz.kim.length ? `, ${v.soz.kim.map((k) => adi(w, k)).join(" ve ")} ile` : ", tek başına"}.`, actions: [{ id: "iptal", label: `Vazgeç · ${tl(Math.floor(v.soz.tl * 0.7))} geri alırsın` }] }] };
  }
  const groups: Group[] = [];
  if (s) {
    const when = kalkis(w, s.y),
      cost = hesap(w, s.y, s.ne, yanina(w, s.kim)),
      n = who(w, s.kim),
      why = yerWhy(w, s.y, when) || clash(w, donus(s.y, when), when) || (all < cost ? "yetmiyor" : "");
    groups.push({
      title: s.y.ad, note: `${s.y.not} ${dateText(when, false)} · ${kacGun(s.y)} · dönüş ${dateText(donus(s.y, when), false)}.`,
      lines: [["Neyle", NEAD[s.ne]], ["Kiminle", [n ? `${n.title} · 🎲 %${Math.round(gelirMi(w, n, s.y) * 100)}` : "", ...cocuklar(w).map((k) => adi(w, k))].filter(Boolean).join(", ") || "tek başına"], ["Hepsi", tl(cost)]],
      actions: [
        ...(neyle(w, s.y).length > 1 ? [{ id: "ne", label: "Neyle: değiştir" }] : []), ...(adaylar(w).length ? [{ id: "kim", label: "Kiminle: değiştir" }] : []),
        { id: "kes", label: `Bileti kes · ${tl(cost)}`, ...(why ? { off: why } : {}) },
      ],
    });
  }
  for (const [tur, ad, not] of TURAD) groups.push({
    title: ad, note: not, actions: YERLER.map((y, i) => ({ y, i })).filter((q) => q.y.tur === tur).map(({ y, i }) => {
      const why = yerWhy(w, y, kalkis(w, y));
      return { id: `sec:${i + 1}`, label: `${y.ad} · ${kacGun(y)} · ${tl(hesap(w, y, neyle(w, y)[0] ?? "ucak", []))}${v?.gitti[y.id] ? " ✓" : ""}`, ...(why ? { off: why } : {}) };
    }),
  });
  if ((v?.pas ?? 0) > m + 90 * DAY && (v?.vize ?? 0) < m + 20 * DAY) groups.push({ title: VIZE.ad, note: VIZE.not.replace("{avro}", String(vizeAvro(m))), actions: [{ id: "vize", label: `Dosyayı ver · ${tl(vizeTl(w))} · 🎲 %${Math.round(vizeSans(w) * 100)}`, ...(v?.bas ? { off: "bekleyen işin var" } : (v?.f.ret ?? 0) > m ? { off: "yeni ret; biraz bekle" } : all < vizeTl(w) ? { off: "yetmiyor" } : {}) }] });
  return { title: ACENTE.ad, sub: ACENTE.alt, lines, groups };
}
const adi = (w: World, k: string): string => (k.startsWith("cocuk:") ? (w.player.love.kids[Number(k.slice(6))]?.name ?? "çocuk") : (who(w, k)?.title ?? "biri"));
/** Everybody who is taken along without being asked, and whoever has been. */
const yanina = (w: World, kim: string): string[] => [...(kim ? [kim] : []), ...cocuklar(w)];
export function acentePress(w: World, id: string): string {
  const p = w.player,
    v = yolOf(w),
    m = minuteOf(w),
    [k, a] = id.split(":");
  if (k === "sec") {
    v.f.sec = Number(a);
    v.f.ne = 0;
    return "";
  }
  if (k === "ne") {
    v.f.ne = (v.f.ne ?? 0) + 1;
    return "";
  }
  if (k === "kim") {
    v.f.kim = ((v.f.kim ?? 0) + 1) % (adaylar(w).length + 1);
    return "";
  }
  if (k === "iptal") {
    if (!v.soz) return "";
    const back = Math.floor(v.soz.tl * 0.7);
    v.soz = null;
    p.fin.bank = r2(p.fin.bank + back);
    return ACENTE.iptal.replace("{tl}", tl(back));
  }
  if (k === "vize") {
    if (v.bas || !fromPurse(w, vizeTl(w), "eğlence")) return "Olmadı.";
    v.bas = { k: "vize", m: m + 15 * DAY, ok: rnd2(w) < vizeSans(w) ? 1 : 0 };
    return VIZE.verdi;
  }
  const s = sec(w);
  if (k !== "kes" || !s || v.soz || !acik(m)) return "";
  const when = kalkis(w, s.y),
    n = who(w, s.kim),
    comes = !!n && rnd2(w) < gelirMi(w, n, s.y),
    kim = yanina(w, comes ? s.kim : ""),
    cost = hesap(w, s.y, s.ne, kim);
  if (yerWhy(w, s.y, when) || clash(w, donus(s.y, when), when) || !fromPurse(w, cost, "eğlence")) return "Olmadı.";
  v.soz = { yer: s.y.id, kim, ne: s.ne, m: when, tl: cost };
  v.f.sec = 0;
  const said = n ? one(w, comes ? ACENTE.gelir : ACENTE.gelmez, 9971).replaceAll("{n}", n.title) : "";
  if (n && !comes) n.rel.player = clamp((n.rel.player ?? 0) + 1, -100, 100); // asked, at least
  duy(w, "yolvar", s.y.ad);
  return [ACENTE.kesti, said].filter(Boolean).join(" ");
}

// ---- a booklet, and a stamp in it -------------------------------------------------------------------------------------------------------------------------------------------
/** Until the second of April 2018 it was the police who gave them out; since then it is the registry. */
export const NUFUSTA = "2018-04-02";
export const pasaportYeri = (m: number): "karakol" | "muhtar" => (ymd(m) >= NUFUSTA ? "muhtar" : "karakol");
export function pasaportGrup(w: World): Group {
  const p = w.player,
    v = p.yol,
    m = minuteOf(w),
    all = p.money + p.fin.bank,
    why = v?.bas ? { off: "bekleyen işin var" } : (v?.pas ?? 0) > m + 60 * DAY ? { off: PASAPORT.var.replace("{t}", dateText(v!.pas, false)) } : dowOf(m) > 4 || todOf(m) < hm(9) || todOf(m) >= hm(17) ? { off: "hafta içi 9-17" } : {},
    poor = (q: number): { off?: string } => (why.off ? why : all < q ? { off: "yetmiyor" } : {});
  return { title: PASAPORT.ad, note: PASAPORT.alt[pasaportYeri(m) === "karakol" ? "eski" : "yeni"], actions: [{ id: "pas:10", label: `On yıllık · ${tl(PASAPORT.uzun)}`, ...poor(PASAPORT.uzun) }, { id: "pas:1", label: `Bir yıllık · ${tl(PASAPORT.kisa)}`, ...poor(PASAPORT.kisa) }] };
}
export function pasaportPress(w: World, id: string): string {
  const p = w.player,
    v = yolOf(w),
    long = id === "pas:10";
  if (p.service.st === "kacak") return PASAPORT.asker;
  if (yasakli(w)) return PASAPORT.yasak;
  if (v.bas || !fromPurse(w, long ? PASAPORT.uzun : PASAPORT.kisa, "eğlence")) return "Olmadı.";
  v.bas = { k: "pasaport", m: minuteOf(w) + 7 * DAY, ok: 1 };
  v.f.uzun = long ? 1 : 0;
  hemen(w, "sira", 300); // the ticket says seventy-three (sim/people/cakisma.ts)
  return PASAPORT.verdi;
}
/** Whoever has a post, some money at the bank, somebody or something to come back to, and has come back before. */
export function vizeSans(w: World): number {
  const p = w.player,
    v = p.yol;
  return clamp(0.34 + (p.career.job ? 0.2 : p.shop ? 0.16 : 0) + Math.min(0.2, (p.fin.bank / 4000) * 0.2) + (p.home.prop ? 0.08 : 0) + (p.love.stage >= 4 ? 0.06 : 0) + Math.min(0.18, (v?.f.schengen ?? 0) * 0.12) - Math.min(0.4, p.law.sabika * 0.16) - (p.fin.icra ? 0.12 : 0), 0.05, 0.96);
}
function kagitlar(w: World, m: number): void {
  const v = w.player.yol!,
    b = v.bas;
  if (!b || m < b.m || todOf(m) < hm(10)) return;
  v.bas = null;
  if (b.k === "pasaport") {
    v.pas = m + (v.f.uzun ? 10 : 1) * 365 * DAY;
    w.player.done.pasaport = 1;
    text(w, "acente", PASAPORT.geldi, { kind: "bilgi" });
    return;
  }
  if (b.ok) {
    // whoever has kept to it before is given longer
    v.vize = m + ((v.f.schengen ?? 0) >= 2 ? 365 : (v.f.schengen ?? 0) >= 1 ? 180 : 60) * DAY;
    text(w, "acente", VIZE.tamam.replace("{t}", dateText(v.vize, false)), { kind: "bilgi" });
    duy(w, "yolvar", "vize");
  } else {
    v.f.ret = m + 45 * DAY;
    text(w, "acente", VIZE.ret, { kind: "bilgi" });
    bump(w.player, "moral", -4);
    vizeOlmadi(w);
  }
}

// ---- eight in the morning, in front of the door ------------------------------------------------------------------------------------------------------------------------------------
export const KALKIS_YER = { x: 119.2, y: 10.3 };
export const YOL_LABEL = "Yola çık";
type Kapi = { m: number; x: number; y: number; name: string; label: string };
export const yolCall = (w: World): Kapi | null => {
  const s = w.player.yol?.soz;
  return s ? { m: s.m, ...KALKIS_YER, name: `${yerOf(s.yer)?.ad ?? "Yol"} servisi`, label: YOL_LABEL } : null;
};
export function yolNow(w: World): Kapi | null {
  const q = yolCall(w),
    m = minuteOf(w);
  return q && m >= q.m - 45 && m <= q.m + 15 ? q : null;
}
/** What is left behind that somebody ought to look after. */
const bakilacak = (w: World): string => {
  const p = w.player;
  return p.mah?.kedi ? "Kedi kapıdan bakıyor. " : p.mah?.kopek ? "Köpek tasmasını getirdi; anlamadı. " : (p.hobi?.saksi ?? []).some(Boolean) ? "Balkondaki saksılar susuz. " : "";
};
export function yolDo(w: World, ask: Ask): string {
  if (!yolNow(w)) return "";
  ask("yol:anahtar", "yol", true);
  return "";
}
/** The two one would leave a key with. */
const anahtarci = (w: World): Npc[] => {
  const s = w.player.yol?.soz ?? w.player.yol?.at;
  return w.npcs.filter((n) => n.age >= 18 && n.hidden !== "away" && !s?.kim.includes(n.id) && (n.rel.player ?? 0) >= 12).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0)).slice(0, 2);
};
/** How many moments of it are lived: two of two days, one for most of the days of a week. */
const kacAn = (y: Yer): number => (y.gece <= 2 ? 3 : y.gece <= 4 ? 4 : 5);
function yolaCik(w: World, key: string): string {
  const p = w.player,
    v = yolOf(w),
    s = v.soz!,
    y = yerOf(s.yer)!,
    m = minuteOf(w),
    until = donus(y, s.m),
    said = goneUntil(w, until);
  v.soz = null;
  v.at = { yer: s.yer, kim: s.kim, ne: s.ne, m, until, adim: 0, had: [], next: ilkAn(y, m), hal: 0, kart: [], anahtar: key };
  if (s.ne === "araba") {
    const c = p.cars.find((q) => (q.k === "araba" || q.k === "panelvan") && q.how === "own" && !q.towed);
    if (c) c.cond = Math.max(8, c.cond - 2 - y.yakit / 90);
  }
  for (const k of s.kim) {
    const n = who(w, k);
    if (!n) continue;
    Object.assign(n, { hidden: "away", path: [], pi: 0, goal: null, act: { type: "away", until } });
    w.chats = w.chats.filter((c) => c.a !== n.id && c.b !== n.id);
  }
  p.errand = null;
  p.done.yol = (p.done.yol ?? 0) + 1;
  hold(w, "uzak", until - m);
  return `${y.ye} yola çıktın.${said}`;
}
const ilkAn = (y: Yer, m: number): number => (y.gece <= 2 ? m + hm(5) : m + hm(9));

// ---- while one is there ----------------------------------------------------------------------------------------------------------------------------------------------------------------
const uygun = (w: World, s: Sahne, m: number): boolean => {
  const a = w.player.yol!.at!,
    y = yerOf(a.yer)!,
    biri = a.kim.some((k) => !k.startsWith("cocuk:"));
  return !s.need || (s.need === "biri" ? biri : s.need === "tek" ? !a.kim.length : s.need === "cocuk" ? a.kim.some((k) => k.startsWith("cocuk:")) : s.need === "sinir" ? y.tur === "yurtdisi" : s.need === "kis" ? isWinter(m) : s.need === "yaz" ? !isWinter(m) : s.need === a.ne);
};
/** When the words of a moment are true: at their own hour if they name one, else the next time it is day. */
const saatinde = (id: string, m: number): number => {
  const t = todOf(m),
    at = SAATI[id];
  return at === undefined ? (t < hm(9) ? m + hm(9) - t : t >= hm(22) ? m + DAY + hm(9) - t : m) : m + ((at - t + DAY) % DAY);
};
/** Fed, rested and somewhere else; and now and then something comes up. */
export function yolMinute(w: World, m: number, ask: Ask): void {
  const p = w.player,
    v = p.yol;
  if (!v) return;
  if (m % 5 === 0) {
    kagitlar(w, m);
    postaci(w, m);
  }
  const s = v.soz;
  if (s && m > s.m + 20) {
    // eight o'clock has been and gone
    v.soz = null;
    const back = r2(s.tl * 0.5);
    p.fin.bank = r2(p.fin.bank + back);
    text(w, "acente", ACENTE.kacti.replace("{tl}", tl(back)), { kind: "bilgi" });
    for (const k of s.kim) {
      const n = who(w, k);
      if (n) n.rel.player = clamp((n.rel.player ?? 0) - 8, -100, 100);
    }
    duy(w, "unuttun");
    return;
  }
  const a = v.at;
  if (!a || p.held !== "uzak") return;
  p.hunger += (12 - p.hunger) * 0.02;
  p.energy = Math.min(100, p.energy + 0.1);
  p.cold = 0;
  if (m % 60 === 0) bump(p, "moral", 0.35);
  const y = yerOf(a.yer)!,
    n = kacAn(y);
  if (p.career.at || a.adim >= n) return;
  if (a.sira) {
    if (m < a.sira[1]) return;
    const id = a.sira[0];
    delete a.sira;
    a.adim++;
    // spread over the days there are
    const left = Math.max(1, n - a.adim),
      span = (a.until - hm(6) - m) / left;
    a.next = m + Math.max(150, Math.round(span * (0.75 + rnd2(w) * 0.3)));
    return ask(id, "yol", true);
  }
  if (m < a.next) return;
  const gelir = (q: Sahne): boolean => !a.had.includes(q.id) && uygun(w, q, m) && saatinde(q.id, m) < a.until - 90,
    own = y.sahne.filter(gelir),
    rest = YOLDA.filter((q) => gelir(q) && (v.f[`y:${q.id}`] ?? -999) < dayOf(m) - 60),
    // on the way there it is the way; after that the place itself comes first, and a card before one goes home
    way = rest.filter((q) => ["otobus", "ucak", "araba", "sinir"].includes(q.need ?? "")),
    soul = rest.filter((q) => ["biri", "tek", "cocuk"].includes(q.need ?? "")),
    last = a.adim === n - 1;
  let id = "";
  if (last && !v.f.kartsiz) id = "yol:kart";
  else {
    const l = a.adim === 0 && way.length && y.gece > 2 ? way : a.adim % 2 === 1 || !soul.length ? (own.length ? own : rest) : soul.length && hash(w.seed, dayOf(m), 9973) < 0.55 ? soul : own.length ? own : rest,
      q = l[Math.floor(rnd2(w) * l.length)];
    if (!q) return void (a.adim = n);
    a.had.push(q.id);
    if (rest.includes(q)) v.f[`y:${q.id}`] = dayOf(m);
    id = `yol:${q.id}`;
  }
  a.sira = [id, saatinde(id.slice(4), m)];
}
const sahneOf = (w: World, id: string): Sahne | undefined => {
  const y = yerOf(w.player.yol?.at?.yer ?? "");
  return y?.sahne.find((s) => s.id === id) ?? YOLDA.find((s) => s.id === id);
};
/** To whom a card could go: the two dearest who are not along, and whoever sits by the telephone at home. */
const kartlik = (w: World): { id: string; ad: string }[] => {
  const p = w.player,
    a = p.yol!.at!,
    anne = p.family?.kin.find((k) => k.alive && k.id === "anne") ?? p.family?.kin.find((k) => k.alive);
  return [...(anne ? [{ id: `kin:${anne.id}`, ad: anne.id === "anne" ? "Annene" : anne.id === "baba" ? "Babana" : "Kardeşine" }] : []),
    ...w.npcs.filter((n) => !a.kim.includes(n.id) && n.hidden !== "away" && (n.rel.player ?? 0) >= 10).sort((x, y) => (y.rel.player ?? 0) - (x.rel.player ?? 0)).slice(0, 2).map((n) => ({ id: n.id, ad: up(dative(n.title)) }))];
};
const dolu = (w: World, t: string): string => {
  const a = w.player.yol?.at ?? w.player.yol?.soz,
    o = a?.kim.find((k) => !k.startsWith("cocuk:")),
    c = a?.kim.find((k) => k.startsWith("cocuk:")),
    name = (o ? adi(w, o) : "Yanındaki").split(" ")[0],
    last = [...name].filter((q) => "aıoueiöüAIOUEİÖÜ".includes(q)).at(-1) ?? "e",
    u = "aıAI".includes(last) ? "ı" : "ouOU".includes(last) ? "u" : "öüÖÜ".includes(last) ? "ü" : "i",
    un = /[aıoueiöü]$/i.test(name) ? `n${u}n` : `${u}n`;
  return t.replaceAll("{o}'nun", `${name}'${un}`).replaceAll("{o}'da", `${name}'${"aıouAIOU".includes(last) ? "da" : "de"}`).replaceAll("{o}", name).replaceAll("{c}", c ? adi(w, c) : "Çocuk");
};
export function yolTale(w: World, q: At): Tale | undefined {
  const [, id] = q.id.split(":");
  if (id === "anahtar") return { id, text: ANAHTAR.t.replace("{ne}", bakilacak(w)), ways: [...anahtarci(w).map((n) => [up(dative(n.title)), null, "", ""]), [ANAHTAR.kimse[0], null, "", ""]] } as unknown as Tale;
  if (id === "kart") return { id, text: KART_SAHNE.t, ways: [...kartlik(w).map((k) => [`${k.ad} · ${tl(2)}`, null, "", "p-2"]), [KART_SAHNE.hicbiri[0], null, "", ""]] } as unknown as Tale;
  const s = sahneOf(w, id);
  return s ? ({ id: s.id, text: dolu(w, s.t), ways: s.ways.map((x) => [dolu(w, x[0]), ...x.slice(1)]) } as unknown as Tale) : undefined;
}
export const yolBaslik = (w: World, q: At): string => (q.id === "yol:anahtar" ? ACENTE.ad : (yerOf(w.player.yol?.at?.yer ?? "")?.ad ?? "Yolda"));
export function yolAct(w: World, q: At, way: number, ok: boolean): string {
  const [, id] = q.id.split(":"),
    p = w.player,
    v = yolOf(w);
  if (id === "anahtar") {
    const n = anahtarci(w)[way],
      said = n ? ANAHTAR.birak.replace("{n}", n.title) : ANAHTAR.kimse[1];
    return `${said} ${yolaCik(w, n?.id ?? "")}`;
  }
  const a = v.at!;
  if (id === "kart") {
    const k = kartlik(w)[way];
    if (!k) return KART_SAHNE.hicbiri[1];
    leave(w, "p-2 m3 y1", undefined, () => undefined);
    a.kart.push(k.id);
    v.posta.push({ kim: k.id, yer: a.yer, m: a.until + (3 + Math.floor(hash(w.seed, a.m, 9975) * 7)) * DAY, i: 0 });
    p.done.kartpostal = (p.done.kartpostal ?? 0) + 1;
    return KART_SAHNE.yolla.replace("{ye}", `${yerOf(a.yer)!.de.replace(/d[ae]$|t[ae]$/, (t) => `${t}n`)} bir kart`);
  }
  const x = sahneOf(w, id)!.ways[way],
    good = ok || !x[4],
    n = who(w, a.kim.find((k) => !k.startsWith("cocuk:")) ?? ""),
    love = !!n && p.love.who === n.id && p.love.stage >= 1,
    got = leave(w, good ? x[3] : (x[5] ?? ""), n, (word) => {
      if (word === "deniz") p.done.deniz = (p.done.deniz ?? 0) + 1;
      else if (word === "aile") {
        for (const k of p.family?.kin ?? []) if (k.alive && k.id === "anne") k.rel = clamp(k.rel + 8, -100, 100);
      } else if (word === "cocuk") {
        for (const k of a.kim) {
          const c = k.startsWith("cocuk:") ? p.love.kids[Number(k.slice(6))] : undefined;
          if (c) Object.assign(c, { nese: clamp(c.nese + 12, 0, 100), rel: clamp(c.rel + 6, 0, 100) });
        }
      } else if (word === "anahtar") p.done.anahtar = 1;
      else if (word.startsWith("duy:")) duy(w, word.slice(4));
      else if (word.startsWith("hobi:") && p.hobi) p.hobi.f.esin = minuteOf(w);
    }, (letter, by) => {
      if (letter === "z") train(w, "zihin", by * 6);
      else if (letter === "u" && n) {
        // what comes of a week for two
        n.rel.player = clamp((n.rel.player ?? 0) + by * 0.8, -100, 100);
        if (love) p.love.huzur = clamp(p.love.huzur + by, 0, 100);
      }
    });
  a.hal += /(^| )m(\d+)/.test(good ? x[3] : (x[5] ?? "")) ? Number((good ? x[3] : (x[5] ?? "")).match(/(^| )m(\d+)/)![2]) : 0;
  return `${dolu(w, good ? x[2] : x[4]!)}${got ? ` ${got}` : ""}`;
}

// ---- home again ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Off the shuttle again (sim/player.ts): what one brings, and what one finds. */
export function yolOver(w: World): string {
  const p = w.player,
    v = yolOf(w),
    a = v.at,
    m = minuteOf(w);
  if (!a) return "Döndün.";
  const y = yerOf(a.yer)!,
    n = who(w, a.anahtar),
    pots = (p.hobi?.saksi ?? []).some(Boolean),
    days = Math.max(1, Math.round((a.until - a.m) / DAY));
  v.at = null;
  v.gitti[y.id] = m;
  p.closet.kir = 0;
  if (y.belge === "vize") {
    v.f.schengen = (v.f.schengen ?? 0) + 1;
    ((p.ucus ??= {}).kal ??= []).push([dayOf(a.m), dayOf(m)]); // the days of it count towards the ninety (sim/street/sinir.ts)
  }
  bump(p, "moral", 4 + Math.min(8, a.hal / 6));
  bump(p, "saglik", 0.5 + days * 0.3);
  inch(p, "taninirlik", 0.6, 60);
  duy(w, y.gece > 2 ? "tatil" : "kacamak", y.ad);
  if (p.un) p.un.olay.yol = m;
  // whoever went along has something to tell as well; whoever is at home hears where one has been
  for (const k of a.kim) {
    const q = who(w, k);
    if (q) {
      q.rel.player = clamp((q.rel.player ?? 0) + 5 + (y.gece > 2 ? 3 : 0), -100, 100);
      p.done.beraber = (p.done.beraber ?? 0) + 1;
    }
  }
  rumour(w, "yol", "sen", `${p.name.split(" ")[0]} ${y.de}ym${ince(y.de) ? "i" : "ı"}ş. Rengi gelmiş.`, 1.5, w.npcs.filter((q) => visible(q)).slice(0, 5).map((q) => q.id));
  if (p.gezi) p.gezi.f.getir = m;
  let home = "";
  if (n) {
    n.rel.player = clamp((n.rel.player ?? 0) + 2, -100, 100);
    if (pots) for (const s of p.hobi!.saksi) if (s) Object.assign(s, { su: dayOf(m), kuru: 0 });
    if (p.mah?.kedi) Object.assign(p.mah.kedi, { ac: 20, kum: 12, iyi: clamp(p.mah.kedi.iyi + 2, 0, 100) });
    p.inv.erzak = Math.min(14, (p.inv.erzak ?? 0) + 1);
    home = ANAHTAR.iyi.replaceAll("{n}", n.title).replace("{ne}", p.mah?.kedi ? "kedi biraz kilo almış, " : pots ? "saksılar sulanmış, " : "");
  } else {
    let lost = "";
    if (pots) {
      for (const s of p.hobi!.saksi) if (s) s.kuru = Math.min(9, s.kuru + Math.max(1, days - 1));
      lost = "Saksılar boynunu bükmüş. ";
    }
    if (p.mah?.kedi) {
      Object.assign(p.mah.kedi, { ac: Math.min(100, 60 + days * 8), sev: clamp(p.mah.kedi.sev - days * 2.5, 0, 100), iyi: clamp(p.mah.kedi.iyi - days * 2, 0, 100) });
      lost += "Kedi kapıda bir şey dedi; uzun bir şey. ";
    }
    // a mat that lies a little too high is read by others as well
    if (y.gece > 2 && !p.mah?.kopek && rnd2(w) < 0.16) {
      const cash = Math.min(p.money, 40 + Math.floor(rnd2(w) * 90));
      p.money = r2(p.money - cash);
      if (cash) lost += `Çekmecedeki ${tl(cash)} yok. `;
    }
    if (p.love.stage < 4) home = ANAHTAR.kotu.replace("{ne}", lost);
  }
  return `${one(w, DONUS, 9977)} Çantanda ${y.getir}.${home ? ` ${home}` : ""}`;
}
/** Slower than whoever has written it. */
function postaci(w: World, m: number): void {
  const p = w.player,
    v = p.yol!,
    q = v.posta.find((x) => m >= x.m && todOf(m) >= hm(11));
  if (!q || p.held === "uzak") return;
  v.posta = v.posta.filter((x) => x !== q);
  const y = yerOf(q.yer)!,
    said = KART_SAHNE.geldi.replace("{yer}", y.ad).replace("{kart}", y.kart);
  if (q.kim.startsWith("kin:")) {
    const k = p.family?.kin.find((x) => `kin:${x.id}` === q.kim && x.alive);
    if (!k) return;
    k.rel = clamp(k.rel + 9, -100, 100);
    text(w, "memleket", said, { kind: "bilgi" });
    return;
  }
  const n = who(w, q.kim);
  if (!n) return;
  n.rel.player = clamp((n.rel.player ?? 0) + 6, -100, 100);
  if (hasNumber(w, n.id)) text(w, n.id, said, { kind: "bilgi" });
  else w.feed.push({ m, text: `${n.title} ${y.ad} kartını dükkânın camına asmış; arkası dönük, okunmasın diye. Herkes okumuş.` });
}
export function yolDates(w: World): { id: string; m: number; title: string; note: string }[] {
  const s = w.player.yol?.soz;
  return s ? [{ id: "yol", m: s.m, title: ACENTE.soz.replace("{yer}", yerOf(s.yer)?.ad ?? ""), note: `Yokuş Han'ın önü, dönüş ${dateText(donus(yerOf(s.yer)!, s.m), false)}` }] : [];
}
export function yolLines(w: World): [string, string][] {
  const v = w.player.yol;
  if (!v) return [];
  const l = Object.keys(v.gitti).map((k) => yerOf(k)?.ad ?? "").filter(Boolean);
  return [
    ...(l.length ? [["Buzdolabındaki mıknatıslar", `${l.join(", ")} · ${l.length}/${YERLER.length}`] as [string, string]] : []),
    ...(v.pas > minuteOf(w) ? [["Pasaport", PASAPORT.var.replace("{t}", dateText(v.pas, false))] as [string, string]] : []),
    ...(w.player.done.kartpostal ? [["Attığın kart", String(w.player.done.kartpostal)] as [string, string]] : []),
  ];
}
/** What follows "Kaş'ta" and "Ayder'de" does not sound the same. */
const ince = (t: string): boolean => "eiöü".includes([...t.toLocaleLowerCase("tr")].filter((c) => "aıoueiöü".includes(c)).at(-1) ?? "e");
/** "Kaş'tasın", for the dark while one is there. */
export function neredesin(w: World): string {
  const y = yerOf(w.player.yol?.at?.yer ?? "");
  return y ? `${y.de}s${ince(y.de) ? "i" : "ı"}n…` : "";
}
/** The faces of whoever is along, for the pictures. */
export const yolcular = (w: World): string[] => w.player.yol?.at?.kim ?? w.player.yol?.soz?.kim ?? [];
