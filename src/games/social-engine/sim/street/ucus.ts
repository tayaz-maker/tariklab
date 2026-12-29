// By air. One buys a seat at any stop of a city that has an airport, for today or, cheaper, for a day to come; rides out there; hands over a suitcase and
// remembers its colour; empties one's pockets before the gate can; stands before an officer who asks for one paper at a time, if it is another country one
// goes to; waits, and may sleep through it; looks down; and takes one's own suitcase off the belt. It is one journey (world.yolda) with a ticket that has
// rules of its own, as the metrobus has (metrobus.ts), so that whatever puts an end to a journey puts an end to this one as well.
import type { World } from "../../core/types.ts";
import { DAY, clockText, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, pick2, rnd2 } from "../../core/rng.ts";
import { q25, r2, tl } from "../../core/money.ts";
import { isKnown } from "../../world/district.ts";
import { SEMTLER, kapilarOf, kayitOf, semtiGetir } from "../../world/areas/index.ts";
import type { Kapi } from "../../world/areas/semt.ts";
import { ilOf, yolu } from "../../world/turkiye.ts";
import { ALANLAR, BAVULLAR, ERKEN, HATLAR, HAVALAR, SAATLER, type Alan, type AlanId, type Bavul, type Hava, type HavaId, alanOf } from "../../world/havalimani.ts";
import { BELGE, UCMESAJ, UCSOZ } from "../../world/street/ucus.ts";
import { hold } from "../body/vice.ts";
import type { Group, View } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { text } from "../phone.ts";
import { cikisHarci, pasaportYeri } from "../play/yol.ts";
import { bump } from "../stats.ts";
import { burasi, evSemti, ulkesi } from "../yer.ts";
import { ulkeOf } from "../../world/ulke.ts";
import { evizeAl, evizeGrup, gurbetMinute } from "./gurbet.ts";
import type { BusTicket } from "./otobus.ts";
import { daireMinute } from "./daire.ts";
import { lehceMinute } from "./lehce.ts";
import { sghMinute } from "../work/sgh.ts";
import { varsovaMinute } from "../money/varsova.ts";
import { asim, gectin, hakki, nereden, sinirMinute, sinirWhy, vizesiz, yasakGunu, yurdu } from "./sinir.ts";

const fill = (t: string, v: Record<string, string>): string => t.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "");
/** "bugün 14.20", "yarın 09.15", "3 Mayıs 11.40". */
const atText = (m: number, at: number): string => `${dayOf(at) === dayOf(m) ? "bugün" : dayOf(at) === dayOf(m) + 1 ? "yarın" : dateText(at, false)} ${clockText(at)}`;
const enerji = (v: number): number => Math.max(4, Math.min(100, v));

export type Bilet = { no: string; hava: HavaId; a: AlanId; b: AlanId; kalkis: number; dk: number; tl: number };
export type Belge = "pas" | "harc" | "vize";
export type Adim = "yol" | "salon" | "guvenlik" | "pasaport" | "kapi" | "ucus" | "giris" | "bant" | "sehir";
export type Uc = Bilet & {
  adim: Adim;
  /** Since when, and until when if nothing comes in between. */
  bas: number; bit: number;
  /** Minutes out to the one airport and in from the other; whether a border lies between them. */
  yol: number; sehir: number; dis?: true;
  /** How late it is said to be. */
  rotar?: number;
  /** What has been done so far, for whatever is done once. */
  yap: string[];
  renk: Bavul; bagaj?: true; yer?: "cam" | "koridor"; uyku?: number; sarsildi?: number;
  /** Before the officer: what is still asked for, first things first; how often one has held out the wrong thing; what came down in the end. */
  gise?: { sira: Belge[]; hata: number; soru?: true; damga?: "gecti" | "ret"; m?: number };
  /** Going back to where one set out from. */
  geri?: true;
  soz: string; sozM: number;
};
export type UcVerb = "bavul" | "cam" | "koridor" | "harcal" | "kemer" | "cep" | "su" | "pas" | "harc" | "vize" | "gul" | "gez" | "okul" | "is" | "simit" | "free" | "izle" | "uyu" | "bak" | "ikram" | "konus" | "kemerb" | Bavul;
export const UC_AD: Record<UcVerb, string> = {
  bavul: "Bavulu ver", cam: "Cam kenarı iste", koridor: "Koridor iste", harcal: "Harç pulu al", kemer: "Kemeri çıkar", cep: "Cebini boşalt", su: "Suyu bitir", pas: "Pasaportu uzat", harc: "Harç pulunu uzat", vize: "Vizeyi göster",
  gul: "Gülümse", gez: "“Gezmeye.”", okul: "“Okumaya.”", is: "“Çalışmaya.”", simit: "Bir şey ye", free: "Duty free’ye bak", izle: "Uçağını izle", uyu: "Uyu", bak: "Aşağı bak", ikram: "Bir çay iç", konus: "Yanındakiyle konuş", kemerb: "Kemerini bağla",
  kirmizi: "Kırmızıyı al", siyah: "Siyahı al", mavi: "Maviyi al",
};
const RENK: Record<Bavul, string> = { kirmizi: "Kırmızı", siyah: "Siyah", mavi: "Mavi" };
const SALON = 14, GUVENLIK = 9, GISE = 13, BANT = 11, ELDE = 3;

// ---- where from, where to ------------------------------------------------------------------------------------------------------------------------------
/** An airport is there once somebody can come out of it into a quarter that is on the list. */
const acik = (q: Alan): boolean => q.semt.some((s) => !!kayitOf(s));
const buradan = (yer: string): Alan[] => ALANLAR.filter((q) => acik(q) && q.il === ilOf(kayitOf(yer)?.ilce ?? "")?.id);
const alanaYol = (yer: string, q: Alan): number => yolu(kayitOf(yer)!.ilce, q.ilce).dk + q.ek;
/** Where one comes out: at home, if that is one of the places it leads to; else at its first one. */
export const inecegi = (w: World, q: Alan): string => (q.semt.includes(evSemti(w)) ? evSemti(w) : q.semt.find((s) => !!kayitOf(s))!);
const disari = (a: Alan, b: Alan): boolean => a.ulke !== b.ulke;

/** What leaves on a day, by the hour. The same for everybody who looks, however often. */
export function ucuslar(w: World, gun: number, a: AlanId, il: string): Bilet[] {
  const out: Bilet[] = [];
  for (const [n, h] of HATLAR.entries()) for (const [x, y] of [[h.a, h.b], [h.b, h.a]] as const) {
    if (x !== a || alanOf(y).il !== il || !acik(alanOf(y))) continue;
    const dis = disari(alanOf(x), alanOf(y)), key = hashStr(`${x}${y}`), l = Object.values(HAVALAR).filter((q) => (dis ? q.id !== "sikkale" || h.a === "ist" : !q.dis));
    SAATLER.forEach((s, i) => {
      if (dis && i % 3 !== key % 3) return;
      const hava = l[Math.floor(hash(key, i, 951) * l.length)], at = gun * DAY + s + Math.floor(hash(key, i, 952) * 9) * 5,
        dolu = 0.9 + hash(w.seed ^ key, gun * 9 + i, 953) * 0.35, hafta = [4, 6].includes(dowOf(gun * DAY)) ? 1.14 : 1;
      out.push({ no: `${hava.kod} ${210 + n * 20 + (x === h.a ? 0 : 10) + i}`, hava: hava.id, a: x, b: y, kalkis: at, dk: h.dk, tl: h.tl * hava.k * dolu * hafta });
    });
  }
  return out.sort((p, q) => p.kalkis - q.kalkis);
}
/** The seat's price today, by how many days it is ahead. */
export const fiyat = (w: World, b: Bilet): number => q25(b.tl * ERKEN.find(([g]) => dayOf(b.kalkis) - dayOf(minuteOf(w)) >= g)![1]);
/** The latest one can set out from here and still be let on. */
const yetisir = (w: World, b: Bilet): number => b.kalkis - alanaYol(burasi(w), alanOf(b.a)) - SALON - GUVENLIK - (disari(alanOf(b.a), alanOf(b.b)) ? GISE + 8 : 0) - 8;
/** Why somebody would not be sold a seat; "" if they would. */
function olmaz(w: World, b: Bilet, m = b.kalkis): string {
  const a = alanOf(b.a), v = alanOf(b.b);
  return disari(a, v) ? sinirWhy(w, a.ulke, v.ulke, m) : "";
}
/** For the diary: the seat that has been bought, when one has to set out at the latest and when it leaves; and the last day one may stay where one is a guest. */
export function ucusDates(w: World): { m: number; title: string; note: string }[] {
  const b = w.player.ucus?.bilet, g = w.player.ucus?.girdi, h = g && g.ulke !== yurdu(w) ? hakki(w, g.ulke) : null;
  return [...(h && h.son < 1e6 ? [{ m: h.son * DAY + hm(20), title: "Kalabileceğin son gün", note: `${h.ad} · sonrasını sınırda memur sayar` }] : []), ...(b ? [{ m: b.kalkis, title: `Uçuş · ${b.no}`, note: `${alanOf(b.a).ad} – ${alanOf(b.b).ad} · en geç ${atText(minuteOf(w), Math.floor(yetisir(w, b) / 5) * 5)} yola çık` }] : [])];
}
export const ucakVar = (w: World): boolean => ucakIlleri(w).length > 0;
export const ucakta = (k: Kapi): boolean => ["durak", "metro", "otogar"].includes(k.tur);
/** The cities one can fly to from here. */
export function ucakIlleri(w: World): string[] {
  const l = buradan(burasi(w)).flatMap((a) => HATLAR.flatMap((h) => (h.a === a.id ? [h.b] : h.b === a.id ? [h.a] : [])));
  return [...new Set(l.filter((id) => acik(alanOf(id))).map((id) => alanOf(id).il))];
}
/** Where one changes aeroplanes for a city that nothing flies to from here: Ankara and İzmir have no line abroad, nor Warsaw one to them. */
export function aktarmaIli(w: World, il: string): string | undefined {
  const hat = (a: string, b: string): boolean => HATLAR.some((h) => [h.a, h.b].every((x) => acik(alanOf(x))) && ((alanOf(h.a).il === a && alanOf(h.b).il === b) || (alanOf(h.a).il === b && alanOf(h.b).il === a)));
  return ucakIlleri(w).find((q) => q !== il && hat(q, il));
}
const ilAdi = (il: string): string => ilOf(SEMTLER.find((s) => ilOf(s.ilce)?.id === il)?.ilce ?? "")?.ad ?? il;
/** Recheck at departure. The player may have moved or lost the right to travel since buying a ticket. */
function biletEngeli(w: World, b: Bilet): string {
  const m = minuteOf(w), son = yetisir(w, b);
  if (!buradan(burasi(w)).some((q) => q.id === b.a)) return `${ilAdi(alanOf(b.a).il)} kalkışlı`;
  if (son - m > 5 * 60) return `${atText(m, son - 5 * 60)} sonra`;
  return m > son ? "yetişmez" : olmaz(w, b);
}

// ---- the page at the stop --------------------------------------------------------------------------------------------------------------------------------
export const ucakGrup = (w: World): Group[] => {
  const b = w.player.ucus?.bilet;
  return [{ title: "Havalimanı", note: b ? `Biletin var: ${b.no}, ${atText(minuteOf(w), b.kalkis)}, ${alanOf(b.a).ad}.` : undefined, actions: [{ id: "go:kapi:ucak", label: `Uçakla git · ${ucakIlleri(w).map(ilAdi).join(", ")}` }] }];
};
export function ucakView(w: World, why = "", hedef = ""): View {
  const p = w.player, m = minuteOf(w), b = p.ucus?.bilet, l = buradan(burasi(w)), para = p.money + p.fin.bank,
    satir = (q: Bilet): string => `${clockText(q.kalkis)} · ${HAVALAR[q.hava].ad} · ${alanOf(q.a).kod}–${alanOf(q.b).kod} · ${tl(fiyat(w, q))}`,
    groups: Group[] = [];
  if (b && (!hedef || alanOf(b.b).il === hedef)) {
    groups.push({ title: "Biletin", note: `${b.no} · ${HAVALAR[b.hava].ad} · ${alanOf(b.a).ad} – ${alanOf(b.b).ad} · ${dateText(b.kalkis, false)} ${clockText(b.kalkis)}`, actions: [
      { id: "uc:bilet", label: `Yola çık · ${alanaYol(burasi(w), alanOf(b.a))} dk`, off: why || biletEngeli(w, b) || undefined },
      { id: "ui:bilet", label: `İptal et · ${tl(q25(b.tl * 0.4))} iade` },
    ] });
  }
  if (ucakIlleri(w).some((il) => ulkeOf(SEMTLER.find((s) => ilOf(s.ilce)?.id === il)?.ilce ?? "") === "tr") && ulkesi(burasi(w)) !== "tr") groups.push(...evizeGrup(w));
  for (const il of ucakIlleri(w)) {
    if (hedef && il !== hedef) continue;
    const bugun = l.flatMap((a) => ucuslar(w, dayOf(m), a.id, il)).filter((q) => yetisir(w, q) >= m).sort((x, y) => x.kalkis - y.kalkis).slice(0, 4);
    const kagit = bugun[0] ? olmaz(w, bugun[0]) : "";
    groups.push({ title: ilAdi(il), note: nereden(kagit, pasaportYeri(m) === "karakol", yurdu(w)) || (bugun.length ? undefined : "Bugün yetişeceğin uçak kalmadı."), actions: [
      ...bugun.map((q) => ({ id: `uc:${il}:${q.a}:${q.no.replace(" ", "_")}`, label: satir(q), off: why || olmaz(w, q) || (para < fiyat(w, q) ? "paran yetmiyor" : undefined) })),
      ...(b ? [] : ERKEN.filter(([g]) => g > 0).reverse().flatMap(([g]) => {
        const q = ileri(w, il, g);
        return q ? [{ id: `ub:${il}:${g}`, label: `${g === 1 ? "Yarın" : g === 7 ? "Haftaya" : `${g} gün sonra`} · ${satir(q)}`, off: olmaz(w, q) || (para < fiyat(w, q) ? "paran yetmiyor" : undefined) }] : [];
      })),
    ] });
  }
  return { title: "Havalimanı", sub: "Erken alan ucuza uçar. Kapı kalkıştan önce kapanır, sonra çalınmaz.", lines: [...l.map((a): [string, string] => [a.ad, `${a.hat ? a.hat.ad : "servis"} · ${alanaYol(burasi(w), a)} dk`]), ["Cebindeki", tl(p.money)]], groups };
}
/** The cheapest seat of a day to come, towards the middle of it. */
const ileri = (w: World, il: string, g: number): Bilet | undefined =>
  buradan(burasi(w)).flatMap((a) => ucuslar(w, dayOf(minuteOf(w)) + g, a.id, il)).filter((q) => todOf(q.kalkis) >= hm(9)).sort((x, y) => fiyat(w, x) - fiyat(w, y))[0];
export function ucakAct(w: World, action: string): string {
  const [verb, il, a, no] = action.split(":"), p = w.player, m = minuteOf(w), b = p.ucus?.bilet;
  if (verb === "uv") return evizeAl(w);
  if (verb === "ui") {
    if (!b) return "İptal edilecek bilet yok.";
    const v = q25(b.tl * 0.4);
    p.money = r2(p.money + v);
    delete p.ucus!.bilet;
    return `Bilet iptal. ${tl(v)} geri geldi, gerisi göğe kaldı.`;
  }
  if (verb === "ub") {
    const q = ileri(w, il, Number(a)), f = q ? fiyat(w, q) : 0, why = q ? olmaz(w, q) : "öyle bir uçuş yok";
    if (!q || b) return b ? "Önce elindeki bileti kullan ya da iptal et." : "Öyle bir uçuş yok.";
    if (why) return `Olmaz: ${why}.`;
    if (!fromPurse(w, f, "yol")) return "Yetmiyor.";
    (p.ucus ??= {}).bilet = { ...q, tl: f };
    return `${q.no}, ${dateText(q.kalkis, false)} ${clockText(q.kalkis)}, ${alanOf(q.a).ad}. Bilet telefonunda; ekranı çatlaksa barkod da çatlak.`;
  }
  if (il === "bilet") {
    if (!b) return "Bu uçağa yetişemezsin.";
    const why = biletEngeli(w, b);
    if (why) return `Olmaz: ${why}.`;
    delete p.ucus!.bilet;
    return yolaCik(w, b);
  }
  if (!buradan(burasi(w)).some((q) => q.id === a)) return "Buradan o uçak kalkmıyor.";
  const q = ucuslar(w, dayOf(m), a as AlanId, il).find((x) => x.no.replace(" ", "_") === no), f = q ? fiyat(w, q) : 0;
  if (!q || m > yetisir(w, q)) return "O uçak kalktı.";
  if (olmaz(w, q)) return `Olmaz: ${olmaz(w, q)}.`;
  if (!fromPurse(w, f, "yol")) return "Yetmiyor.";
  return yolaCik(w, { ...q, tl: f });
}

// ---- on the way -----------------------------------------------------------------------------------------------------------------------------------------
const soyle = (u: Uc, m: number, t: string): void => void Object.assign(u, { soz: t, sozM: m });
const de = (w: World, u: Uc, m: number, k: string, v: Record<string, string> = {}): void => soyle(u, m, fill(pick2(w, UCSOZ[k]), v));
const kapanis = (u: Uc): number => u.kalkis + (u.rotar ?? 0);
/** When one will be in the town, as things stand. */
function varis(u: Uc): number {
  const i = ["yol", "salon", "guvenlik", "pasaport", "kapi", "ucus", "giris", "bant", "sehir"].indexOf(u.adim), son = u.sehir, bant = u.bagaj ? BANT : ELDE, giris = u.dis ? GISE : 0;
  return i === 8 ? u.bit : i === 7 ? u.bit + son : i === 6 ? u.bit + bant + son : i === 5 ? u.bit + giris + bant + son : kapanis(u) + u.dk + giris + bant + son;
}
function esitle(w: World, u: Uc): void {
  w.yolda!.at = varis(u);
  w.player.sleepUntil = w.yolda!.at;
}
const adima = (w: World, u: Uc, m: number, adim: Adim, dk: number): void => {
  Object.assign(u, { adim, bas: m, bit: m + dk });
  delete u.uyku;
  esitle(w, u);
};
export function yolaCik(w: World, b: Bilet): string {
  const p = w.player, m = minuteOf(w), a = alanOf(b.a), v = alanOf(b.b), nerden = burasi(w), to = inecegi(w, v), yol = alanaYol(nerden, a), h = HAVALAR[b.hava],
    u: Uc = { ...b, adim: "yol", bas: m, bit: m + yol, yol, sehir: v.sehir, ...(disari(a, v) ? { dis: true } : {}), yap: [], renk: BAVULLAR[Math.floor(hash(w.seed, m, 954) * 3)], soz: "", sozM: m };
  de(w, u, m, "yol");
  if (!isKnown(to)) semtiGetir(to).catch(() => undefined);
  p.routine.on = false;
  const bus: BusTicket = { kalkis: m, kalabalik: false, bilet: b.tl, yer: "koltuk", kisi: "", basti: true, uc: u };
  w.yolda = { to, how: "havalimani", at: 0, kapi: 0, nerden, bus };
  hold(w, "yolda", 1);
  esitle(w, u);
  p.done.yolda = (p.done.yolda ?? 0) + 1;
  return `${a.ad} yolundasın. ${b.no}, ${clockText(b.kalkis)}, ${h.ad}. ${h.soz}`;
}
const alti = (u: Uc, v: string): boolean => u.yap.includes(v);
/** What the state asks for is asked of its own citizens, and at its own border. */
const harcli = (w: World, u: Uc): boolean => !!u.dis && alanOf(u.a).ulke === "tr" && yurdu(w) === "tr";
const YAPILACAK: UcVerb[] = ["kemer", "cep", "su"];
/** What there is to choose from just now, the most pressing first. */
export function ucSecenek(w: World, t: BusTicket, m: number): UcVerb[] {
  const u = t.uc!, kalan = u.bit - m, l = (...v: UcVerb[]): UcVerb[] => v.filter((x) => !alti(u, x));
  if (u.geri || kalan <= 0) return [];
  if (u.adim === "salon") return [...(harcli(w, u) ? l("harcal") : []), ...l("bavul"), ...(u.yer ? [] : l("cam", "koridor"))];
  if (u.adim === "guvenlik") return l(...YAPILACAK);
  if ((u.adim === "pasaport" || u.adim === "giris") && u.gise && !u.gise.damga) return u.gise.soru ? ["okul", "is", "gez"] : ["pas", "harc", "vize", ...l("gul")];
  if (u.uyku) return [];
  if (u.adim === "kapi") return kalan < 4 ? [] : l("izle", "simit", ...(u.dis ? ["free" as const] : []), ...(kalan > 24 ? ["uyu" as const] : []));
  if (u.adim === "ucus") return [...(u.sarsildi === undefined || alti(u, "kemerb") ? [] : ["kemerb" as const]), ...(kalan < 5 ? [] : l("bak", "ikram", "konus", ...(kalan > 20 ? ["uyu" as const] : [])))];
  if (u.adim === "bant" && u.bagaj && alti(u, "geldi") && !alti(u, "aldi")) return l(...BAVULLAR);
  return [];
}
function giseye(w: World, u: Uc, m: number, sira: Belge[]): void {
  u.gise = { sira, hata: 0 };
  de(w, u, m, "gise", { b: BELGE[sira[0]] });
}
/** On the way out he counts the days. A few too many cost a word, more of them a door that stays shut for a year or three. */
function gunSay(w: World, u: Uc, m: number): boolean {
  const n = u.adim === "pasaport" ? asim(w, m) : 0, g = yasakGunu(n);
  if (!n) return false;
  if (g) (w.player.ucus ??= {}).yasak = m + g * DAY;
  bump(w.player, "moral", g ? -5 : -2);
  de(w, u, m, g ? "yasak" : "ihtar", { n: String(n), y: String(g / 365) });
  return true;
}
const damgala = (w: World, u: Uc, m: number, d: "gecti" | "ret"): void => {
  Object.assign(u.gise!, { damga: d, m });
  if (d === "ret" || !gunSay(w, u, m)) de(w, u, m, d === "gecti" ? "damga" : "ret");
  u.bit = m + 2;
  esitle(w, u);
};
export function ucSec(w: World, verb: UcVerb): void {
  const y = w.yolda, t = y?.bus, u = t?.uc, m = minuteOf(w), p = w.player;
  if (!y || !t || !u || p.held !== "yolda" || !ucSecenek(w, t, m).includes(verb)) return;
  const h = HAVALAR[u.hava], g = u.gise;
  if (verb === "pas" || verb === "harc" || verb === "vize") {
    if (g!.sira[0] !== verb) {
      g!.hata++;
      u.bit += 1;
      esitle(w, u);
      return de(w, u, m, "yanlis", { b: BELGE[g!.sira[0]] });
    }
    if (verb === "harc" && !alti(u, "harcal")) {
      // back to the machine, and to the end of the queue
      const v = cikisHarci(m);
      if (!fromPurse(w, v, "yol")) return void (damgala(w, u, m, "ret"));
      u.yap.push("harcal");
      u.bit = Math.min(u.bit + 9, Math.max(m + 6, kapanis(u) - 3));
      esitle(w, u);
      return de(w, u, m, "harcyok", { tl: tl(v) });
    }
    g!.sira.shift();
    if (g!.sira.length) return de(w, u, m, "dogru", { b: BELGE[g!.sira[0]] });
    if (u.adim === "giris" && hakki(w, alanOf(u.b).ulke, m)?.tur !== "yurttas") {
      g!.soru = true;
      return soyle(u, m, "“Geliş sebebi?” Memur kalemi kaldırdı, kelimeni bekliyor.");
    }
    return damgala(w, u, m, "gecti");
  }
  if (verb === "okul" || verb === "is" || verb === "gez") {
    const h = hakki(w, alanOf(u.b).ulke, m), olan = h?.tur === "izin" ? p.ucus!.izin!.id : "", dogru = olan.includes("ogrenci") || olan === "pl.vize" ? "okul" : olan.includes("is") || olan.includes("sirket") ? "is" : "gez";
    delete g!.soru;
    if (verb === dogru) {
      damgala(w, u, m, "gecti");
      return de(w, u, m, verb);
    }
    g!.hata++;
    bump(p, "moral", -2);
    damgala(w, u, m, "gecti");
    u.bit = m + 11;
    esitle(w, u);
    return de(w, u, m, "tutmadi");
  }
  u.yap.push(verb);
  if (verb === "cam" || verb === "koridor") {
    u.yer = verb;
    return de(w, u, m, verb);
  }
  if (verb === "bavul") {
    if (h.bagaj && !fromPurse(w, h.bagaj, "yol")) return soyle(u, m, `Bavul ${tl(h.bagaj)}. O kadar yok; sırtında taşıyacaksın.`);
    u.bagaj = true;
    esitle(w, u);
    return de(w, u, m, "bavul", { r: RENK[u.renk] });
  }
  if (verb === "harcal") {
    if (fromPurse(w, cikisHarci(m), "yol")) return de(w, u, m, "harcal");
    u.yap.pop();
    return soyle(u, m, `Harç ${tl(cikisHarci(m))}. Kiosk bekliyor, cebin cevap vermiyor.`);
  }
  if (verb === "simit") {
    const v = q25(9 + hash(w.seed, m, 955) * 8);
    if (!fromPurse(w, v, "yemek")) return soyle(u, m, `Simit ${tl(v)}. Koklamak bedava, kokladın.`);
    p.hunger = Math.max(0, p.hunger - 24);
    return de(w, u, m, "simit", { tl: tl(v) });
  }
  if (verb === "free") {
    bump(p, "moral", 1.5);
    return de(w, u, m, "free");
  }
  if (verb === "izle") {
    bump(p, "moral", 1.2);
    return de(w, u, m, "izle");
  }
  if (verb === "uyu") {
    u.uyku = m;
    return de(w, u, m, u.adim === "kapi" ? "uyudu" : "daldi");
  }
  if (verb === "bak") {
    bump(p, "moral", u.yer === "koridor" ? 0.8 : 3);
    if (u.yer !== "koridor") bump(p, "maneviyat", 0.5);
    return de(w, u, m, u.yer === "koridor" ? "bakkoridor" : "bak", { il: ilAdi(alanOf(u.a).il) });
  }
  if (verb === "ikram") {
    const v = h.ikram ? 0 : 8;
    if (v && !fromPurse(w, v, "yemek")) return soyle(u, m, `Çay ${tl(v)}. Hostes gülümsedi, bardağı geri aldı.`);
    p.hunger = Math.max(0, p.hunger - (h.ikram ? 14 : 3));
    p.energy = enerji(p.energy + 2);
    return de(w, u, m, h.ikram ? "ikram" : "ikramparali", { tl: tl(v) });
  }
  if (verb === "konus") {
    bump(p, "sosyallik", 1.5);
    bump(p, "moral", 1);
    return de(w, u, m, "konus");
  }
  if (verb === "kemerb") return de(w, u, m, "baglandi");
  if (BAVULLAR.includes(verb as Bavul)) {
    if (verb !== u.renk) {
      bump(p, "itibar", -0.3);
      u.bit = Math.max(u.bit, m + 3);
      esitle(w, u);
      return de(w, u, m, "degil");
    }
    u.yap.push("aldi");
    u.bit = m + 2;
    esitle(w, u);
    return de(w, u, m, "senin", { r: RENK[u.renk] });
  }
  de(w, u, m, verb); // the pockets, the belt, the water
}
/** Rested by what one has slept. */
function uyan(w: World, u: Uc, m: number): void {
  if (!u.uyku) return;
  w.player.energy = enerji(w.player.energy + Math.min(22, (m - u.uyku) * 0.26));
  delete u.uyku;
}
/** Home again without having been anywhere. */
function geriDon(w: World, u: Uc, m: number, soz: string): void {
  const y = w.yolda!;
  y.to = y.nerden ?? burasi(w);
  u.geri = true;
  adima(w, u, m, "sehir", u.yol);
  de(w, u, m, soz);
  bump(w.player, "moral", -6);
}
/** Not let on: the next one of the day for the difference, or home. */
function kacti(w: World, u: Uc, m: number): void {
  const b = ucuslar(w, dayOf(m), u.a, alanOf(u.b).il).find((q) => q.b === u.b && q.kalkis > m + 25), v = q25(u.tl * 0.45);
  bump(w.player, "moral", -3);
  if (!b || !fromPurse(w, v, "yol")) return geriDon(w, u, m, "don");
  Object.assign(u, { no: b.no, hava: b.hava, kalkis: b.kalkis, dk: b.dk });
  delete u.rotar;
  u.yap = u.yap.filter((x) => x !== "uyu" && x !== "rotar");
  adima(w, u, m, "kapi", b.kalkis - m);
  de(w, u, m, "kacti", { s: clockText(b.kalkis), tl: tl(v) });
}
function ilerle(w: World, u: Uc, m: number): void {
  const h: Hava = HAVALAR[u.hava], p = w.player;
  if (u.adim === "yol") {
    adima(w, u, m, "salon", SALON);
    return de(w, u, m, "salon");
  }
  if (u.adim === "salon") {
    adima(w, u, m, "guvenlik", GUVENLIK);
    return de(w, u, m, "guvenlik");
  }
  if (u.adim === "guvenlik") {
    const n = YAPILACAK.filter((x) => !alti(u, x)).length;
    if (n && !alti(u, "ottu")) {
      u.yap.push("ottu");
      u.bit = m + n * 2;
      bump(p, "moral", -0.5 * n);
      esitle(w, u);
      return de(w, u, m, "ottu", { n: ["", "Bir", "İki", "Üç"][n] });
    }
    if (u.dis) {
      adima(w, u, m, "pasaport", GISE);
      return giseye(w, u, m, harcli(w, u) ? ["pas", "harc"] : ["pas"]);
    }
    return kapiya(w, u, m, "gecti");
  }
  if (u.adim === "pasaport" || u.adim === "giris") {
    const g = u.gise!;
    if (!g.damga) {
      // whoever says nothing is looked at for longer; with the papers in order it ends the same
      if (u.adim === "pasaport" && harcli(w, u) && !alti(u, "harcal")) {
        const v = cikisHarci(m);
        if (!fromPurse(w, v, "yol")) return damgala(w, u, m, "ret");
        u.yap.push("harcal");
      }
      Object.assign(g, { damga: "gecti", m });
      delete g.soru;
      u.bit = m + 6;
      esitle(w, u);
      return gunSay(w, u, m) ? undefined : de(w, u, m, "gecikti");
    }
    if (g.damga === "ret") return geriDon(w, u, m, "ret");
    delete u.gise;
    if (u.adim === "pasaport") return kapiya(w, u, m, "kapi");
    gectin(w, alanOf(u.b).ulke, m);
    return banda(w, u, m);
  }
  if (u.adim === "kapi") {
    const uyudu = !!u.uyku;
    uyan(w, u, m);
    if (uyudu && rnd2(w) < 0.3) return kacti(w, u, m);
    p.done.ucus = (p.done.ucus ?? 0) + 1;
    p.done[`alan:${u.b}`] = 1;
    adima(w, u, m, "ucus", u.dk);
    return de(w, u, m, uyudu ? "kosarak" : "bindi", { h: h.ad, no: u.no });
  }
  if (u.adim === "ucus") {
    uyan(w, u, m);
    if (u.dis) {
      adima(w, u, m, "giris", GISE);
      const hak = hakki(w, alanOf(u.b).ulke, m)?.tur;
      return giseye(w, u, m, hak === "yurttas" || (yurdu(w) === "pl" && vizesiz(m) && hak === "kisa") ? ["pas"] : ["pas", "vize"]);
    }
    return banda(w, u, m);
  }
  if (u.adim === "bant") {
    if (u.bagaj && !alti(u, "aldi")) {
      if (alti(u, "kayip")) {
        (p.ucus ??= {}).kayip = m + (1 + Math.floor(rnd2(w) * 3)) * DAY;
        bump(p, "moral", -4);
      } else if (!alti(u, "tek")) {
        u.yap.push("tek", "aldi");
        u.bit = m + 3;
        esitle(w, u);
        return de(w, u, m, "tek");
      }
    }
    adima(w, u, m, "sehir", u.sehir);
    return de(w, u, m, "sehir");
  }
}
/** On to the gate: how late it will be is known by now. */
function kapiya(w: World, u: Uc, m: number, soz: string): void {
  const h = HAVALAR[u.hava], g = hash(w.seed, u.kalkis, 956);
  if (g < h.gec) u.rotar = 15 + Math.floor((g / h.gec) * 11) * 5;
  if (m >= kapanis(u)) return kacti(w, u, m);
  adima(w, u, m, "kapi", kapanis(u) - m);
  de(w, u, m, soz);
}
function banda(w: World, u: Uc, m: number): void {
  adima(w, u, m, "bant", u.bagaj ? BANT : ELDE);
  if (u.bagaj && hash(w.seed, u.kalkis, 957) < HAVALAR[u.hava].kayip) u.yap.push("kayip");
  de(w, u, m, u.bagaj ? "bant" : "elbagaj");
}
/** Every minute of it. */
export function ucDakika(w: World, m: number): void {
  const y = w.yolda!, u = y.bus!.uc!, p = w.player, gecen = m - u.bas;
  if (m >= u.bit) return u.adim === "sehir" ? undefined : ilerle(w, u, m);
  if (u.adim === "kapi" && u.rotar && gecen === 2 && !alti(u, "rotar")) {
    u.yap.push("rotar");
    bump(p, "moral", -1);
    return de(w, u, m, "rotar", { h: HAVALAR[u.hava].ad, n: String(u.rotar) });
  }
  if (u.adim === "ucus") {
    if (gecen === 4) return de(w, u, m, "kalkis");
    if (u.sarsildi === undefined && gecen === Math.floor(u.dk * 0.6) && hash(w.seed, u.kalkis, 958) < 0.4) {
      u.sarsildi = m;
      uyan(w, u, m);
      return de(w, u, m, "sarsinti");
    }
    if (u.sarsildi === m - 4 && !alti(u, "kemerb")) {
      bump(p, "moral", -1.5);
      u.yap.push("kemerb");
      return;
    }
    if (m === u.bit - 3) return de(w, u, m, "inis");
  }
  if (u.adim === "bant" && u.bagaj && gecen === 4) {
    if (alti(u, "kayip")) {
      u.bit = m + 5;
      esitle(w, u);
      return de(w, u, m, "kayip");
    }
    u.yap.push("geldi");
    return de(w, u, m, "geldi");
  }
  if (m - u.sozM >= 9 && !u.uyku && !u.gise && ["salon", "guvenlik", "kapi", "bant", "sehir"].includes(u.adim)) de(w, u, m, u.adim);
}
/** How many minutes of the game go by in a second. */
export function ucHiz(w: World): number {
  const t = w.yolda!.bus!, u = t.uc!, m = minuteOf(w), kalan = u.bit - m, var_ = ucSecenek(w, t, m).length > 0;
  if (u.adim === "yol" || u.adim === "sehir") return Math.max(5, (u.bit - u.bas) / 3.6);
  if (u.adim === "ucus") return m - u.bas < 6 || kalan < 5 ? 2.4 : Math.max(2.6, u.dk / 11);
  if (u.adim === "kapi") return kalan > 12 ? Math.max(3, (u.bit - u.bas) / 7) : 2.4;
  if (u.gise) return u.gise.damga ? 0.9 : 0.8;
  return var_ ? 1.25 : 3;
}
/** What happens about a ticket or a suitcase while one is somewhere else. Every ten minutes. */
export function ucusMinute(w: World, m: number): void {
  if (m % 10) return;
  lehceMinute(w, m);
  sghMinute(w, m);
  varsovaMinute(w, m);
  const u = w.player.ucus;
  if (!u) return;
  daireMinute(w, m);
  sinirMinute(w, m);
  if (u.yurt) gurbetMinute(w, m);
  const b = u.bilet;
  if (b && todOf(m) === hm(19) && dayOf(b.kalkis) === dayOf(m) + 1) text(w, "havayolu", fill(UCMESAJ.yarin, { no: b.no, s: clockText(b.kalkis), a: alanOf(b.a).ad }));
  if (b && m > b.kalkis) {
    delete u.bilet;
    bump(w.player, "moral", -3);
    text(w, "havayolu", fill(UCMESAJ.kacirdi, { no: b.no }));
  }
  if (u.kayip && m >= u.kayip) {
    delete u.kayip;
    w.player.fin.bank = r2(w.player.fin.bank + 160);
    text(w, "havayolu", fill(UCMESAJ.bulundu, { tl: tl(160) }));
  }
  if (!Object.keys(u).length) delete w.player.ucus;
}
/** The gate one comes up at in the town. */
export const sehirKapisi = (to: string): "metro" | "durak" => (kapilarOf(to).some((q) => q.tur === "metro") ? "metro" : "durak");
/** For the head line: where one is of it. */
export const ucNerede = (u: Uc): string => (u.geri ? "Dönüş" : u.adim === "ucus" ? `${alanOf(u.a).kod} – ${alanOf(u.b).kod}` : u.adim === "sehir" ? "" : ["giris", "bant"].includes(u.adim) ? alanOf(u.b).ad : alanOf(u.a).ad);
