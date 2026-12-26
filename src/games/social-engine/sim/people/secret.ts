// What people do not say. Two neighbours stand talking and somebody stands near them, looking the other way: half a sentence is heard, and another
// half on another day, or one walks behind at a distance and sees where somebody goes. Then one knows; and what is known can be kept, said to its
// owner's face, handed to whoever collects such things, or it gets out by itself over a third glass. Its owner may find out who it was.
// A kindness is not written down either: whoever remembers one can be asked for something, and asks back. The words are in world/people/secret.ts.
// It comes after the first screen (core/late.ts).
import type { Career, ConvoOpt, Fame, Npc, World } from "../../core/types.ts";
import { DAY, dayOf, hm, minuteOf } from "../../core/time.ts";
import { priced, tl } from "../../core/money.ts";
import { hash, hashStr, rint2, rnd2 } from "../../core/rng.ts";
import { ANLAT, AGIZ, BENIM, BILIYOR, DUYDU, ISTE, RICASI, SAKLADI, SIRLAR, YUZ, type Sir } from "../../world/people/secret.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { View } from "../work/career.ts";
import type { View as Sheet } from "../money/finance.ts";
import { come, unOf, unQuiet, waysOf } from "../street/fame.ts";
import { rumour } from "./gossip.ts";
import { heart, remember } from "./memory.ts";
import { visible } from "./npc.ts";
import { rentGrace } from "../street/paper.ts";
import { pocket } from "../crime/shade.ts";
import { bump } from "../stats.ts";
import { train } from "../rpg.ts";
import { hold } from "../body/vice.ts";
import { chanceOf, checkLabel } from "./story.ts";
import { clamp, leave, who } from "./told.ts";

type At = NonNullable<Career["at"]>;
const parts = (at: At): [string, string, string] => {
  const [k, a = "", b = ""] = at.id.split(":");
  return [k, a, b];
};
export const sirOf = (id: string): Sir | undefined => SIRLAR.find((s) => s.id === id);
const mine = (un: Fame, id: string): Fame["sir"][number] | undefined => un.sir.find((s) => s.id === id);
export const knownSecrets = (w: World): Fame["sir"] => w.player.un?.sir ?? [];
const like = (n: Npc | undefined, by: number): void => {
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + by, -100, 100);
};

// ---- standing near ------------------------------------------------------------------------------------------------------------------------------
/** Two who stand talking within earshot, one of whom has something that is not said aloud. */
export function overheard(w: World): { a: Npc; b: Npc; s: Sir } | null {
  const p = w.player,
    un = p.un,
    d = dayOf(minuteOf(w));
  if (!un || p.held || p.seat || p.on !== null || w.convo || w.fight || w.chase || p.career.at) return null;
  for (const c of w.chats) {
    const a = who(w, c.a),
      b = who(w, c.b);
    if (!a || !b || !visible(a) || !visible(b)) continue;
    const x = (a.x + b.x) / 2,
      y = (a.y + b.y) / 2,
      far = Math.hypot(x - p.x, y - p.y);
    if (far > 3.4 || far < 0.9) continue;
    for (const n of [a, b]) {
      const s = sirOf(n.id),
        k = mine(un, n.id);
      if (s && k?.st !== 2 && (un.had[`kulak:${n.id}`] ?? -99) < d - 1) return { a: n, b: n === a ? b : a, s };
    }
  }
  return null;
}
/** Four minutes in front of a window: half of it is heard, or the other half; or one has been seen standing there. */
export function listen(w: World): string {
  const q = overheard(w),
    p = w.player,
    un = unOf(w),
    m = minuteOf(w);
  if (!q) return "Laf bitmiş. Kalan bir öksürük.";
  const { a: n, s } = q,
    ok = rnd2(w) < clamp(0.42 + (p.rpg.attr.maske - 3) * 0.07 + (p.rpg.attr.sokak - 3) * 0.05, 0.15, 0.9),
    k = mine(un, s.id);
  // one stands beside these two once
  un.had[`kulak:${n.id}`] = un.had[`kulak:${q.b.id}`] = dayOf(m);
  hold(w, "kulak", 4);
  if (!ok) {
    like(n, -5);
    bump(p, "itibar", -0.6);
    p.house.laf = `${n.title} sustu, sana döndü: "Bir şey mi lazımdı?" Vitrini gösterdin. Vitrin boş.`;
  } else {
    train(w, "sokak", 2);
    if (k) p.house.laf = learnt(un, s, m, "Öbür yarısını da duydun.");
    else {
      un.sir.push({ id: s.id, m, st: 1 });
      p.house.laf = `Yarım duydun: ${s.yarim} ${n.title}. Gerisi başka güne kaldı.`;
    }
  }
  return "";
}
/** Now it is known. */
function learnt(un: Fame, s: Sir, m: number, how: string): string {
  const k = mine(un, s.id);
  if (k) Object.assign(k, { st: 2, m });
  else un.sir.push({ id: s.id, m, st: 2 });
  while (un.sir.length > 14) un.sir.shift();
  return `${how} Artık biliyorsun: ${s.soz}.`;
}
/** Walking behind somebody at a distance: only after something half heard, and never behind whoever one is fond of. */
export function tailWhy(w: World, n: Npc): string {
  const p = w.player,
    un = p.un;
  if (!un || mine(un, n.id)?.st !== 1) return "yok";
  if (p.love.who === n.id || p.love.exes.includes(n.id)) return "Sevdiğinin peşinden gidilmez. Sorulur.";
  if ((un.had[`iz:${n.id}`] ?? -99) === dayOf(minuteOf(w))) return "bugün baktın";
  return "";
}
export function tail(w: World, id: string): string {
  const un = unOf(w),
    n = who(w, id),
    m = minuteOf(w);
  if (!n || tailWhy(w, n)) return "Olmaz.";
  un.had[`iz:${id}`] = dayOf(m);
  Object.assign(un.f, { izS: SIRLAR.findIndex((s) => s.id === id), izM: m, izOk: 0, izSeen: 0 });
  return `${n.title} önde, sen arkada. Dört adım yakın, on adım uzak. Seversen sor; sevmezsen de sor. Ama gidiyorsun.`;
}
function tailMinute(w: World, un: Fame, m: number): void {
  const s = SIRLAR[un.f.izS ?? 0],
    n = who(w, s.id),
    p = w.player,
    stop = (t: string): void => {
      un.f.izM = 0;
      w.toast = { text: t, tick: w.tick };
    };
  if (!n || n.hidden || p.held || w.convo) return stop(n?.hidden ? `${n.title} bir kapıdan girdi, kapı kapandı. Bugünlük bu kadar.` : "Peşini bıraktın.");
  const far = Math.hypot(n.x - p.x, n.y - p.y);
  if (far > 13) return stop(`${n.title} köşeyi döndü; köşe seni beklemedi.`);
  if (far < 3.2) un.f.izSeen = (un.f.izSeen ?? 0) + 1;
  else un.f.izOk = (un.f.izOk ?? 0) + 1;
  if ((un.f.izSeen ?? 0) >= 3) {
    like(n, -9);
    bump(p, "itibar", -1);
    remember(w, n, "dedikodu", -3);
    return stop(`${n.title} durdu, döndü. "Aynı yöne gidiyoruz galiba," dedi. "Üç sokaktır."`);
  }
  if ((un.f.izOk ?? 0) >= 9) {
    un.f.izM = 0;
    train(w, "sokak", 4);
    w.toast = { text: learnt(un, s, m, "Nereye gittiğini, orada ne yaptığını gördün."), tick: w.tick };
    return;
  }
  if (m % 2 === 0) w.toast = { text: far < 4.2 ? "Çok yakınsın. Bir vitrine bak." : far > 10 ? "Uzaklaşıyor." : `Peşindesin · ${un.f.izOk}/9`, tick: w.tick };
}

// ---- what is said about it -----------------------------------------------------------------------------------------------------------------------------
const COLLECT = (id: string): (typeof ANLAT)[number] | undefined => ANLAT.find((q) => q.who === id);
/** What can be said to this one: about what one knows of them, about what one knows of others, and what they could do for one. */
export function secretOptions(w: World, n: Npc): ConvoOpt[] {
  const p = w.player,
    un = p.un,
    o: ConvoOpt[] = [];
  if (!un) return o;
  const k = mine(un, n.id),
    d = dayOf(minuteOf(w));
  if (k?.st === 2 && !k.bilir) {
    o.push({ id: `sir:sakla:${n.id}`, label: YUZ.sakla.label });
    o.push({ id: `sir:iste:${n.id}`, label: `${YUZ.iste.label}  ${checkLabel(p, { attr: "maske", diff: 5 })}` });
  }
  if (k?.st === 1 && !tailWhy(w, n)) o.push({ id: `sir:iz:${n.id}`, label: "(Bırak önden gitsin, uzaktan bak)" });
  const c = COLLECT(n.id),
    other = un.sir.find((s) => s.st === 2 && s.id !== n.id && !s.dedi);
  if (c && other && (un.had.anlat ?? -99) < d - 2) o.push({ id: `sir:anlat:${other.id}`, label: `"Sana bir şey diyeceğim ama…" · ${who(w, other.id)?.title ?? ""}` });
  const q = askable(w, un, n);
  if (q) o.push({ id: `sir:rica:${q.id}`, label: q.label });
  return o;
}
/** What somebody who remembers a kindness could do: one thing at a time, once in a month and a half. */
function askable(w: World, un: Fame, n: Npc): (typeof ISTE)[number] | null {
  const m = minuteOf(w),
    d = dayOf(m);
  if (heart(n, m) < 4 && (n.rel.player ?? 0) < 45) return null;
  if ((un.iste[n.id] ?? -999) > d - 45 || (un.had.iste ?? -99) > d - 5) return null;
  const p = w.player,
    l = ISTE.filter((q) => q.who.includes(n.id) && !(q.id === "kira" && !(p.home.rent > 0 && p.rent.due > m)) && !(q.id === "goz" && p.law.heat < 8) && !(q.id === "referans" && (p.career.job || p.career.seek)) && !(q.id === "sofra" && p.hunger < 25));
  return l.length ? l[Math.floor(hash(w.seed, hashStr(n.id), d) * l.length)] : null;
}
/** Something of all this has been said to somebody. */
export function secretSay(w: World, n: Npc, opt: string): string {
  const [, verb, id] = opt.split(":"),
    p = w.player,
    un = unOf(w),
    m = minuteOf(w),
    d = dayOf(m),
    k = mine(un, id),
    s = sirOf(id);
  if (verb === "rica") {
    const q = ISTE.find((x) => x.id === id);
    if (!q) return "";
    un.iste[n.id] = un.had.iste = d;
    if (rnd2(w) < 0.62) un.ric[n.id] = d + rint2(w, 11, 30);
    if (id === "indirim") un.ind[n.id] = m + 7 * DAY;
    else if (id === "bilet") p.fin.bank += 25;
    else if (id === "kira") rentGrace(w, 10);
    else if (id === "referans") un.f.referans = m + 20 * DAY;
    else if (id === "omuz") p.energy = clamp(p.energy + 22, 0, 100);
    else if (id === "goz") p.law.heat = Math.max(0, p.law.heat - 9);
    else if (id === "sofra") {
      p.hunger = clamp(p.hunger - 55, 0, 100);
      bump(p, "moral", 6);
    } else if (id === "ders") train(w, n.id === "hasan" || n.id === "arif" || n.id === "hikmet" ? "beden" : "zihin", 14);
    like(n, 2);
    return q.said;
  }
  if (verb === "iz") {
    const t = tail(w, n.id);
    return t;
  }
  if (!s || !k) return "";
  if (verb === "sakla") {
    k.bilir = 1;
    const ok = (n.rel.player ?? 0) > -10 && rnd2(w) < 0.5 + (n.rel.player ?? 0) / 120;
    like(n, ok ? 12 : 3);
    bump(p, "maneviyat", 2);
    if (ok) remember(w, n, "sirt", 5);
    return `${s.yuz} ${(ok ? YUZ.sakla.ok : YUZ.sakla.bad)[0]}`;
  }
  if (verb === "iste") {
    k.bilir = 1;
    const ok = rnd2(w) < chanceOf(p, { attr: "maske", diff: 5 });
    bump(p, "maneviyat", -6);
    like(n, -30);
    remember(w, n, "harac", -7);
    if (!ok) {
      bump(p, "itibar", -3);
      return YUZ.iste.bad[0];
    }
    const sum = 40 + s.agir * 45;
    return `${YUZ.iste.ok[0]} ${tl(sum)}${pocket(w, sum)}.`;
  }
  // handed on to whoever collects such things
  const c = COLLECT(n.id)!;
  k.dedi = m;
  un.had.anlat = d;
  bump(p, "maneviyat", -3 - s.agir);
  like(n, 6);
  spread(w, s, n.id);
  if (c.verir === "para") return `${priced(c.soz)} ${tl(18 + s.agir * 14)}${pocket(w, 18 + s.agir * 14)}.`;
  if (c.verir === "iyilik") {
    p.law.racon = clamp(p.law.racon + 2, 0, 100);
    remember(w, n, "yardim", 5);
    return c.soz;
  }
  const left = SIRLAR.filter((q) => q.id !== n.id && !mine(un, q.id) && who(w, q.id));
  if (!left.length) return `${c.soz} Ama anlattığını sen de biliyordun.`;
  const q = left[Math.floor(rnd2(w) * left.length)];
  un.sir.push({ id: q.id, m, st: 2 });
  return `${c.soz} ${q.soz.charAt(0).toLocaleUpperCase("tr") + q.soz.slice(1)} anlattı.`;
}
/** It goes round; and its owner may work out where it began. */
function spread(w: World, s: Sir, by: string): void {
  const un = unOf(w),
    m = minuteOf(w),
    k = mine(un, s.id);
  rumour(w, `sir:${s.id}`, s.id, s.duyul, s.iyi ? 5 : -2 - s.agir, [by]);
  if (k) k.dedi = m;
  if (rnd2(w) < 0.5 - (w.player.rpg.attr.maske - 3) * 0.05) un.ric[`duydu:${s.id}`] = dayOf(m) + rint2(w, 5, 12);
}

// ---- something comes of it ------------------------------------------------------------------------------------------------------------------------------
/** Whether somebody could know something of the player that is better not said aloud. */
function ofMine(w: World): (typeof BENIM)[number] | null {
  const p = w.player,
    l = BENIM.filter(({ id }) => (id === "sabika" ? p.law.sabika > 0 : id === "huy" ? Object.values(p.body.dep).some((v) => v >= 40) : id === "kutu" ? (p.golge?.kirli ?? 0) > 400 : id === "kibrit" ? !!p.un?.kibrit && p.love.stage >= 3 : id === "borc" ? !!p.golge?.sabri || !!p.huy?.borc : p.crew.hands.length > 0));
  return l.length ? l[Math.floor(hash(w.seed, dayOf(minuteOf(w)), 9101) * l.length)] : null;
}
function taleOf(at: At): Tale | undefined {
  const [k, , b] = parts(at);
  return k === "agiz" ? AGIZ : k === "duydu" ? DUYDU : k === "biliyor" ? BILIYOR : k === "ricasi" ? RICASI.find((t) => t.id === b) : undefined;
}
function fill(w: World, at: At, t: string): string {
  const [k, a, b] = parts(at),
    s = sirOf(a),
    ben = BENIM.find((q) => q.id === b);
  return priced(t).replaceAll("{kim}", who(w, b)?.title ?? "Biri").replaceAll("{soz}", s?.soz ?? "").replaceAll("{benim}", (ben?.soz ?? "").replace(/^./, (c) => c.toLocaleUpperCase("tr"))).replaceAll("{ad}", who(w, k === "agiz" ? b : a)?.title ?? "Biri");
}
const HEAD: Record<string, string> = { agiz: "Dilinin ucunda", duydu: "Yolda", ricasi: "Bir rica", biliyor: "Biri biliyor" };
export function secretView(w: World): View | null {
  const at = w.player.career.at!,
    [k, a, b] = parts(at),
    t = taleOf(at),
    n = who(w, k === "agiz" ? b : a);
  if (!t || !n) return null;
  return { k: "un", title: HEAD[k], who: { name: n.title, look: n.look }, text: fill(w, at, t.text), ways: waysOf(w.player, t.ways, (x) => fill(w, at, x)) };
}
export const secretOwn = (at: At): boolean => parts(at)[0] === "duydu";
export function secretAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    un = unOf(w),
    at = p.career.at!,
    [k, a, b] = parts(at),
    t = taleOf(at),
    q = t?.ways[Number(id)],
    n = who(w, k === "agiz" ? b : a);
  if (!t || !q) return "";
  const said = fill(w, at, ok ? q[2] : (q[4] ?? q[2]));
  p.career.at = null;
  const more = leave(w, (ok ? q[3] : q[5]) ?? "", n, (word) => {
    const s = sirOf(a);
    if (word === "kacti" && s) spread(w, s, b);
    else if (word === "odendi" && n) {
      un.iste[a] = -999;
      remember(w, n, "yardim", 5);
    } else if (word === "borclu") un.ric[a] = dayOf(minuteOf(w)) + rint2(w, 14, 30);
  });
  return [said, more].filter(Boolean).join(" ");
}

// ---- the clock ----------------------------------------------------------------------------------------------------------------------------------------------
export function secretMinute(w: World, un: Fame, m: number, tod: number): void {
  if (tod !== hm(20, 5) || !unQuiet(w)) return;
  const d = dayOf(m);
  for (const k in un.ric) if (un.ric[k] <= d) {
    delete un.ric[k];
    const [verb, id] = k.split(":");
    if (verb === "duydu") {
      const s = mine(un, id);
      if (!who(w, id) || !s) continue;
      s.bilir = 1;
      return come(w, `duydu:${id}`, "duydu", m, true);
    }
    if (!who(w, k)) continue;
    const l = RICASI.filter((t) => un.had[`ric:${t.id}`] === undefined),
      t = (l.length ? l : RICASI)[Math.floor(rnd2(w) * (l.length || RICASI.length))];
    un.had[`ric:${t.id}`] = d;
    return come(w, `ricasi:${k}:${t.id}`, t.id, m);
  }
  if (m < un.next) return;
  // a third glass, with somebody across the table
  const know = un.sir.filter((s) => s.st === 2 && !s.dedi && who(w, s.id));
  if (know.length && (w.player.body.alkol > 20 || dowNight(d)) && d - (un.had.agiz ?? -99) > 24 && rnd2(w) < (w.player.body.alkol > 20 ? 0.5 : 0.16)) {
    const s = know[Math.floor(rnd2(w) * know.length)],
      with_ = w.npcs.filter((n) => n.id !== s.id && (n.rel.player ?? 0) >= 18);
    if (with_.length) {
      un.had.agiz = d;
      un.next = m + rint2(w, 3, 6) * DAY;
      return come(w, `agiz:${s.id}:${with_[Math.floor(rnd2(w) * with_.length)].id}`, "agiz", m);
    }
  }
  const b = ofMine(w);
  if (b && d - (un.had.biliyor ?? -99) > 60 && rnd2(w) < 0.05) {
    const l = w.npcs.filter((n) => (n.rel.player ?? 0) >= 12 && n.id !== w.player.love.who && n.job?.route !== "devriye");
    if (l.length) {
      un.had.biliyor = d;
      un.next = m + rint2(w, 3, 6) * DAY;
      return come(w, `biliyor:${l[Math.floor(rnd2(w) * l.length)].id}:${b.id}`, "biliyor", m);
    }
  }
  // somebody whose secret is kept lets it be felt
  const kept = un.sir.find((s) => s.st === 2 && s.bilir && !s.dedi && m - s.m > 30 * DAY && (un.had[`sakla:${s.id}`] ?? -999) < d - 90);
  if (kept && rnd2(w) < 0.2) {
    const n = who(w, kept.id);
    un.had[`sakla:${kept.id}`] = d;
    if (!n) return;
    like(n, 5);
    bump(w.player, "moral", 3);
    w.toast = { text: SAKLADI[Math.floor(rnd2(w) * SAKLADI.length)].replaceAll("{ad}", n.title), tick: w.tick };
  }
}
const dowNight = (d: number): boolean => [4, 5].includes((d + 1) % 7);
/** Every minute, while one walks behind somebody. */
export function secretStep(w: World, m: number): void {
  const un = w.player.un;
  if (un?.f.izM) tailMinute(w, un, m);
}

// ---- the page of what one knows ---------------------------------------------------------------------------------------------------------------------------
export const SECRETS = new Set(["sir"]);
export function secretSheet(w: World): Sheet {
  const un = unOf(w),
    m = minuteOf(w),
    d = dayOf(m),
    half = un.sir.filter((s) => s.st === 1),
    full = un.sir.filter((s) => s.st === 2).reverse(),
    kind = w.npcs.filter((n) => askable(w, un, n)).sort((a, b) => heart(b, m) - heart(a, m)).slice(0, 5),
    soon = Object.keys(un.ric).filter((k) => !k.includes(":") && who(w, k));
  return {
    title: "Bildiklerin", sub: full.length ? `${full.length} sır · söylenmeyen şey yer tutmaz, ağırlık yapar.` : "Kimsenin söylemediğini kimse söylemedi sana.",
    lines: [],
    groups: [
      ...full.map((s) => ({ title: who(w, s.id)?.title ?? "", note: `${sirOf(s.id)!.soz.replace(/^./, (c) => c.toLocaleUpperCase("tr"))} biliyorsun.${s.dedi ? " Söyledin; dolaşıyor." : s.bilir ? " O da biliyor bildiğini." : ""}`, actions: [] })),
      ...(half.length ? [{ title: "Yarım kalanlar", note: "Aynı kişiyi başkasıyla konuşurken bir daha duy, ya da konuşup \"önden gitsin\" de, uzaktan bak.", lines: half.map((s): [string, string] => [who(w, s.id)?.title ?? "", sirOf(s.id)!.yarim]), actions: [] }] : []),
      ...(kind.length ? [{ title: "Bir şey istesen kırmaz", note: "Yazılmamış borçlar. Konuşurken sorulur; ayda bir, azar azar.", lines: kind.map((n): [string, string] => [n.title, askable(w, un, n)!.label]), actions: [] }] : []),
      ...(soon.length ? [{ title: "Senden isteyecek", lines: soon.map((k): [string, string] => [who(w, k)!.title, un.ric[k] - d <= 3 ? "bugünlerde" : "yakında"]), actions: [] }] : []),
      { title: "Nasıl duyulur", note: "Sokakta iki kişi konuşurken yakınlarında dur; düğme \"Kulak ver\" olur. Çok yaklaşma, çok durma. Berber Cemil, Müzeyyen Teyze, Şükran Hanım, İsmet Bey ve Sedat Reis duyduğunu almaya hep hazırdır; verdiklerinin bir karşılığı, bir de sahibi var.", actions: [] },
    ],
  };
}
