// A card with three errands a day on it, each read from a number the life keeps anyway; a parcel by courier to somebody whose taste one gets to know by
// getting it wrong; and stone, paper, scissors against a face that gives something away, a different thing on every face. The words are in
// world/play/kart.ts. It comes after the first screen (core/late.ts).
import { disarida } from "../yer.ts";
import { oranin } from "../people/yerel.ts";
import type { Npc, Quarter, World } from "../../core/types.ts";
import { DAY, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { ACILIS, ARA, CEVAP, DOLU, EL, ISLER_K, KARSILIK, KURYE, ODUL, PAKET, SON, TAMAM, TUR, YUZ } from "../../world/play/kart.ts";
import { TAKIMLAR } from "../../world/play/shelf.ts";
import { SPOTS } from "../../world/district.ts";
import type { View } from "../work/career.ts";
import { fromPurse } from "../money/estate.ts";
import { text } from "../phone.ts";
import { mahOf, partsOf, type At } from "../street/quarter.ts";
import { hasPart } from "./shelf.ts";
import { bump } from "../stats.ts";
import { clamp, who } from "../people/told.ts";

const one = <T>(w: World, l: readonly T[]): T => l[Math.floor(rnd2(w) * l.length)];

// ---- three errands ---------------------------------------------------------------------------------------------------------------------------------------------
/** The number an errand is read from. All of them only ever grow. */
export function sayac(w: World, id: string): number {
  const p = w.player,
    d = p.done;
  switch (id) {
    case "selam": return d.selam ?? 0;
    case "kedi": return p.pets;
    case "kopek": return d.kopek ?? 0;
    case "cay": return d.treat ?? 0;
    case "balik": return d.tuttu ?? 0;
    case "ara": return d.call ?? 0;
    case "erzak": return d.groceries ?? 0;
    case "pisir": return d.cooked ?? 0;
    case "bank": return p.mah?.f.bankta ?? 0;
    case "hareket": return d.hareket ?? 0;
    case "laf": return Object.values(p.met).reduce((s, x) => s + x.n, 0);
    case "uc": return p.mah?.f.ucta ?? 0;
    case "hediye": return d.hediye ?? 0;
    case "tkm": return d.tkm ?? 0;
    case "idman": return d.idman ?? 0;
    case "tramvay": return d.bindi ?? 0;
  }
  return 0;
}
/** Whether an errand can be done by this life at all just now. */
const olur = (w: World, id: string): boolean => (w.player.home.semt && ["balik", "uc", "tramvay"].includes(id) ? false : id === "ara" ? w.player.phone.who.length > 1 : id === "pisir" ? (w.player.inv.erzak ?? 0) > 0 : id === "erzak" ? (w.player.inv.erzak ?? 0) < 6 : id === "hediye" ? w.player.money + w.player.fin.bank > 120 && w.player.phone.who.length > 1 : true);
type Kart = NonNullable<Quarter["kart"]>;
/** This morning's card: three that are not alike, the same three for the same life on the same day. */
function yeni(w: World, m: number, old?: Kart | null): Kart {
  const d = dayOf(m),
    was = old?.l ?? [],
    l = ISLER_K.map(([id]) => id).filter((id) => olur(w, id) && !was.includes(id)).sort((a, b) => hash(w.seed, d, hashStr(a)) - hash(w.seed, d, hashStr(b))).slice(0, 3);
  return { d, l, b: l.map((id) => sayac(w, id)), ok: 0, muhur: old?.muhur ?? 0, dolu: old?.dolu ?? 0, tam: old?.tam ?? 0 };
}
export const isOf = (id: string): [string, string, number] => ISLER_K.find(([x]) => x === id)!;
/** How far one is with the i-th of them. */
export const nerede = (w: World, k: Kart, i: number): number => (k.ok & (1 << i) ? isOf(k.l[i])[2] : Math.min(isOf(k.l[i])[2], Math.max(0, sayac(w, k.l[i]) - k.b[i])));
/** A full card goes over the counter. */
function odul(w: World, k: Kart): string {
  const p = w.player,
    q = mahOf(w),
    [id, line] = ODUL[k.dolu % ODUL.length];
  k.dolu++;
  if (id === "file") p.inv.erzak = Math.min(14, (p.inv.erzak ?? 0) + 5);
  else if (id === "saksi") p.house.box.push("bitki");
  else if (id === "zarf") p.money = r2(p.money + 60);
  else if (id === "mama") {
    p.inv.mama = (p.inv.mama ?? 0) + 5;
    q.besle ??= {};
  } else {
    // one that is still wanting on the shelf; and when nothing is, the envelope again
    const left = TAKIMLAR.flatMap((t) => t.parca.map((_, i): [string, number] => [t.id, i])).filter(([t, i]) => !hasPart(q, t, i));
    if (left.length) {
      const [t, i] = left[Math.floor(hash(w.seed, k.dolu, 9631) * left.length)];
      q.parca[t] = (q.parca[t] ?? 0) | (1 << i);
      p.done.parca = (p.done.parca ?? 0) + 1;
    } else p.money = r2(p.money + 60);
  }
  bump(p, "itibar", 1.5);
  return oranin(w, w.place && /muhtar/i.test(line) ? line.replace(/Muhtarlık bir/, "Mahalle bir").replace("tadından Zeliha Abla", "tadından belli, komşu eli").replace(/Muhtarlık kasasından değil, muhtarın cebinden/, "Kasadan değil, kendi cebimden") : line);
}
function kartMinute(w: World, q: Quarter, m: number): void {
  const p = w.player,
    d = dayOf(m);
  if (todOf(m) < hm(6) || d < 1) return;
  if (q.kart?.d !== d) q.kart = yeni(w, m, q.kart);
  const k = q.kart;
  // two of them are not counted anywhere else: sitting still, and having been at either end
  if (p.seat && SPOTS[p.seat]?.t === "bench" && !w.convo) q.f.bankta = (q.f.bankta ?? 0) + 1;
  const side = disarida(w) ? 0 : p.x < 34 ? 1 : p.x > 86 ? 2 : 0;
  if (side) {
    const v = q.f.uclar ?? 0,
      had = Math.floor(v / 4) === d ? v % 4 : 0;
    if (!(had & side)) {
      q.f.uclar = d * 4 + (had | side);
      if ((had | side) === 3) q.f.ucta = (q.f.ucta ?? 0) + 1;
    }
  }
  for (let i = 0; i < k.l.length; i++) {
    if (k.ok & (1 << i) || nerede(w, k, i) < isOf(k.l[i])[2]) continue;
    k.ok |= 1 << i;
    k.muhur++;
    p.done.muhurlu = (p.done.muhurlu ?? 0) + 1;
    bump(p, "moral", 0.8);
    let line = `Mahalle kartı: ${isOf(k.l[i])[1]} ✓ Mühür ${k.muhur} / ${DOLU}.`;
    if (k.ok === 7) {
      k.tam++;
      bump(p, "itibar", 0.6);
      bump(p, "sosyallik", 0.6);
      line = TAMAM[Math.floor(hash(w.seed, d, 9639) * TAMAM.length)];
    }
    if (k.muhur >= DOLU) {
      k.muhur -= DOLU;
      line = odul(w, k);
    }
    if (!p.sleepUntil) w.toast = { text: line, tick: w.tick };
  }
}

// ---- a parcel ----------------------------------------------------------------------------------------------------------------------------------------------------
/** What somebody would like best, and what they would not know what to do with: theirs for life. */
export const sever = (n: Npc): [number, number] => {
  const a = Math.floor(hash(hashStr(n.id), 9632) * PAKET.length);
  return [a, (a + 1 + Math.floor(hash(hashStr(n.id), 9633) * (PAKET.length - 1))) % PAKET.length];
};
/** What one knows of it by now: 3 loved, 2 liked, 1 did not know what to do with it, 0 never sent. */
export const bilinir = (w: World, id: string, g: string): number => w.player.mah?.f[`hd:${id}:${g}`] ?? 0;
export function yollaWhy(w: World, id: string): string {
  const q = w.player.mah,
    d = dayOf(minuteOf(w));
  if (!who(w, id)) return "adres yok";
  if (q?.yolda?.some((x) => x.who === id && !x.geri)) return "kurye yolda";
  if (d - (q?.f[`hdg:${id}`] ?? -99) < 10) return "daha geçen gün yolladın";
  return "";
}
export function yolla(w: World, id: string, g: string): string {
  const q = mahOf(w),
    p = w.player,
    m = minuteOf(w),
    n = who(w, id),
    x = PAKET.find(([k]) => k === g);
  if (!n || !x || yollaWhy(w, id)) return "";
  if (!fromPurse(w, x[2], "hediye")) return `${x[1]} ${tl(x[2])}. Kurye bekledi, cüzdanına baktı, bekledi.`;
  const tod = todOf(m);
  (q.yolda ??= []).push({ who: id, g, m: tod >= hm(8) && tod < hm(20) ? m + 50 : (dayOf(m) + (tod < hm(8) ? 0 : 1)) * DAY + hm(10) });
  q.f[`hdg:${id}`] = dayOf(m);
  p.done.hediye = (p.done.hediye ?? 0) + 1;
  return KURYE.replace("{n}", n.title);
}
function paketMinute(w: World, q: Quarter, m: number): void {
  for (const x of q.yolda!.filter((z) => m >= z.m)) {
    q.yolda = q.yolda!.filter((z) => z !== x);
    const n = who(w, x.who),
      p = w.player;
    if (!n) continue;
    if (x.geri) {
      // one has come back
      const k = PAKET.find(([id]) => id === x.g)!;
      if (x.g === "lokum") p.hunger = Math.max(0, p.hunger - 12);
      else if (x.g === "cicek") p.house.box.push("bitki");
      p.done.hediyem = (p.done.hediyem ?? 0) + 1;
      bump(p, "moral", 4);
      n.rel.player = clamp((n.rel.player ?? 0) + 2, -100, 100);
      if (!w.paper) w.toast = { text: one(w, KARSILIK).replace("{n}", n.title).replace("{ne}", k[1].toLocaleLowerCase("tr")), tick: w.tick };
      continue;
    }
    const i = PAKET.findIndex(([k]) => k === x.g),
      [best, worst] = sever(n),
      how = i === best ? 3 : i === worst ? 1 : 2;
    q.f[`hd:${x.who}:${x.g}`] = how;
    n.rel.player = clamp((n.rel.player ?? 0) + (how === 3 ? 9 : how === 2 ? 4 : 0.5), -100, 100);
    if (p.love.who === n.id && p.love.stage >= 2) p.love.huzur = clamp(p.love.huzur + (how === 3 ? 6 : how === 2 ? 3 : 0), 0, 100);
    bump(p, "moral", how - 1);
    if (how === 1) p.done.yanlis = (p.done.yanlis ?? 0) + 1;
    if (!w.paper) text(w, n.id, one(w, how === 3 ? CEVAP.bayildi : how === 2 ? CEVAP.iyi : CEVAP.anlamadi), { kind: "bilgi" });
    if (how >= 2 && hash(w.seed, m, hashStr(n.id)) < 0.34) q.yolda!.push({ who: n.id, g: PAKET[Math.floor(hash(w.seed, m, 9634) * PAKET.length)][0], m: m + (4 + Math.floor(hash(w.seed, m, 9635) * 8)) * DAY, geri: 1 });
  }
  if (!q.yolda!.length) delete q.yolda;
}

// ---- stone, paper, scissors ------------------------------------------------------------------------------------------------------------------------------------------
/** What stands in this face when it is about to play a hand: every face says it differently, and always the same. */
export const yuzu = (n: Npc, el: number): number => {
  const turn = Math.floor(hash(hashStr(n.id), 9636) * 6),
    order = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]][turn];
  return order[el];
};
/** What they are going to play in a round, and what their face says of it: three times in four, the truth. */
export function niyet(w: World, at: At): { el: number; yuz: number } {
  const n = who(w, partsOf(at)[1])!,
    s = at.step ?? 0,
    el = Math.floor(hash(w.seed, at.m + s * 7, hashStr(n.id)) * 3),
    lies = hash(w.seed, at.m + s * 7, 9637) < 0.25;
  return { el, yuz: yuzu(n, lies ? (el + 1) % 3 : el) };
}
export const tkmWhy = (w: World, n: Npc): string => ((n.rel.player ?? 0) < 4 ? "tanışmıyorsunuz" : (w.player.mah?.f[`tkm:${n.id}`] ?? -9) === dayOf(minuteOf(w)) ? "bugün oynadınız" : "");
export function tkmBasla(w: World, id: string): void {
  const m = minuteOf(w);
  mahOf(w).f[`tkm:${id}`] = dayOf(m);
  w.convo = null;
  // score: ten for each one of the player's, one for each of theirs
  w.player.career.at = { k: "mah", id: `tkm:${id}`, m, what: "tkm", step: 0, score: 0 };
}
export function tkmView(w: World, at: At): View | null {
  const n = who(w, partsOf(at)[1]);
  if (!n) return null;
  const s = at.step ?? 0,
    score = at.score ?? 0,
    line = (s ? ARA[Math.floor(hash(at.m, s, 9638) * ARA.length)] : ACILIS[Math.floor(hash(at.m, hashStr(n.id)) * ACILIS.length)]).replace("{n}", n.title).replace("{yuz}", YUZ[niyet(w, at).yuz]);
  return { k: "mah", title: `Taş kâğıt makas · ${Math.floor(score / 10)} – ${score % 10}`, who: { name: n.title, look: n.look }, text: line, ways: EL.map((x, i) => ({ id: String(i), label: x })) };
}
export function tkmAct(w: World, at: At, way: number): string {
  const p = w.player,
    n = who(w, partsOf(at)[1]);
  if (!n) {
    p.career.at = null;
    return "";
  }
  const { el } = niyet(w, at),
    won = (way - el + 3) % 3,
    score = (at.score ?? 0) + (won === 1 ? 10 : won === 2 ? 1 : 0),
    said = (won === 1 ? TUR.aldin : won === 2 ? TUR.verdin : TUR.ayni).replace("{ben}", EL[way]).replace("{o}", EL[el].toLocaleLowerCase("tr")).replace("{ben_}", EL[way].toLocaleLowerCase("tr"));
  if (Math.floor(score / 10) < 2 && score % 10 < 2 && (at.step ?? 0) < 8) {
    p.career.at = { ...at, step: (at.step ?? 0) + 1, score };
    return said;
  }
  const mine = Math.floor(score / 10) > score % 10;
  p.career.at = null;
  p.done.tkm = (p.done.tkm ?? 0) + 1;
  n.rel.player = clamp((n.rel.player ?? 0) + (mine ? 2.5 : 3), -100, 100);
  bump(p, "moral", mine ? 3 : 1.5);
  bump(p, "sosyallik", 0.6);
  if (mine) p.done.tkmAldi = (p.done.tkmAldi ?? 0) + 1;
  else if (p.money >= 3) p.money = r2(p.money - 3);
  return `${said} ${one(w, mine ? SON.aldin : SON.verdin).replaceAll("{n}", n.title)}`;
}

// ---- by the clock ---------------------------------------------------------------------------------------------------------------------------------------------------------
export function kartlarMinute(w: World, q: Quarter, m: number): void {
  if (q.yolda) paketMinute(w, q, m);
  if (!w.paper && !["cezaevi", "tutuklu", "asker", "memleket", "nezaret"].includes(w.player.held ?? "")) kartMinute(w, q, m);
}
