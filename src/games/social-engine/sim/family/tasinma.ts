// Moving house to another quarter. A contract is signed at the agent's or at the paper on a door; the lorry comes the next morning at nine. Whoever is
// there carries, says goodbye and rides along; for whoever is not, it is done without them, and a box falls. What comes along and what stays behind is
// in docs/social-engine/YOL_HARITASI.md, 7. Where a home is, everybody else asks world/map.ts: homeOfTier; this is the only place that changes it.
import type { Npc, World } from "../../core/types.ts";
import { DAY, dayOf, hm, minuteOf } from "../../core/time.ts";
import { hash } from "../../core/rng.ts";
import { q25, r2, tl } from "../../core/money.ts";
import { level } from "../../core/prices.ts";
import { dative } from "../../core/suffix.ts";
import { FIRST, buildingById, evlerOf, homeOfTier, isKnown, venueAt } from "../../world/district.ts";
import { SEMTLER, kapilarOf, semtinden, kayitOf, semtAdi, semtte } from "../../world/areas/index.ts";
import { ilOf, ilceOf, yolu } from "../../world/turkiye.ts";
import { PALET, TASIN } from "../../world/money/varsova.ts";
import { ES, KAPI, KIRIK, SOZ, VEDA, YALNIZ, YENI, type Sahne, type Yol } from "../../world/family/tasinma.ts";
import { postOf } from "../../world/work/jobs.ts";
import { hiddenJob } from "../../world/kisi.ts";
import { rentLevel } from "../money/prices.ts";
import { fromPurse } from "../money/estate.ts";
import type { Group } from "../money/finance.ts";
import { kontratEngeli, odaAdi, plKira, sinirOtesi } from "../money/varsova.ts";
import { burasi, evSemti, evdenUzak, ulkesi, yerles } from "../yer.ts";
import { UYKU } from "../gecis.ts";
import { hold } from "../body/vice.ts";
import { bump } from "../stats.ts";
import { chanceOf } from "../people/story.ts";
import { till } from "../people/npc.ts";
import { hasNumber, text } from "../phone.ts";
import { onPayroll, resign, type View, type WayOut } from "../work/career.ts";
import { packUp, unpackAll, FURN } from "./house.ts";
import { RENTALS } from "./life.ts";

const clamp = (v: number, lo = 0, hi = 100): number => Math.max(lo, Math.min(hi, v));
/** What the rooms of a size are called away from Daramcık, where none of them looks at this sea. */
const BOY_TR = ["Bodrum kat stüdyo", "Giriş kat 1+1", "Ferah 2+1", "Geniş 3+1", "Arka sokakta 2+1"];
const BOY = (tier: number, semt: string): string => (ulkesi(semt) === "pl" ? odaAdi(semt, tier) : BOY_TR[tier]);
/** The lorry: within one district, across the city, from one city to another. */
const KAMYON = [300, 450, 1800];
const kat = (id: string): number => (ilceOf(kayitOf(id)?.ilce ?? "")?.kira ?? 1) * (kayitOf(id)?.kat ?? 1);
/** What rooms of a size are let for in a quarter now, under a new contract. */
export const kirasi = (w: World, tier: number, semt: string): number => (ulkesi(semt) === "pl" ? plKira(w, tier, semt) : semt === FIRST && level() === 1 ? RENTALS[tier].rent : q25(RENTALS[tier].rent * kat(semt) * (level() === 1 ? 1 : rentLevel(w))));
const yol = (a: string, b: string): { dk: number; uzak: boolean } => yolu(kayitOf(a)!.ilce, kayitOf(b)!.ilce);
const nakliye = (w: World, to: string): number => {
  const y = yol(evSemti(w), to);
  return KAMYON[y.uzak ? 2 : y.dk <= 12 ? 0 : 1];
};
export const evAdi = (tier: number, semt: string): string => evlerOf(semt)[tier] ?? evlerOf(semt)[3];

/** Where one may look for rooms: the quarters one has been to, and home. */
const adaylar = (w: World): string[] => SEMTLER.map((s) => s.id).filter((id) => id !== evSemti(w) && isKnown(id) && (id === FIRST || (w.player.done[`semt:${id}`] ?? 0) > 0));
function engel(w: World): string {
  const p = w.player;
  if (p.tasin) return "bir taşınma zaten sırada";
  if (p.rent.owed) return "önce kira borcun";
  if (p.service.st === "gorevde" || p.service.st === "sevk") return "askerlik dururken olmaz";
  if (p.house.work) return "ustalar içeride";
  return "";
}
/** What a contract in the other country asks for besides; between two quarters of one's own, nothing. */
const yabanci = (w: World, id: string, tier?: number): string => (ulkesi(id) === "pl" || ulkesi(evSemti(w)) !== ulkesi(id) ? kontratEngeli(w, id, tier) : "");
/** What is paid at the signing: a deposit, the agent, and the lorry when there is one. */
const pesin = (w: World, tier: number, semt: string): number => r2(kirasi(w, tier, semt) * (onPayroll(w.player) ? 1.5 : 2) + (semt === evSemti(w) ? 0 : nakliye(w, semt)));
/** The other quarters on the agent's page: what rooms cost there, how far one's work is from it, and what the lorry takes. */
export function tasinmaGruplari(w: World, only?: string): Group[] {
  const why = engel(w);
  return adaylar(w).filter((id) => !only || id === only).map((id): Group => {
    const job = w.player.career.job && postOf(w.player.career.job.post),
      k = kat(id),
      semt = job?.semt ?? FIRST,
      far = job ? (yol(id, semt).uzak ? `işin (${job.name}) başka şehirde kalır, ayrılırsın` : id === semt ? "işine yürürsün" : `işin yolda ${yol(id, semt).dk} dakika`) : "";
    const sinir = ulkesi(id) !== ulkesi(evSemti(w));
    return {
      title: `${semtAdi(id)} · kiralık`,
      note: ulkesi(id) === "pl" || sinir ? `${ulkesi(id) === "pl" ? `${TASIN.not} ` : ""}${sinir ? `${TASIN.sinir} Palet ${tl(PALET)}.` : `Kamyonet ${tl(nakliye(w, id))}, ertesi sabah dokuzda kapında. Peşin yazan: depozito, komisyon ve kamyonet.`}${far ? ` ${far.replace(/^./, (c) => c.toLocaleUpperCase("tr"))}.` : ""}` : `${ilceOf(kayitOf(id)!.ilce)!.ad}, ${ilOf(kayitOf(id)!.ilce)!.ad}. Kiralar Daramcık'ın ${k.toFixed(2).replace(".", ",")} katı${far ? `; ${far}` : ""}. Kamyonet ${tl(nakliye(w, id))}, ertesi sabah dokuzda kapında. Eşyan gelir; dükkânın, okulun, tayfan ve dostların yerinde kalır.`,
      lines: RENTALS.map((_, i): [string, string] => [`${BOY(i, id)} · ${evAdi(i, id)}`, `${tl(kirasi(w, i, id))}/ay`]),
      actions: RENTALS.map((_, i) => ({ id: `tasin:${i}:${id}`, label: `${BOY(i, id)} · ${ulkesi(id) === ulkesi(evSemti(w)) ? `peşin ${tl(pesin(w, i, id))}` : semtte(id)}`, off: why || yabanci(w, id, i) || undefined })),
    };
  });
}
/** Other rooms in the quarter one lives in, when that is not Daramcık: across the stairs, and so on the same day, as Nevzat does it at home. */
export function burada(w: World): Group[] {
  const h = w.player.home,
    id = h.semt;
  if (!id || id !== burasi(w)) return [];
  return [{
    title: `${semtAdi(id)} · oturduğun yer`, note: "Aynı semtte ev değiştirmek kamyonet istemez; bir kira depozito, bir kira komisyon.",
    lines: RENTALS.map((_, i): [string, string] => [`${BOY(i, id)} · ${evAdi(i, id)}${h.tier === i ? " · oturduğun" : ""}`, `${tl(kirasi(w, i, id))}/ay`]),
    actions: RENTALS.map((_, i) => ({ id: `tasin:${i}:${id}`, label: `${BOY(i, id)} tut · peşin ${tl(pesin(w, i, id))}`, off: h.tier === i ? "buradasın" : engel(w) || yabanci(w, id, i) || undefined })),
  }];
}
export function ayniSemt(w: World, tier: number): string {
  const p = w.player,
    id = evSemti(w),
    why = engel(w) || yabanci(w, id, tier);
  if (!RENTALS[tier] || p.home.tier === tier) return "Zaten orada oturuyorsun.";
  if (why) return `Olmaz: ${why}.`;
  const rent = kirasi(w, tier, id),
    down = rent * (onPayroll(p) ? 1.5 : 2);
  if (!fromPurse(w, down, "taşınma")) return `Depozito ve komisyon ${tl(down)} tutuyor.`;
  packUp(w);
  p.home = { kind: "kira", tier, rent, prop: null, since: minuteOf(w), semt: id };
  const es = p.love.stage >= 4 && p.love.who ? w.npcs.find((n) => n.id === p.love.who) : undefined;
  if (es) es.home = homeOfTier(tier);
  bump(p, "moral", tier >= 2 ? 6 : 1);
  return `${BOY(tier, id)} tutuldu: ${evAdi(tier, id)}. Aylık kira ${tl(rent)}; ${tl(down)} ödedin. Kutular elden taşındı, kapıdan kapıya.`;
}
/** Sign for rooms in another quarter: deposit, commission and the lorry are paid now, the move is tomorrow. */
export function kontrat(w: World, tier: number, semt: string, mulk = ""): string {
  const p = w.player,
    m = minuteOf(w),
    why = engel(w);
  if (!RENTALS[tier] || !isKnown(semt) || semt === evSemti(w)) return "Öyle bir ilan yok.";
  if (why) return `Olmaz: ${why}.`;
  const dis = yabanci(w, semt, mulk ? undefined : tier);
  if (dis) return `Olmaz: ${dis}.`;
  if (ulkesi(semt) !== ulkesi(evSemti(w))) return sinirOtesi(w, tier, semt, mulk ? 0 : kirasi(w, tier, semt), mulk);
  const es = p.love.stage >= 4 && p.love.who ? w.npcs.find((n) => n.id === p.love.who) : undefined;
  if (es && p.love.huzur < 35) {
    p.love.huzur = clamp(p.love.huzur - 3);
    return ES.hayir.replace("{n}", es.title);
  }
  const rent = mulk ? 0 : kirasi(w, tier, semt),
    kamyon = nakliye(w, semt),
    all = r2(rent * (onPayroll(p) ? 1.5 : 2) + kamyon);
  if (!fromPurse(w, all, "taşınma")) return `Depozito, komisyon ve kamyonet ${tl(all)} tutuyor.`;
  p.tasin = { to: semt, tier, rent, at: (dayOf(m) + 1) * DAY + hm(9), ...(mulk ? { mulk } : {}) };
  return `${semtte(semt)} ${evAdi(tier, semt)} senin${rent ? `. Aylık kira ${tl(rent)}` : ""}; ${rent ? "depozito, komisyon ve kamyonete" : "kamyonete"} ${tl(all)} verdin. Satılmış Usta yarın dokuzda ${semtte(evSemti(w))}ki kapında; evde ol, yoksa sensiz taşır.${es ? ES.evet.replace("{n}", es.title) : ""}`;
}

// ---- the day itself --------------------------------------------------------------------------------------------------------------------------
/** Before one's own door, on the map one is on. */
export const evOnu = (w: World): { x: number; y: number } => (([x, y]) => ({ x, y }))(door(w));
const door = (w: World): [number, number] => {
  const d = buildingById(homeOfTier(w.player.home.tier)).door!.out;
  return [d[0] + 0.5, d[1] + 0.5];
};
/** Whoever comes down to the lorry: of those who are about, the one that is fondest. */
const dost = (w: World): Npc | undefined =>
  w.npcs.filter((n) => (n.area ?? FIRST) === burasi(w) && n.hidden !== "away" && n.id !== w.player.love.who && (n.rel.player ?? 0) >= 14).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))[0];
/** Whoever looks down the stairs of the new house. */
const komsu = (w: World): Npc | undefined => {
  const ev = homeOfTier(w.player.home.tier),
    l = w.npcs.filter((n) => (n.area ?? FIRST) === burasi(w) && n.hidden !== "away" && n.id !== w.player.love.who);
  return l.find((n) => n.home === ev && (n.rel.player ?? 0) < 14) ?? l.find((n) => n.home === ev) ?? l[0];
};
function sahne(w: World): { s: Sahne; n?: Npc } {
  const at = w.player.career.at!,
    n = w.npcs.find((q) => q.id === at.what),
    pick = (l: Sahne[]): Sahne => l[Math.floor(hash(w.seed, w.player.tasin!.at, l.length) * l.length)];
  return at.id === "veda" ? { s: pick(VEDA), n } : at.id === "yeni" ? { s: pick(YENI), n } : { s: KAPI };
}
const doldur = (w: World, t: string, n?: Npc): string => t.replaceAll("{n}", n?.title ?? "Bir komşu").replaceAll("{dk}", String(yol(evSemti(w), w.player.tasin!.to).dk)).replaceAll("{yer}", semtAdi(w.player.tasin!.to));
export function tasinView(w: World): View {
  const { s, n } = sahne(w),
    p = w.player;
  return {
    k: "tasin", title: s.ad, who: n ? { name: n.title, look: n.look } : { name: "Satılmış Usta", look: { skin: 2, hair: 1, style: 1, top: 8, bottom: 0, build: 2, extra: 1 + 128 } }, text: doldur(w, s.text, n),
    ways: s.ways.map(([label, check], i): WayOut => ({ id: String(i), label: doldur(w, label, n), ...(check ? { check, chance: chanceOf(p, { attr: check[0], diff: check[1] }) } : {}) })),
  };
}
/** One thing out of the boxes that did not live through it. */
function kir(w: World): string {
  const h = w.player.house;
  if (!h.box.length) return "";
  const i = Math.floor(hash(w.seed, minuteOf(w), 7711) * h.box.length),
    [k] = h.box.splice(i, 1);
  h.rev++;
  return FURN[k]?.name.toLocaleLowerCase("tr") ?? "";
}
function etki(w: World, fx: string, n?: Npc): string {
  const p = w.player;
  let more = "";
  for (const q of fx.split(" ")) {
    const v = Number(q.slice(1));
    if (!v) continue;
    if (q[0] === "m") bump(p, "moral", v);
    else if (q[0] === "i") bump(p, "itibar", v);
    else if (q[0] === "e") p.energy = clamp(p.energy + v, 4);
    else if (q[0] === "p") fromPurse(w, Math.min(-v, r2(p.money + p.fin.bank)), "taşınma");
    else if (q[0] === "r" && n) n.rel.player = clamp((n.rel.player ?? 0) + v, -100);
    else if (q[0] === "k") {
      packUp(w);
      const ne = kir(w);
      if (ne) more = ` Kırılan: ${ne}.`;
    } else if (q[0] === "u") unpackAll(w);
    else if (q[0] === "s" && n) p.tasin!.soz = n.id;
  }
  return more;
}
/** The boxes are in the lorry: from here on the home is the new one. */
export function evDegis(w: World): void {
  const p = w.player,
    t = p.tasin!,
    old = evSemti(w),
    es = p.love.stage >= 4 && p.love.who ? w.npcs.find((n) => n.id === p.love.who) : undefined;
  if (p.house.items.length) packUp(w);
  Object.assign(p.house, { faults: [], work: null, look: {}, dirt: 0, bag: null, folk: undefined, sokak: undefined });
  p.home = { kind: t.mulk ? "mulk" : "kira", tier: t.tier, rent: t.rent, prop: t.mulk ?? null, since: minuteOf(w), ...(t.to === FIRST ? {} : { semt: t.to }) };
  p.done.tasindi = (p.done.tasindi ?? 0) + 1;
  if (t.soz) Object.assign(p.done, { "tasin:soz": minuteOf(w) + 14 * DAY });
  yerles(w);
  if (es) esle(w, es, t.to);
  if (p.career.job && yol(t.to, postOf(p.career.job.post).semt ?? FIRST).uzak) text(w, "isyeri", resign(w));
  w.feed.push({ m: minuteOf(w), text: `${p.name} ${semtte(old)}ki evinden çıktı; ${dative(semtAdi(t.to))} taşınıyor.` });
}
/** One's husband or wife comes along, and goes to the old post by the stop from then on. */
export function esle(w: World, n: Npc, to: string): void {
  if (n.hidden !== "away") Object.assign(n, { hidden: null, path: [], pi: 0, goal: null });
  if (to === FIRST) delete n.area;
  else n.area = to;
  n.home = homeOfTier(w.player.home.tier);
  n.hidden = burasi(w) === to ? n.home : "away";
  if (n.hidden === "away") n.act = till("away", UYKU);
  else n.act = till("rest", minuteOf(w) + 5);
  // the post is where it was; one goes there from the stop, and is not seen at it
  const k = kapilarOf(to).find((q) => q.tur === "durak") ?? kapilarOf(to)[0];
  if (to === semtinden(n.id)) {
    if (n.isi) n.job = n.isi;
    delete n.isi;
  } else if (n.job && k) {
    n.isi ??= n.job;
    n.job = hiddenJob(n.isi.label, [Math.floor(k.x), Math.floor(k.y)], "disarida", n.isi.start ?? hm(9), n.isi.end ?? hm(18), n.isi.days);
  }
}
function yola(w: World): void {
  const p = w.player,
    t = p.tasin!,
    m = minuteOf(w),
    nerden = evSemti(w),
    dk = yol(nerden, t.to).dk + 25;
  evDegis(w);
  t.adim = 1;
  p.routine.on = false;
  hold(w, "yolda", dk);
  w.yolda = { to: t.to, how: "kamyon", at: m + dk, kapi: 0, nerden };
}
export function tasinAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    at = p.career.at!,
    { s, n } = sahne(w),
    [, , said, fx, saidNot, fxNot]: Yol = s.ways[Number(id)] ?? s.ways[0],
    words = doldur(w, ok ? said : (saidNot ?? said), n);
  p.career.at = null;
  const more = etki(w, ok ? fx : (fxNot ?? fx), n);
  if (at.id === "kapi") {
    const d = dost(w);
    if (d) p.career.at = { k: "tasin", id: "veda", m: minuteOf(w), what: d.id };
    else yola(w);
    return words + more;
  }
  if (at.id === "veda") {
    yola(w);
    return words;
  }
  if (n) p.met[n.id] ??= { n: 1, day: dayOf(minuteOf(w)), facts: 0, small: -1, news: -1 };
  delete p.tasin;
  return words;
}
/** It was done without them. */
function yalniz(w: World): void {
  const t = w.player.tasin!;
  packUp(w);
  const ne = w.player.house.box.length > 1 ? kir(w) : "";
  evDegis(w);
  text(w, "nakliye", YALNIZ.replace("{yer}", semtte(t.to)).replace("{kirik}", ne ? KIRIK.replace("{ne}", ne) : ""));
  delete w.player.tasin;
}
export function tasinMinute(w: World, m: number): void {
  const p = w.player,
    t = p.tasin;
  if (p.done["tasin:soz"] && m >= p.done["tasin:soz"]) sozTut(w);
  if (!t || m < t.at) return;
  if (t.adim === 1) {
    // out of the lorry, at the new door
    if (w.yolda || p.held || p.career.at || w.convo || w.fight) return;
    if (burasi(w) !== t.to) return void delete p.tasin;
    const [x, y] = door(w);
    Object.assign(p, { x, y, mx: 0, my: 0 });
    const n = komsu(w);
    p.career.at = { k: "tasin", id: "yeni", m, ...(n ? { what: n.id } : {}) };
    return;
  }
  const [x, y] = door(w),
    evde = !evdenUzak(w) && (venueAt(p.x, p.y)?.id === homeOfTier(p.home.tier) || Math.hypot(p.x - x, p.y - y) < 7);
  if (evde && !p.held && p.sleepUntil > m) p.sleepUntil = m; // the horn is louder than any clock
  if (evde && !p.held && !p.sleepUntil && !w.convo && !w.fight && !w.chase && !p.career.at) p.career.at = { k: "tasin", id: "kapi", m };
  else if (m >= t.at + 180) yalniz(w);
}
/** "I shall come next week": somebody has counted. */
function sozTut(w: World): void {
  const p = w.player;
  delete p.done["tasin:soz"];
  if (!evdenUzak(w) && burasi(w) !== FIRST) {
    const n = w.npcs.filter((q) => !q.area && (q.rel.player ?? 0) >= 14).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))[0];
    if (n) {
      n.rel.player = clamp((n.rel.player ?? 0) - 6, -100);
      if (hasNumber(w, n.id)) text(w, n.id, SOZ);
    }
  }
}
