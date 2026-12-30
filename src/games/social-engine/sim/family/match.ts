// "Kibrit": a face and three lines, twice a week; one strikes the match or leaves it in the box. Two things are written, one evening is spent, and
// it turns out who it was: somebody one would like to see again, somebody with a folder, somebody whose oil rig stands on our own pier, or the
// neighbour from the next street behind a made-up name. Whoever has somebody at home may be shown their own picture. The words are in
// world/family/match.ts. It comes after the first screen (core/late.ts).
import type { Career, Fame, Look, Npc, World } from "../../core/types.ts";
import { DAY, dayOf, hm, minuteOf } from "../../core/time.ts";
import { dahi } from "../../core/suffix.ts";
import { priced } from "../../core/money.ts";
import { hash, hashStr, rint2, rnd2 } from "../../core/rng.ts";
import { ADAYLAR, KOMSU_CIKTI, KOMSU_YOL, TAKMA, YAKALANDI, YAZ, type Aday } from "../../world/family/match.ts";
import type { View } from "../work/career.ts";
import { come, unOf, unQuiet, waysOf } from "../street/fame.ts";
import { text } from "../phone.ts";
import { bump } from "../stats.ts";
import { chanceOf } from "../people/story.ts";
import { clamp, leave, who } from "../people/told.ts";

type At = NonNullable<Career["at"]>;
type Box = NonNullable<Fame["kibrit"]>;
const adayOf = (id: string): Aday | undefined => ADAYLAR.find((a) => a.id === id);
/** Their picture: always the same for the same one. */
export function matchLook(w: World, id: string): Look {
  const a = adayOf(id),
    n = who(w, id);
  if (n) return n.look;
  const r = (j: number, z: number): number => Math.floor(hash(w.seed, hashStr(id), j) * z);
  return { skin: r(1, 4), hair: (a?.yas ?? 30) > 48 ? 6 : r(2, 6), style: a?.e ? [0, 5, 1][r(3, 3)] : [3, 6, 8][r(3, 3)], top: r(4, 13), bottom: r(5, 3), build: r(6, 2), extra: a?.e ? (r(7, 3) === 0 ? 2 : 0) : 1 << 20 };
}
/** Whoever is on the card just now. */
export function onCard(w: World): { id: string; ad: string; yas: number; satir: [string, string, string]; look: Look } | null {
  const b = w.player.un?.kibrit;
  if (!b?.bu) return null;
  const a = adayOf(b.bu);
  if (a) return { id: a.id, ad: a.ad, yas: a.yas, satir: a.satir, look: matchLook(w, a.id) };
  const n = who(w, b.bu),
    h = hashStr(b.bu);
  return n ? { id: n.id, ad: TAKMA[h % TAKMA.length], yas: n.age, satir: ["Fotoğraf koymadım; koyan pişman.", ["Vapuru kaçırmayı severim.", "Çayı demli, insanı açık severim.", "Pazardan torbayla değil, hikâyeyle dönerim."][h % 3], "Aradığım: aynı sokağa bakan biri."], look: { ...n.look, top: (n.look.top + 5) % 13 } } : null;
}
export const joined = (w: World): boolean => !!w.player.un?.kibrit;
export function join(w: World): string {
  const un = unOf(w),
    m = minuteOf(w);
  un.kibrit = { ad: TAKMA[Math.floor(rnd2(w) * TAKMA.length)], kim: 0, bu: "", m, st: 0, step: 0, iyi: 0, soz: [], had: {}, next: m };
  deal(w, un.kibrit, m);
  return `Kaydoldun. Adın "${un.kibrit.ad}". Üç satır istedi; üçünü de sildin, üçünü de yeniden yazdın.`;
}
export function quit(w: World): string {
  const un = unOf(w);
  delete un.kibrit;
  return "Sildin. Kutu kapandı; içinde kaç çöp kaldığını söylemedi.";
}
export function show(w: World, kim: number): string {
  const b = w.player.un?.kibrit;
  if (!b) return "";
  b.kim = kim as 0 | 1 | 2;
  if (b.st === 0) deal(w, b, minuteOf(w));
  return "";
}
/** Somebody single in the street, of about one's own age, who might well be behind a name. */
function hiding(w: World, b: Box): Npc | undefined {
  const p = w.player;
  return w.npcs.find((n) => n.age >= 24 && Math.abs(n.age - p.bio.age) < 14 && !b.had[n.id] && n.id !== p.love.who && !p.love.exes.includes(n.id) && (n.rel.player ?? 0) > -10 && SINGLE.has(n.id) && hash(w.seed, hashStr(n.id), 9201) < 0.5);
}
const SINGLE = new Set(["aylin", "burak", "nazli", "deniz", "cansu", "ozan", "songul", "ferhat"]);
/** The next card. */
function deal(w: World, b: Box, m: number): void {
  const p = w.player,
    fits = (a: Aday): boolean => !(b.kim === 1 && a.e) && !(b.kim === 2 && !a.e) && Math.abs(a.yas - Math.max(26, p.bio.age)) < 26,
    left = ADAYLAR.filter((a) => fits(a) && b.had[a.id] === undefined),
    old = ADAYLAR.filter((a) => fits(a) && (b.had[a.id] ?? 0) < dayOf(m) - 200),
    n = Object.keys(b.had).length % 4 === 3 ? hiding(w, b) : undefined,
    l = left.length ? left : old;
  Object.assign(b, { st: 0, step: 0, iyi: 0, soz: [], m });
  b.bu = n ? n.id : l.length ? l[Math.floor(rnd2(w) * l.length)].id : "";
}
/** Struck, or left in the box. */
export function strike(w: World, yes: boolean): string {
  const b = w.player.un?.kibrit,
    m = minuteOf(w),
    c = onCard(w);
  if (!b || !c || b.st) return "";
  b.had[c.id] = dayOf(m);
  if (yes && rnd2(w) < 0.35 + w.player.stats.sosyallik / 250 + (w.player.closet.kir < 40 ? 0.1 : 0) + w.player.stats.taninirlik / 500) {
    b.st = 1;
    b.m = m;
    return dahi(`Yandı. ${c.ad} da çakmış. İlk sözü kimin yazacağı belli olmadı, sen belli et.`);
  }
  b.bu = "";
  b.next = m + rint2(w, 2, 4) * DAY;
  return yes ? "Çaktın. Bir süre baktın; yanmadı. Kibrit böyle, bazen nemlidir." : "Kutuda kaldı.";
}
/** Something is written: twice, and then it is an evening or it is not. */
export function write(w: World, i: number): string {
  const p = w.player,
    b = p.un?.kibrit,
    m = minuteOf(w),
    q = YAZ[i],
    c = onCard(w);
  if (!b || !c || b.st !== 1 || !q || b.soz.some(([j]) => j === i)) return "";
  if (dayOf(m) === (p.un!.had.yazdi ?? -1)) return "Bugün yazdın. İki kere yazan, bir kere daha bekler.";
  p.un!.had.yazdi = dayOf(m);
  const ok = rnd2(w) < chanceOf(p, { attr: q[1], diff: 4 + b.step });
  b.soz.push([i, ok ? q[2] : q[3]]);
  b.step++;
  if (ok) b.iyi++;
  if (b.step < 2) return "";
  if (!b.iyi) {
    b.bu = "";
    b.next = m + rint2(w, 3, 5) * DAY;
    b.soz = [];
    b.st = 0;
    return `${c.ad} eşleşmeyi kaldırdı. Kibarca; yani sessizce.`;
  }
  b.st = 2;
  b.m = (dayOf(m) + 1 + Math.floor(rnd2(w) * 2)) * DAY + hm(18, 45);
  return `"Bir çay içelim mi?" İkiniz de aynı anda yazdınız. ${dayOf(b.m) - dayOf(m) === 1 ? "Yarın" : "Öbür gün"} akşam yedide.`;
}

// ---- the evening ----------------------------------------------------------------------------------------------------------------------------------------
export function matchView(w: World): View | null {
  const p = w.player,
    at = p.career.at!,
    [k, a] = at.id.split(":");
  if (k === "yakalandi") {
    const es = who(w, p.love.who ?? "");
    return es ? { k: "un", title: "Ekranda sen", who: { name: es.title, look: es.look }, text: YAKALANDI.text.replaceAll("{es}", es.title), ways: waysOf(p, YAKALANDI.ways, (t) => t) } : null;
  }
  if (k === "komsu") {
    const n = who(w, a);
    return n ? { k: "un", title: "Kibrit", who: { name: n.title, look: n.look }, text: KOMSU_CIKTI.replace("{takma}", TAKMA[hashStr(a) % TAKMA.length]).replaceAll("{ad}", n.title), ways: waysOf(p, KOMSU_YOL, (t) => t) } : null;
  }
  const q = adayOf(a);
  return q ? { k: "un", title: `Kibrit · ${q.ad}`, who: { name: q.ad, look: matchLook(w, a) }, text: priced(q.bulus), ways: waysOf(p, q.ways, priced) } : null;
}
export function matchAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    at = p.career.at as At,
    [k, a] = at.id.split(":"),
    un = unOf(w),
    b = un.kibrit,
    m = minuteOf(w),
    l = k === "yakalandi" ? YAKALANDI.ways : k === "komsu" ? KOMSU_YOL : (adayOf(a)?.ways ?? []),
    q = l[Number(id)];
  if (!q) return "";
  p.career.at = null;
  const more = leave(w, (ok ? q[3] : q[5]) ?? "", who(w, a), (word) => {
    if (word.startsWith("huzur")) p.love.huzur = clamp(p.love.huzur + Number(word.slice(5)), 0, 100);
    else if (word === "uyar") bump(p, "itibar", 0.5);
    else if (word === "iyi" && b) {
      b.had[`iyi:${a}`] = dayOf(m);
      un.f.iyiN = (un.f.iyiN ?? 0) + 1;
      bump(p, "sosyallik", 3);
    }
  });
  if (b && k !== "yakalandi") Object.assign(b, { bu: "", st: 0, step: 0, iyi: 0, soz: [], next: m + rint2(w, 4, 8) * DAY });
  if (k === "yakalandi" && Number(id) === 0) delete un.kibrit;
  p.done.kibrit = (p.done.kibrit ?? 0) + 1;
  return [priced(ok ? q[2] : (q[4] ?? q[2])), more].filter(Boolean).join(" ");
}
export function matchMinute(w: World, un: Fame, m: number, tod: number): void {
  const b = un.kibrit,
    p = w.player;
  if (!b) return;
  if (b.st === 2 && m >= b.m) {
    if (m > b.m + 150) {
      // one has stood somebody up
      b.bu = "";
      b.st = 0;
      b.next = m + 5 * DAY;
      bump(p, "moral", -2);
      text(w, "balkon", "Kibrit: Biri bir saat bekledi, sonra çayını tek başına ödedi.", { kind: "bilgi" });
      return;
    }
    if (unQuiet(w)) return come(w, `${adayOf(b.bu) ? "kibrit" : "komsu"}:${b.bu}`, "bulus", m, true);
    return;
  }
  if (tod === hm(12, 15) && !b.bu && m >= b.next) deal(w, b, m);
  // what became of them, a month and a half on
  if (tod === hm(12, 30)) for (const k in b.had) if (k.startsWith("iyi:") && dayOf(m) - b.had[k] === 45) {
    const a = adayOf(k.slice(4));
    if (a?.son) text(w, "balkon", a.son, { kind: "bilgi" });
  }
  // a cousin who is in it too
  if (tod === hm(21, 15) && p.love.stage >= 3 && who(w, p.love.who ?? "") && unQuiet(w) && dayOf(m) - (un.had.yakalandi ?? -99) > 40 && rnd2(w) < 0.07) {
    un.had.yakalandi = dayOf(m);
    come(w, "yakalandi:", "yakalandi", m, true);
  }
}
