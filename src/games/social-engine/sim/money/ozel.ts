// The one property of a quarter that is no flat (world/areas/mulk.ts): an old han, a share in a horse, a yacht. It is bought as it stands, at its door; it earns
// nothing until the first of its three repairs is done, and all it can after the third. Somebody of the quarter sees to it for a share, the money lies in the
// till until one comes for it or has it sent, and something of its own kind goes wrong with it now and then. It costs more than it can be sold for again.
// Everything new is drawn from the life's second dice. It comes after the first screen (core/late.ts).
import type { Ozel, World } from "../../core/types.ts";
import { DAY, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, pick2, rnd2 } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { FIRST } from "../../world/district.ts";
import { SEMTLER, kayitOf, semtAdi, semtOf, semtinden } from "../../world/areas/index.ts";
import { ilceOf } from "../../world/turkiye.ts";
import type { OzelMulk } from "../../world/areas/mulk.ts";
import { DARAMCIK, OZEL as S } from "../../world/money/ozel.ts";
import { PEOPLE } from "../../world/people.ts";
import { chanceOf } from "../people/story.ts";
import { isRaining } from "../people/npc.ts";
import { text } from "../phone.ts";
import { bump, unwind } from "../stats.ts";
import { hold } from "../body/vice.ts";
import { etki } from "../play/mekan.ts";
import { burasi } from "../yer.ts";
import type { Action, Group, View } from "./finance.ts";
import { fromPurse, toBank } from "./estate.ts";

export const ozelMi = (id: string): boolean => id.startsWith("ozel:");
/** Its share for whoever sees to it, in hundredths; less from a friend. What sending the money costs. How long a part may be overdue. */
const PAY = 20, DOST_PAY = 15, YOLLA = 5, GECIKME = 45;
const ACILIR = [0, 0.5, 0.78, 1], PESIN = 0.4, FAIZ = 1.12, AY = 12;
export const mulkOf = (semt: string): OzelMulk | undefined => (semt === FIRST ? DARAMCIK : semtOf(semt)?.mulk);
export const benimki = (w: World, id: string): Ozel | undefined => w.player.ozel?.find((q) => q.id === id);
const kat = (semt: string): number => ilceOf(kayitOf(semt)?.ilce ?? "")?.satis ?? 1;
const KIS = [11, 12, 1, 2, 3], AYLAR = ["ocak", "şubat", "mart", "nisan", "mayıs", "haziran", "temmuz", "ağustos", "eylül", "ekim", "kasım", "aralık"];
/** The months in which it earns the most, in words; nothing where all are alike. */
const iyiAylar = (q: OzelMulk): string => {
  const l = AYLAR.filter((_, i) => (q.aylar?.[i] ?? 1) >= 1.3);
  return l.length > 3 ? `${l[0]}–${l.at(-1)}` : l.join(", ");
};
const yuvar = (v: number): number => Math.round(v / 50) * 50;
export const fiyati = (q: OzelMulk, semt: string): number => yuvar(q.fiyat * kat(semt));
export const tamirTl = (q: OzelMulk, semt: string, n: number): number => yuvar(q.tamir[n].tl * kat(semt));
/** What it would fetch: the price of the thing, some of what was put into it, and its state. Never what it cost. */
export function degeri(q: OzelMulk, x: Ozel): number {
  const konan = q.tamir.slice(0, x.usta).reduce((v, _, i) => v + tamirTl(q, x.semt, i), 0);
  return yuvar((fiyati(q, x.semt) + konan * 0.6) * (0.72 + 0.22 * (x.hal / 100)));
}
const bakan = (q: OzelMulk): string => (semtOf(semtinden(q.id))?.kisiler ?? PEOPLE).find((n) => n.id === q.bakan)?.title ?? "Bakan";
/** What the keeper takes. How one stood with him when one was last there is what counts while one is away. */
export function payi(w: World, q: OzelMulk): number {
  const x = benimki(w, q.id), n = w.npcs.find((k) => k.id === q.bakan);
  if (x && n) {
    if ((n.rel.player ?? 0) >= 40) x.dost = 1;
    else delete x.dost;
  }
  return x?.dost || (n && (n.rel.player ?? 0) >= 40) ? DOST_PAY : PAY;
}
/** A week of it with nothing wrong, before anybody's share. */
export const haftalik = (q: OzelMulk, x: Ozel, m: number): number =>
  q.gelir * kat(x.semt) * ACILIR[x.usta] * (0.5 + x.hal / 200) * (q.aylar?.[dateOf(m).mo - 1] ?? 1) * (1 + Math.min(0.25, x.emek * 0.05));
const doldur = (t: string, o: Record<string, string>): string => Object.entries(o).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), t);
const halSozu = (v: number): string => (v >= 85 ? "pırıl pırıl" : v >= 68 ? "bakımlı" : v >= 50 ? "idare eder" : v >= 30 ? "yorgun" : "dökülüyor");
const yazdi = (w: World, q: OzelMulk, t: string): void => void text(w, "mulk", `${bakan(q)}: ${t}`);

// ---- at its door ------------------------------------------------------------------------------------------------------------------------------------------
const varMi = (w: World, sum: number): boolean => w.player.money + w.player.fin.bank >= sum;
const kapi = (off: string): { off?: string } => (off ? { off } : {});
const bugun = (w: World, id: string, e: string): boolean => w.player.done[`oz:${id}:${e}`] === dayOf(minuteOf(w));
function isOff(w: World, q: OzelMulk, x: Ozel, i: number): string {
  const e = q.isler[i], m = minuteOf(w), kis = KIS.includes(dateOf(m).mo);
  if (i && !x.usta) return "önce ilk iş bitsin";
  if (bugun(w, q.id, e.id)) return "bugünlük bu kadar";
  if (e.saat && !(todOf(m) >= e.saat[0] && todOf(m) < e.saat[1])) return `${Math.floor(e.saat[0] / 60)}.00–${Math.floor(e.saat[1] / 60)}.00`;
  if (e.mevsim && (e.mevsim === "kis") !== kis) return e.mevsim === "kis" ? "kışın" : "havalar ısınınca";
  if (e.acik && isRaining(w, m)) return "yağmurda olmaz";
  return !varMi(w, e.tl ?? 0) ? "para yetmiyor" : w.player.energy < (e.enerji ?? 0) + 4 ? "yorgunsun" : "";
}
const satilikMi = (w: World, q: OzelMulk): Group[] => {
  const semt = burasi(w), f = fiyati(q, semt), pesin = yuvar(f * PESIN), ay = Math.ceil(((f - pesin) * FAIZ) / AY);
  return [{
    title: "Satılık", note: `Olduğu gibi. Üç iş ister, ilki bitmeden para getirmez. Üçü birden ${tl([0, 1, 2].reduce((v, n) => v + tamirTl(q, semt, n), 0))}.`,
    lines: [["İstenen", tl(f)], ["Hepsi bitince haftada", `${tl(yuvar(q.gelir * kat(semt) * (1 - payi(w, q) / 100)))} kadar`], ["Sen yokken bakan", bakan(q)], ...(iyiAylar(q) ? [["En iyi ayları", iyiAylar(q)] as [string, string]] : [])],
    actions: [
      { id: "al", label: `Satın al · ${tl(f)}`, ...kapi(varMi(w, f) ? "" : "para yetmiyor") },
      { id: "taksit", label: `Peşinat ${tl(pesin)}, on iki ay ${tl(ay)}`, ...kapi(varMi(w, pesin) ? "" : "peşinat yetmiyor") },
    ],
  }];
};
export function ozelView(w: World, id: string): View {
  const semt = burasi(w), q = mulkOf(semt), p = w.player, m = minuteOf(w);
  if (!q || id !== `ozel:${q.id}`) return { title: "Kapı", sub: "Burası kapalı.", lines: [], groups: [] };
  const x = benimki(w, q.id);
  if (!x) return { title: q.ad, sub: q.satilik[Math.floor(hash(w.seed, dayOf(m), hashStr(q.id)) * q.satilik.length)], lines: [["Cebinde", tl(p.money)], ["Bankada", tl(p.fin.bank)]], groups: satilikMi(w, q) };
  const d = x.dert && q.dertler.find((k) => k.id === x.dert!.id), groups: Group[] = [];
  if (d) groups.push({ title: "Dert", note: d.soz, actions: [{ id: "care", label: `${d.care} · ${tl(yuvar(d.tl * kat(semt)))}`, ...kapi(varMi(w, yuvar(d.tl * kat(semt))) ? "" : "para yetmiyor") }] });
  if (x.usta) groups.push({
    title: "Kasa", note: x.kasa >= 1 ? q.hafta[Math.floor(hash(w.seed, x.hafta, hashStr(q.id)) * q.hafta.length)] : S.bosKasa,
    lines: [["Kasada", tl(x.kasa)], ["Bugüne kadar", tl(x.toplam)]],
    actions: [{ id: "topla", label: "Kasayı al", ...kapi(x.kasa >= 1 ? "" : "boş") }, { id: "yolla", label: x.yolla ? "Kasada beklesin" : `Her hafta bankana yatsın · yüzde ${YOLLA}` }],
  });
  const n = x.usta, t = q.tamir[n];
  if (x.is) groups.push({ title: "Hazırlık", note: doldur(S.suruyor, { ad: t.ad, gun: `${Math.max(1, Math.ceil((x.is - m) / DAY))}` }), actions: [] });
  else if (t) groups.push({ title: `Hazırlık · ${n + 1}/3`, actions: [{ id: "onar", label: `${t.ad} · ${tl(tamirTl(q, semt, n))}`, not: `${t.gun} gün`, ...kapi(varMi(w, tamirTl(q, semt, n)) ? "" : "para yetmiyor") }] });
  if (x.usta && x.hal < 92) {
    const v = bakimTl(q, x);
    groups.push({ title: "Bakım", actions: [{ id: "bakim", label: `Elden geçirt · ${tl(v)}`, ...kapi(varMi(w, v) ? "" : "para yetmiyor") }] });
  }
  groups.push({ title: "Burada", actions: q.isler.map((e, i): Action => ({ id: `is:${e.id}`, label: `${e.ad}${e.tl ? ` · ${tl(e.tl)}` : ""}${e.zar ? ` · 🎲 %${Math.round(chanceOf(p, { attr: e.zar[0], diff: e.zar[1] }) * 100)}` : ""}`, not: `${e.dk} dk`, ...kapi(isOff(w, q, x, i)) })) });
  groups.push({ title: "Tapu", ...(p.done[`oz:${q.id}:sat`] === dayOf(m) ? { note: S.eminMi } : {}), actions: [{ id: "sat", label: `Sat · ${tl(degeri(q, x))}`, ...kapi(x.is ? "iş sürüyor" : x.borc ? "önce borcu bitir" : "") }] });
  return {
    title: q.ad, sub: d ? S.dertli : x.is ? S.ustali : x.usta ? S.isler[Math.floor(hash(w.seed, dayOf(m), 97) * S.isler.length)] : S.kapali,
    lines: [["Hâli", `${halSozu(x.hal)} · yüzde ${Math.round(x.hal)}`], ["Bakan", `${bakan(q)} · yüzde ${payi(w, q)}`], ...(x.borc ? [["Kalan borç", `${tl(x.borc.kalan)} · ayda ${tl(x.borc.ay)}`] as [string, string]] : [])], groups,
  };
}
const bakimTl = (q: OzelMulk, x: Ozel): number => Math.max(50, yuvar(((100 - x.hal) / 100) * q.fiyat * kat(x.semt) * 0.03));

export function ozelAct(w: World, id: string, action: string): string {
  const semt = burasi(w), q = mulkOf(semt), p = w.player, m = minuteOf(w), [verb, arg] = action.split(":");
  if (!q || id !== `ozel:${q.id}`) return "";
  const x = benimki(w, q.id);
  if (!x) {
    const f = fiyati(q, semt), pesin = verb === "al" ? f : yuvar(f * PESIN);
    if ((verb !== "al" && verb !== "taksit") || !fromPurse(w, pesin, "mülk")) return verb === "al" || verb === "taksit" ? "Para yetmiyor." : "";
    const ay = Math.ceil(((f - pesin) * FAIZ) / AY);
    (p.ozel ??= []).push({ id: q.id, semt, al: m, odendi: pesin, hal: 34, usta: 0, kasa: 0, hafta: dayOf(m), emek: 0, toplam: 0, ...(verb === "taksit" ? { borc: { kalan: ay * AY, ay, gun: dayOf(m) + 30 } } : {}) });
    bump(p, "moral", 9);
    bump(p, "itibar", 2);
    p.done.ozel = (p.done.ozel ?? 0) + 1;
    return doldur(pick2(w, S.aldin), { ad: q.ad, kim: bakan(q) });
  }
  if (verb === "topla") {
    if (x.kasa < 1) return S.bosKasa;
    const v = r2(x.kasa);
    p.money = r2(p.money + v);
    x.kasa = 0;
    bump(p, "moral", 2);
    return doldur(pick2(w, S.topladin), { tl: tl(v), kim: bakan(q) });
  }
  if (verb === "yolla") {
    if (x.yolla) delete x.yolla;
    else x.yolla = 1;
    return doldur(x.yolla ? S.yollar : S.bekler, { kim: bakan(q) });
  }
  if (verb === "care") {
    const d = x.dert && q.dertler.find((k) => k.id === x.dert!.id);
    if (!d || !fromPurse(w, yuvar(d.tl * kat(semt)), "mülk")) return d ? "Para yetmiyor." : "";
    delete x.dert;
    x.odendi = r2(x.odendi + yuvar(d.tl * kat(semt)));
    return d.oldu;
  }
  if (verb === "onar") {
    const t = q.tamir[x.usta], v = t ? tamirTl(q, semt, x.usta) : 0;
    if (!t || x.is || !fromPurse(w, v, "tadilat")) return t && !x.is ? "Para yetmiyor." : "";
    x.is = m + t.gun * DAY;
    x.odendi = r2(x.odendi + v);
    return doldur(S.basladi, { ad: t.ad, gun: String(t.gun) });
  }
  if (verb === "bakim") {
    const v = bakimTl(q, x);
    if (!x.usta || x.hal >= 92 || !fromPurse(w, v, "tadilat")) return "";
    x.hal = Math.min(100, x.hal + 32);
    return pick2(w, S.bakim);
  }
  if (verb === "is") {
    const i = q.isler.findIndex((e) => e.id === arg), e = q.isler[i];
    if (!e || isOff(w, q, x, i)) return "";
    if (e.tl && !fromPurse(w, e.tl, "mülk")) return "Para yetmiyor.";
    p.done[`oz:${q.id}:${e.id}`] = dayOf(m);
    p.energy = Math.max(4, p.energy - (e.enerji ?? 0));
    const tuttu = !e.zar || rnd2(w) < chanceOf(p, { attr: e.zar[0], diff: e.zar[1] }), n = w.npcs.find((k) => k.id === (e.biri ?? q.bakan));
    etki(w, tuttu ? e.etki : (e.olmazEtki ?? "m-1"), n);
    if (tuttu) x.emek += 1;
    unwind(p, Math.min(3, e.dk / 30));
    hold(w, "semt", e.dk);
    return pick2(w, tuttu ? e.olur : (e.olmaz ?? e.olur));
  }
  if (verb === "sat") {
    if (x.is || x.borc) return "";
    const key = `oz:${q.id}:sat`;
    if (p.done[key] !== dayOf(m)) return ((p.done[key] = dayOf(m)), S.eminMi);
    const v = degeri(q, x);
    toBank(w, r2(v + x.kasa), "mülk satışı");
    p.ozel = p.ozel!.filter((k) => k !== x);
    if (!p.ozel.length) delete p.ozel;
    delete p.done[key];
    bump(p, "moral", -4);
    return doldur(q.veda, { tl: tl(v) });
  }
  return "";
}

// ---- while one is away ------------------------------------------------------------------------------------------------------------------------------------
/** The builder's days, the week's money, what goes wrong, what is owed. Every day at eight. */
export function ozelMinute(w: World, m: number): void {
  const p = w.player;
  if (!p.ozel?.length || todOf(m) !== hm(8)) return;
  const gun = dayOf(m);
  for (const x of [...p.ozel]) {
    const q = mulkOf(x.semt);
    if (!q) continue; // (its map is on the way)
    if (x.is && m >= x.is) {
      const t = q.tamir[x.usta];
      delete x.is;
      x.usta++;
      x.hal = Math.min(100, x.hal + 24);
      yazdi(w, q, t.oldu);
    }
    if (x.borc && gun >= x.borc.gun) {
      const v = Math.min(x.borc.ay, x.borc.kalan);
      if (fromPurse(w, v, "mülk")) {
        x.borc.kalan = r2(x.borc.kalan - v);
        x.odendi = r2(x.odendi + v);
        x.borc.gun += 30;
        if (x.borc.kalan < 1) {
          delete x.borc;
          text(w, "mulk", doldur(S.bitti, { ad: q.ad }));
        }
      } else if (gun - x.borc.gun >= GECIKME) {
        // taken back; half of what was put into it comes with the letter
        const geri = r2(x.odendi * 0.5 + x.kasa);
        toBank(w, geri, "mülk satışı");
        p.ozel = p.ozel!.filter((k) => k !== x);
        if (!p.ozel.length) delete p.ozel;
        text(w, "mulk", doldur(S.gitti, { ad: q.ad, tl: tl(geri) }));
        bump(p, "moral", -14);
        continue;
      } else if ((gun - x.borc.gun) % 15 === 0) text(w, "mulk", doldur(S.gecikti, { ad: q.ad, tl: tl(v), gun: String(GECIKME - (gun - x.borc.gun)) }));
    }
    if (x.dert && gun - x.dert.m === 14) {
      x.hal = Math.max(5, x.hal - 16);
      yazdi(w, q, q.dertler.find((k) => k.id === x.dert!.id)?.boyle ?? "");
    }
    if (dowOf(m) || gun <= x.hafta || !x.usta) continue;
    // a week is over
    if (!x.dert) {
      const kazanc = r2(haftalik(q, x, m) * (0.78 + rnd2(w) * 0.44) * (1 - payi(w, q) / 100));
      x.toplam = r2(x.toplam + kazanc);
      if (x.yolla) toBank(w, r2(kazanc * (1 - YOLLA / 100)), "mülk geliri");
      else x.kasa = r2(x.kasa + kazanc);
      if (rnd2(w) < 0.13) {
        const kis = KIS.includes(dateOf(m).mo), d = pick2(w, q.dertler.filter((k) => !k.mevsim || (k.mevsim === "kis") === kis));
        x.dert = { id: d.id, m: gun };
        yazdi(w, q, d.soz);
      }
    }
    x.hal = Math.max(5, x.hal - (x.dert ? 2.4 : 1.1));
    x.emek = 0;
    x.hafta = gun;
  }
}
/** What one has of this kind, a line each, for the telephone and the agent's table. */
export const ozelSatirlari = (w: World): [string, string][] =>
  (w.player.ozel ?? []).map((x) => {
    const q = mulkOf(x.semt), d = x.dert && q?.dertler.find((k) => k.id === x.dert!.id);
    return [q ? `${q.kisa} · ${semtAdi(x.semt)}` : semtAdi(x.semt), d ? `${d.care}: bekliyor` : x.is ? "iş sürüyor" : !x.usta ? "hazırlık ister" : x.yolla ? "her hafta bankana" : `kasada ${tl(x.kasa)}`];
  });
/** What one has seen a board on and has not bought: only where one has been, and whose map is here. */
export const ozelIlanlari = (w: World): [string, string][] =>
  [FIRST, ...SEMTLER.map((s) => s.id).filter((id) => id !== FIRST && w.player.done[`semt:${id}`])].flatMap((id): [string, string][] => {
    const q = mulkOf(id);
    return !q || benimki(w, q.id) ? [] : [[`${q.kisa} · ${semtAdi(id)}`, tl(fiyati(q, id))]];
  });
/** The same for a page: nothing for whoever has none. */
export const ozelGrubu = (w: World): Group[] =>
  w.player.ozel?.length ? [{ title: "Özel mülkün", note: "Kapısına gidince defteri açılır. Yılda bir değil, haftada bir uğranacak yer.", lines: ozelSatirlari(w), actions: [] }] : [];
/** What all of it would fetch, for whoever adds up a life. */
export const ozelServeti = (w: World): number => (w.player.ozel ?? []).reduce((v, x) => v + ozelDegeri(x), 0);
export const ozelDegeri = (x: Ozel): number => {
  const q = mulkOf(x.semt);
  return Math.max(0, (q ? degeri(q, x) : x.odendi * 0.75) + x.kasa - (x.borc?.kalan ?? 0));
};
export const ozelAdi = (x: Ozel): string => mulkOf(x.semt)?.ad ?? `${semtAdi(x.semt)}, özel mülk`;
