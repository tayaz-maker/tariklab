// The water, the fair, the snow. How far one swims, a buoy at a time; a towel, and what the sun makes of it; what lies at the foot of the tower, with somebody
// on the rock who holds a rope, because nobody goes down alone; three rowing boats; two weeks of lamps on the market place; and what is thrown when it has
// snowed. Whatever could end badly is asked about first or ends with a wet jacket. Its words are in world/play/su.ts. It comes after the first screen
// (core/late.ts).
import type { Career, Kid, Npc, World } from "../../core/types.ts";
import { DAY, dateOf, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, rint2, rnd2 } from "../../core/rng.ts";
import { isWinter } from "../../core/season.ts";
import { dative } from "../../core/suffix.ts";
import { tl } from "../../core/money.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { Sahne } from "../../world/play/oyun.ts";
import { BULUNAN, DALIS, HAVLU, KAR, LUNA, SANDAL, YUZUK, YUZUS, YUZ_SOZ } from "../../world/play/su.ts";
import type { Group, View as Sheet } from "../money/finance.ts";
import { hemen } from "../people/cakisma.ts";
import { duy } from "../body/duygu.ts";
import { fromPurse } from "../money/estate.ts";
import { korkut } from "../body/heves.ts";
import { sandalAyi } from "./gezi.ts";
import { isRaining, visible } from "../people/npc.ts";
import { disOf } from "./oyun.ts";
import { BUCKET } from "../player.ts";
import { train } from "../rpg.ts";
import { dalgali, inSeason, swim } from "./sea.ts";
import { bump, unwind } from "../stats.ts";
import { chanceOf } from "../people/story.ts";
import { clamp, leave, who } from "../people/told.ts";
import { hold } from "../body/vice.ts";

type At = NonNullable<Career["at"]>;
type Ask = (id: string, what: string, own?: boolean) => void;
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, minuteOf(w), k) * l.length)];
const at = (m: number, a: number, b: number): boolean => todOf(m) >= a && todOf(m) < b;
/** Whoever is near enough to be spoken of by name. */
const yanda = (w: World, r = 6): Npc | undefined => w.npcs.filter((n) => visible(n) && Math.hypot(n.x - w.player.x, n.y - w.player.y) < r).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))[0];

// ---- how far ----------------------------------------------------------------------------------------------------------------------------------------------------------------
/** How well the arms know it, from nought to eight. */
export const yuzucu = (w: World): number => clamp(Math.floor((w.player.done.deniz ?? 0) / 3), 0, 6) + (w.player.rpg.attr.beden >= 7 ? 1 : 0);
export const yuzSans = (w: World, zor: number): number => clamp(0.66 + (yuzucu(w) - zor * 1.1) * 0.08 + ((w.player.govde?.kon ?? 12) - 12) * 0.002, 0.12, 0.95);
const uzak = (w: World): (typeof YUZUS)[number] => YUZUS[Math.min(YUZUS.length - 1, w.player.dis?.yuz ?? 0)];
/** Under the steps and on the warm stones beside them: what is added to the page of sim/play/sea.ts. */
export function suGrup(w: World): Group[] {
  const p = w.player,
    m = minuteOf(w),
    d = p.dis,
    day = dayOf(m),
    q = uzak(w),
    bad = dalgali(w, m) ? "dalga var" : !at(m, hm(6), hm(21)) ? "karanlık" : p.body.alkol >= 10 ? "ayık gir" : p.done.denizDay === day ? "bugün yüzdün" : p.energy < 24 ? "kolun yok" : p.stats.saglik < 35 ? "önce iyileş" : "",
    sun = !at(m, hm(9, 30), hm(18, 30)) ? "güneş yok" : isRaining(w, m) ? "yağmur" : (d?.f.gunesGun === day ? (d.f.gunesN ?? 0) : 0) >= 2 ? "yeter" : "";
  return !inSeason(m) ? [] : [
    { title: "Nereye kadar", note: (d?.yuz ?? 0) >= YUZUS.length ? YUZ_SOZ.son : `Sırada: ${q.ad}, ${q.m} metre.`, actions: [
      { id: "kulac", label: `${q.ad} · ${q.m} m`, ...(bad ? { off: bad } : {}) }, { id: "kulaczar", label: `Zarla geç · 🎲 %${Math.round(yuzSans(w, q.zor) * 100)}`, ...(bad ? { off: bad } : {}) },
    ] },
    { title: "Havlu", note: HAVLU.not, actions: [
      { id: "havlu", label: "Ser, uzan · 1 saat", ...(sun ? { off: sun } : {}) },
      { id: "krem", label: (d?.f.krem ?? 0) > 0 ? `Kremlen, uzan · kremin ${d!.f.krem} kere yeter` : `Krem al, kremlen, uzan · ${tl(HAVLU.krem)}`, ...(sun ? { off: sun } : (d?.f.krem ?? 0) > 0 || p.money + p.fin.bank >= HAVLU.krem ? {} : { off: "yetmiyor" }) },
    ] },
  ];
}
export function suPress(w: World, id: string): string {
  const p = w.player,
    d = disOf(w),
    m = minuteOf(w),
    day = dayOf(m),
    [k, v] = id.split(":");
  if (k === "kulac" || k === "kulaczar") {
    const q = uzak(w);
    if (!inSeason(m) || dalgali(w, m) || p.done.denizDay === day || p.energy < 24 || p.body.alkol >= 10 || !at(m, hm(6), hm(21))) return "Bugün olmaz.";
    const ok = v === undefined ? rnd2(w) < yuzSans(w, q.zor) : Number(v) >= 0.62;
    swim(w, Math.round(18 + q.m / 9));
    if (p.govde) p.govde.kon = clamp(p.govde.kon + 1.6, 0, 100);
    if (!ok) return `${one(w, YUZ_SOZ.olmadi, 9901)}`;
    train(w, "beden", 5);
    train(w, "irade", 3);
    duy(w, "denizde");
    if (d.yuz >= YUZUS.length) return q.oldu;
    d.yuz++;
    p.done.yuzdu = q.m;
    bump(p, "moral", 4);
    if (d.yuz < YUZUS.length) return q.oldu;
    bump(p, "taninirlik", 3);
    bump(p, "itibar", 2);
    return `${q.oldu} ${YUZ_SOZ.son}`;
  }
  // ---- a towel ----
  if (!inSeason(m) || !at(m, hm(9, 30), hm(18, 30)) || isRaining(w, m)) return "Güneş yok.";
  const n = d.f.gunesGun === day ? (d.f.gunesN ?? 0) + 1 : 1,
    cream = k === "krem";
  if (n > 2) return "Yeter; sen de taş da.";
  if (cream) {
    if (!(d.f.krem > 0)) {
      if (!fromPurse(w, HAVLU.krem, "sağlık")) return `Krem ${tl(HAVLU.krem)}.`;
      d.f.krem = 5;
    }
    d.f.krem--;
  }
  d.f.gunesGun = day;
  d.f.gunesN = n;
  p.done.gunes = (p.done.gunes ?? 0) + 1;
  unwind(p, day);
  p.energy = Math.min(100, p.energy + 4);
  bump(p, "moral", n === 1 ? 4 : 1.5);
  hold(w, "deniz", 60);
  // between eleven and four the second hour is always one too many, and the first one now and then
  const burnt = !cream && (d.f.yanik ?? 0) < m && at(m, hm(10, 30), hm(16)) && (n > 1 || hash(w.seed, day, 9903) < 0.3);
  if (!burnt) return cream ? HAVLU.kremli : one(w, HAVLU.iyi, 9905);
  d.f.yanik = m + 2 * DAY;
  bump(p, "saglik", -2.5);
  duy(w, "yandin");
  return `${HAVLU.yandi}${p.govde?.dovme.length ? ` ${HAVLU.dovme}` : ""}`;
}

// ---- what lies under it -------------------------------------------------------------------------------------------------------------------------------------------------------
export function dalisGrup(w: World): Group[] {
  const p = w.player,
    m = minuteOf(w),
    d = p.dis,
    off = d?.f.dalis === dayOf(m) ? "bugün daldın" : dalgali(w, m) ? "dalga var" : p.body.alkol >= 5 ? "ayık gel" : p.energy < 30 ? "nefesin yok" : p.stats.saglik < 45 ? "önce iyileş" : p.hunger < 12 ? "tok karnına olmaz" : p.money + p.fin.bank < 6 ? "yetmiyor" : "";
  return !inSeason(m) || !at(m, hm(10), hm(18)) ? [] : [{ title: DALIS.ad, note: `${DALIS.not} ${DALIS.kural}`, lines: p.done.dalis ? [["Bulduğun", `${p.done.dalis} şey`]] : [], actions: [{ id: "dalis", label: `Maskeyi tak, dal · ${tl(6)}`, ...(off ? { off } : {}) }] }];
}
export function dalisBasla(w: World, ask: Ask): string {
  const p = w.player,
    d = disOf(w),
    m = minuteOf(w);
  if (d.f.dalis === dayOf(m) || dalgali(w, m) || p.body.alkol >= 5 || p.energy < 30 || !inSeason(m) || !fromPurse(w, 6, "eğlence")) return "Bugün olmaz.";
  d.f.dalis = dayOf(m);
  ask("dalis:0", "deniz", true);
  return "";
}
const DERIN: [string, number][] = [["beden", 4], ["irade", 5], ["irade", 7]];
export function dalisTale(derin: number): Tale {
  return {
    id: "dalis", text: DALIS.soru[derin],
    ways: [
      ...(derin < 2 ? [["Biraz daha in", DERIN[derin], "", "", "", ""]] : [["Elini uzat, al", DERIN[2], "", "", "", ""]]),
      ["Elindekiyle çık", null, "", ""],
    ],
  } as unknown as Tale;
}
/** What is there at that depth: the likelier the deeper it lies, and never the same twice in a row. */
export function bulunan(w: World, derin: number): (typeof BULUNAN)[number] {
  const l = BULUNAN.filter((q) => q.en <= derin && q.id !== BULUNAN[w.player.dis?.f.bulduS ?? -1]?.id && !((q.id === "yuzuk" || q.id === "saat" || q.id === "tas") && w.player.done[`bul_${q.id}`])),
    sum = l.reduce((s, q) => s + 1 + q.en * 1.4, 0);
  let r = hash(w.seed, minuteOf(w), 9907) * sum;
  return l.find((q) => (r -= 1 + q.en * 1.4) <= 0) ?? l[0];
}
/** Whose it may have been: somebody who was young that year. */
export const yuzukKimin = (w: World): Npc | undefined => ["muzeyyen", "feride", "sukran", "gulsum", "nuri"].map((id) => who(w, id)).find((n) => !!n && n.hidden !== "away");
export function dalisAct(w: World, derin: number, way: number, ok: boolean, ask: Ask): string {
  const p = w.player,
    d = disOf(w),
    deeper = way === 0;
  if (deeper && ok && derin < 2) {
    p.energy = Math.max(4, p.energy - 5);
    train(w, DERIN[derin][0] as "beden", 4);
    ask(`dalis:${derin + 1}`, "deniz", true);
    return "";
  }
  p.energy = Math.max(4, p.energy - 9);
  p.hunger = Math.min(100, p.hunger + 6);
  p.done.denizDay = dayOf(minuteOf(w));
  unwind(p, dayOf(minuteOf(w)));
  hold(w, "deniz", 40);
  if (deeper && !ok) {
    bump(p, "saglik", -4);
    bump(p, "moral", -2);
    if (derin >= 1) korkut(w, "deniz", 34);
    return DALIS.cekti;
  }
  // brought up from as deep as one has been, or a step deeper for whoever has reached for it
  const q = bulunan(w, deeper ? 2 : derin);
  d.f.bulduS = BULUNAN.indexOf(q);
  p.done.dalis = (p.done.dalis ?? 0) + 1;
  p.done[`bul_${q.id}`] = (p.done[`bul_${q.id}`] ?? 0) + 1;
  duy(w, "denizde");
  bump(p, "moral", 2 + derin);
  if (q.id === "yuzuk") {
    const n = yuzukKimin(w);
    if (n) {
      ask(`yuzuk:${n.id}`, "deniz", true);
      return "";
    }
  }
  const got = leave(w, q.fx, undefined, () => undefined);
  if (q.id === "saat") {
    const n = who(w, "halil");
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + 14, -100, 100);
  }
  return `${one(w, DALIS.cikti, 9909)} ${q.t}${got ? ` ${got}` : ""}`;
}
const ONAD = (t: string): string => t.split(" ")[0];
export function yuzukTale(w: World, id: string): Tale | undefined {
  const n = who(w, id);
  if (!n) return undefined;
  return { id: "yuzuk", text: YUZUK.soru.replaceAll("{ad}", ONAD(n.title)).replaceAll("{n}", n.title), ways: YUZUK.yol.map(([a, b, fx]) => [a.replace("{n}'ye", dative(n.title)).replaceAll("{n}", n.title), null, b.replaceAll("{n}", n.title), fx]) } as unknown as Tale;
}

// ---- a boat for an hour ----------------------------------------------------------------------------------------------------------------------------------------------------------
export function sandalSheet(w: World): Sheet {
  const p = w.player,
    m = minuteOf(w),
    d = p.dis,
    day = dayOf(m),
    shut = !sandalAyi(m) ? SANDAL.kapali : !at(m, hm(9), hm(20, 30)) ? "Dursun gitmiş; sandallar bağlı, laf yarım." : dalgali(w, m) ? SANDAL.dalga : "",
    poor = p.money + p.fin.bank < SANDAL.tl ? "yetmiyor" : p.energy < 20 ? "kolun yok" : p.body.alkol >= 20 ? "ayık gel" : "",
    had = d?.f.sandal === day ? "bugün çıktın" : "";
  return {
    title: SANDAL.ad, sub: SANDAL.alt, closed: shut || undefined, lines: [],
    groups: shut ? [] : [
      { title: "Sandal", note: `Saati ${tl(SANDAL.tl)}. Biriyle çıkacaksan önce ona sor: sokakta, ya da telefonda.`, actions: [
        { id: "kurek", label: `Kürek çek · 1 saat · ${tl(SANDAL.tl)}`, ...(had || poor ? { off: had || poor } : {}) }, { id: "kurekzar", label: "Bakmadan çek, akıntı bilir", ...(had || poor ? { off: had || poor } : {}) },
        { id: "acik", label: `Açığa çık, misina at · 2 saat · ${tl(SANDAL.tl)}`, ...(had || poor ? { off: had || poor } : p.fish >= BUCKET ? { off: "kovan dolu" } : {}) },
      ] },
    ],
  };
}
export function sandalPress(w: World, id: string, ask: Ask): string {
  const p = w.player,
    d = disOf(w),
    m = minuteOf(w),
    day = dayOf(m),
    [k, v] = id.split(":");
  if (d.f.sandal === day || !sandalAyi(m) || dalgali(w, m) || p.energy < 20 || p.body.alkol >= 20 || !fromPurse(w, SANDAL.tl, "eğlence")) return "Dursun başını salladı: \"Bugün olmaz.\"";
  d.f.sandal = day;
  p.done.kurek = (p.done.kurek ?? 0) + 1;
  unwind(p, day);
  duy(w, "denizde");
  if (k === "acik") {
    const n = Math.min(BUCKET - p.fish, rint2(w, 3, 6) + (p.done.balikKitap ? 1 : 0));
    p.fish += Math.max(0, n);
    p.done.tuttu = (p.done.tuttu ?? 0) + n;
    p.energy = Math.max(4, p.energy - 12);
    train(w, "irade", 5);
    bump(p, "moral", 4);
    if (hash(w.seed, day, 9911) < 0.16) {
      ask("firtina", "deniz", true);
      return "";
    }
    hold(w, "deniz", 120);
    return `${one(w, SANDAL.acik, 9913)} Kovada ${p.fish} balık.`;
  }
  const s = v === undefined ? 0.35 + hash(w.seed, m, 9915) * 0.45 : Number(v);
  p.energy = Math.max(4, p.energy - 13);
  p.hunger = Math.min(100, p.hunger + 8);
  train(w, "beden", 5 + s * 3);
  bump(p, "guc", 0.4);
  if (p.govde) p.govde.kon = clamp(p.govde.kon + 1 + s, 0, 100);
  bump(p, "moral", 3 + s * 2);
  hold(w, "deniz", 60);
  return `${one(w, SANDAL.kurek, 9917)} ${s >= 0.7 ? SANDAL.iyi : s < 0.35 ? SANDAL.kotu : ""}`.trim();
}

// ---- two weeks of lamps --------------------------------------------------------------------------------------------------------------------------------------------------------------
export const lunaGunu = (m: number): boolean => {
  const { mo, d } = dateOf(m);
  return (mo === 7 && d >= 20) || (mo === 8 && d <= 5);
};
const cocukYas = (k: Kid, m: number): number => (m - k.born) / (365 * DAY);
export const lunaCocuk = (w: World): Kid | undefined => w.player.love.kids.filter((k) => cocukYas(k, minuteOf(w)) >= 3 && cocukYas(k, minuteOf(w)) < 14).sort((a, b) => a.nese - b.nese)[0];
/** Whoever has come along or stands about: the one who is closest to one's heart first. */
const yaninda = (w: World): Npc | undefined => {
  const p = w.player,
    l = w.npcs.filter((n) => visible(n) && n.age >= 16 && Math.hypot(n.x - p.x, n.y - p.y) < 7);
  return l.find((n) => n.id === p.love.who && p.love.stage >= 1) ?? l.filter((n) => (n.rel.player ?? 0) >= 20).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))[0];
};
export function lunaSheet(w: World): Sheet {
  const p = w.player,
    m = minuteOf(w),
    d = p.dis,
    day = dayOf(m),
    rain = isRaining(w, m),
    open = lunaGunu(m) && at(m, hm(18), hm(24)),
    n = yaninda(w),
    c = lunaCocuk(w),
    all = p.money + p.fin.bank,
    off = (k: keyof typeof LUNA.tl): { off?: string } => (d?.f[`luna:${k}`] === day ? { off: "bu akşam bindin" } : all < LUNA.tl[k] ? { off: "yetmiyor" } : {});
  return {
    title: LUNA.ad, sub: LUNA.alt, closed: !lunaGunu(m) ? "Yazın gelir" : !open ? LUNA.kapali : rain ? LUNA.yagmur : undefined, lines: n ? [["Yanında", n.title]] : [],
    groups: !open || rain ? [] : [
      { title: "Bin", actions: [
        { id: "donme", label: `Dönme dolap · ${tl(LUNA.tl.donme)}`, ...off("donme") }, { id: "carpisan", label: `Çarpışan araba · ${tl(LUNA.tl.carpisan)}`, ...off("carpisan") }, { id: "tunel", label: `Korku tüneli · ${tl(LUNA.tl.tunel)}`, ...off("tunel") },
      ] },
      { title: LUNA.balon, note: "Altı balon, bir tüfek; namlusu biraz sola bakıyor.", actions: [{ id: "balon", label: `Nişan al · ${tl(LUNA.tl.balon)}`, ...off("balon") }] },
      { title: "Ye", actions: [{ id: "seker", label: `Pamuk şeker · ${tl(LUNA.tl.seker)}`, ...off("seker") }] },
      ...(c ? [{ title: c.name, note: "Kolunu çekiştiriyor. Uzun zamandır çekiştiriyormuş.", actions: [{ id: "cocuk", label: `${c.name} binsin · ${tl(12)}`, ...(d?.f["luna:cocuk"] === day ? { off: "bu akşam bindi" } : all < 12 ? { off: "yetmiyor" } : {}) }] }] : []),
    ],
  };
}
export function lunaPress(w: World, id: string, ask: Ask): string {
  const p = w.player,
    d = disOf(w),
    m = minuteOf(w),
    day = dayOf(m),
    [k, v] = id.split(":"),
    key = `luna:${k}`,
    n = yaninda(w),
    love = !!n && p.love.who === n.id && p.love.stage >= 1;
  if (!lunaGunu(m) || isRaining(w, m) || d.f[key] === day) return "";
  if (!fromPurse(w, k === "cocuk" ? 12 : (LUNA.tl[k as keyof typeof LUNA.tl] ?? 5), "eğlence")) return "Bilet jetonla, jeton parayla.";
  d.f[key] = day;
  p.done.luna = (p.done.luna ?? 0) + 1;
  unwind(p, day);
  bump(p, "sosyallik", 0.5);
  if (k === "cocuk") {
    const c = lunaCocuk(w);
    if (!c) return "";
    c.nese = clamp(c.nese + 14, 0, 100);
    c.rel = clamp(c.rel + 5, 0, 100);
    bump(p, "moral", 6);
    duy(w, "lunada");
    return one(w, LUNA.cocuk, 9919).replaceAll("{c}", c.name);
  }
  if (k === "seker") {
    p.hunger = Math.max(0, p.hunger - 6);
    bump(p, "moral", 2);
    return one(w, LUNA.seker, 9921);
  }
  if (k === "balon") {
    const s = v === undefined ? 0.3 + hash(w.seed, m, 9923) * 0.4 : Number(v),
      g = s >= 0.78 ? 2 : s >= 0.5 ? 1 : 0;
    bump(p, "moral", 1.5 + g * 1.5);
    d.f.ayi = Math.max(d.f.ayi ?? 0, g);
    p.done.balon = Math.max(p.done.balon ?? 0, Math.round(s * 100));
    if (g === 2 && n) {
      n.rel.player = clamp((n.rel.player ?? 0) + 4, -100, 100);
      return `${LUNA.odul[2][1]} ${n.title} "bunu ben taşırım" dedi. Taşıdı. Üç adım.`;
    }
    return LUNA.odul[g][1];
  }
  if (k === "carpisan") {
    if (!n) {
      bump(p, "moral", 3);
      return "Kimse yoktu tanıdık; tanımadığın on bir kişiyle çarpıştın. Artık tanışıyorsunuz.";
    }
    ask(`carpan:${n.id}`, "luna", true);
    return "";
  }
  bump(p, "moral", 4);
  duy(w, "lunada");
  if (n) {
    n.rel.player = clamp((n.rel.player ?? 0) + (love ? 4 : 2.5), -100, 100);
    if (love) p.love.huzur = clamp(p.love.huzur + 6, 0, 100);
    if (love) duy(w, "bulusma", n.title);
    return (k === "tunel" ? LUNA.tunelIki : one(w, LUNA.donmeIki, 9925)).replaceAll("{n}", n.title);
  }
  return one(w, k === "tunel" ? LUNA.tunel : LUNA.donme, 9927);
}

// ---- when it has snowed ----------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Where the man of snow stands: at the edge of the middle of the square. */
export const ADAM = { x: 28.4, y: 16.2 };
export function karSheet(w: World): Sheet {
  const p = w.player,
    m = minuteOf(w),
    d = p.dis,
    day = dayOf(m),
    n = yanda(w, 9),
    cold = (p.cold ?? 0) >= 60 ? "donuyorsun" : p.energy < 10 ? "yorgunsun" : "";
  return {
    title: KAR.ad, sub: KAR.alt, closed: isWinter(m) ? undefined : "Kar kalktı", lines: d?.kar ? [["Kardan adam", `${Math.max(1, day - dayOf(d.kar.m))} gündür ayakta`]] : [],
    groups: !isWinter(m) ? [] : [{ title: "Eldivenler", actions: [
      { id: "adam", label: "Kardan adam yap · 40 dk", ...(d?.kar ? { off: "meydanda biri var" } : cold ? { off: cold } : {}) },
      { id: "topu", label: n ? `Kartopu: ${n.title}` : "Kartopu at", ...(!n ? { off: "kimse yok" } : d?.f.topu === day ? { off: "bugünlük ateşkes" } : cold ? { off: cold } : {}) },
      { id: "kizak", label: "Leğenle kay · yarım saat", ...(d?.f.kizak === day ? { off: "leğen sırada" } : cold ? { off: cold } : {}) },
    ] }],
  };
}
export function karPress(w: World, id: string, ask: Ask): string {
  const p = w.player,
    d = disOf(w),
    m = minuteOf(w),
    day = dayOf(m);
  if (!isWinter(m) || p.energy < 10) return "";
  if (id === "adam") {
    if (d.kar) return "";
    d.kar = { m, k: Math.floor(hash(w.seed, day, 9929) * KAR.adam.length) };
    p.done.kardan = (p.done.kardan ?? 0) + 1;
    p.energy = Math.max(4, p.energy - 7);
    bump(p, "moral", 5);
    bump(p, "itibar", 0.8);
    unwind(p, day);
    duy(w, "karda");
    // whoever has something at hand for it brings it
    for (const n of w.npcs.filter((q) => visible(q) && Math.hypot(q.x - p.x, q.y - p.y) < 10).slice(0, 4)) n.rel.player = clamp((n.rel.player ?? 0) + 1.5, -100, 100);
    hold(w, "kar", 40);
    if (hemen(w, "adam", 20)) {
      // there is some snow left (sim/people/cakisma.ts)
      p.house.laf = KAR.adam[d.kar.k];
      return "";
    }
    return KAR.adam[d.kar.k];
  }
  if (id === "kizak") {
    if (d.f.kizak === day) return "";
    d.f.kizak = day;
    p.done.kizak = (p.done.kizak ?? 0) + 1;
    p.energy = Math.max(4, p.energy - 6);
    bump(p, "moral", 5);
    unwind(p, day);
    duy(w, "karda");
    hold(w, "kar", 30);
    return one(w, KAR.kizak, 9931);
  }
  const n = yanda(w, 9);
  if (!n || d.f.topu === day) return "Kimse yok; kar var.";
  d.f.topu = day;
  p.done.kartopu = (p.done.kartopu ?? 0) + 1;
  ask(`top:${n.id}`, "kar", true);
  return "";
}

// ---- what is asked on the way ------------------------------------------------------------------------------------------------------------------------------------------------------------
export function suTale(w: World, q: At): Tale | undefined {
  const [k, a] = q.id.split(":"),
    s: Sahne | undefined = k === "firtina" ? SANDAL.firtina : k === "carpan" ? LUNA.carpan : k === "top" ? KAR.top : undefined;
  if (k === "dalis") return dalisTale(Number(a));
  if (k === "yuzuk") return yuzukTale(w, a);
  return s ? ({ id: s.id, text: s.t, ways: s.ways } as Tale) : undefined;
}
export function suAct(w: World, q: At, way: number, ok: boolean, ask: Ask): string {
  const [k, a] = q.id.split(":"),
    p = w.player;
  if (k === "dalis") return dalisAct(w, Number(a), way, ok, ask);
  const t = suTale(w, q)!,
    x = t.ways[way],
    n = a ? who(w, a) : undefined,
    good = ok || !x[4],
    got = leave(w, good ? x[3] : (x[5] ?? ""), n, (word) => {
      if (word === "bos") p.fish = 0;
      else if (word === "kork") korkut(w, "deniz", 46);
    });
  if (k === "yuzuk" && way === 0 && n) {
    n.rel.player = clamp((n.rel.player ?? 0) + 18, -100, 100);
    duy(w, "verdin", n.title);
  }
  if (k === "firtina") hold(w, "deniz", 90);
  else if (k === "carpan") duy(w, "lunada");
  else if (k === "top") {
    duy(w, "karda");
    hold(w, "kar", 20);
  }
  return `${good ? x[2] : x[4]!}${got ? ` ${got}` : ""}`.replaceAll("{n}", n?.title ?? "Biri");
}
/** Every five minutes: a back that remembers yesterday, and a man of snow that has had enough. */
export function suMinute(w: World, m: number): void {
  const p = w.player,
    d = p.dis;
  if (!d) return;
  if (d.kar && (!isWinter(m) || m - d.kar.m > (5 + hash(w.seed, d.kar.m, 9933) * 6) * DAY)) {
    const gone = isWinter(m) ? KAR.bozuk[Math.floor(hash(w.seed, d.kar.m, 9935) * KAR.bozuk.length)] : KAR.eridi;
    d.kar = null;
    w.feed.push({ m, text: gone });
  }
  if ((d.f.yanik ?? 0) > m && todOf(m) === hm(11, 30) && !p.held && !p.sleepUntil) {
    bump(p, "moral", -2);
    p.energy = Math.max(4, p.energy - 5);
    w.toast = { text: one(w, HAVLU.aci, 9937), tick: w.tick };
  }
}
/** For the dice of a way whose odds are not in the tale (sim/play/dis.ts). */
export const suSans = (w: World, k: string, a: number, way: number): number | undefined => (k === "dalis" && way === 0 ? clamp(chanceOf(w.player, { attr: DERIN[a][0] as "beden", diff: DERIN[a][1] }) + ((w.player.govde?.kon ?? 12) - 12) * 0.003 + yuzucu(w) * 0.012, 0.06, 0.96) : undefined);
