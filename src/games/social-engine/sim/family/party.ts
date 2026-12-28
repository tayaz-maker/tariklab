// An evening at one's own place: who comes, what is on the table, what is played; then three or four moments, and a staircase with an opinion. And once in
// six weeks, of a Sunday, three chairs before the Martı block, on which a tailor, somebody who draws and somebody who rolls out dough look at what one has
// on. The words are in world/family/party.ts. It comes after the first screen (core/late.ts).
import { evSahibi } from "../upkeep.ts";
import { uzaktasin } from "../yer.ts";
import type { Npc, Quarter, World } from "../../core/types.ts";
import { DAY, clockText, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { kapaliMi } from "../../core/genelge.ts";
import { ANLAR, ERTESI, JURI, MUZIK, SOFRA, SONUC, TEMA } from "../../world/family/party.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import { buildingById, homeOfTier, homeSpots, isOpen, roomAt, SPOTS } from "../../world/district.ts";
import { clash } from "../time/agenda.ts";
import type { Face } from "../work/career.ts";
import { fromPurse } from "../money/estate.ts";
import { unOf, unQuiet } from "../street/fame.ts";
import type { View as Sheet } from "../money/finance.ts";
import { rumour } from "../people/gossip.ts";
import { atHome } from "./house.ts";
import { remember } from "../people/memory.ts";
import { comeOver } from "../people/npc.ts";
import { text } from "../phone.ts";
import { ask, mahOf, partsOf, type At } from "../street/quarter.ts";
import { bump } from "../stats.ts";
import { clamp, leave, up, who } from "../people/told.ts";
import { hold } from "../body/vice.ts";
import { CLOTHES, airs, worn } from "../body/wear.ts";

export const AT = hm(20);
export const FEW = 3;
export const MANY = 8;
/** How many moments an evening has. */
const LONG = 4;
type Parti = NonNullable<Quarter["parti"]>;
const sofraOf = (id: string): (typeof SOFRA)[number] => SOFRA.find((s) => s[0] === id) ?? SOFRA[0];
const muzikOf = (id: string): (typeof MUZIK)[number] => MUZIK.find((s) => s[0] === id) ?? MUZIK[0];
const draft = (q: Quarter): Parti => (q.parti ??= { m: 0, sofra: "borek", muzik: "liste", kim: [], k: 0, had: [], ses: 0, next: 0 });
/** Whoever would come if asked: the nearest first. */
export const friends = (w: World): Npc[] => w.npcs.filter((n) => (n.rel.player ?? 0) >= 14 && n.hidden !== "away" && n.id !== w.player.love.who).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0));
export const billOf = (z: Parti): number => r2(sofraOf(z.sofra)[2] * z.kim.length + muzikOf(z.muzik)[2]);
/** Why nobody can be asked round just now. */
export function partyWhy(w: World): string {
  const p = w.player,
    q = p.mah,
    d = dayOf(minuteOf(w)),
    since = d - (q?.f.parti ?? -99);
  if (p.held && p.held !== "ev") return "şimdi değil";
  if (uzaktasin(w)) return "önce eve dön";
  if (kapaliMi(d * DAY + AT)) return "genelge var, ev gezmesi yok";
  if (since < 10) return `komşular ${10 - since} gün daha dinlensin`;
  if (friends(w).length < FEW) return `üç ahbabın olsun (${friends(w).length})`;
  return "";
}
/** The next evenings that are free: today, tomorrow, Saturday. */
export function evenings(w: World): { id: string; m: number; ad: string }[] {
  const m = minuteOf(w),
    d = dayOf(m),
    sat = d + ((5 - dowOf(m) + 7) % 7),
    out = [
      { id: "0", m: d * DAY + AT, ad: "Bu akşam" }, { id: "1", m: (d + 1) * DAY + AT, ad: "Yarın akşam" }, ...(sat > d + 1 ? [{ id: String(sat - d), m: sat * DAY + AT, ad: "Cumartesi" }] : []),
    ];
  return out.filter((x) => x.m - m > 150 && !kapaliMi(x.m) && !clash(w, x.m) && !clash(w, x.m + 90));
}
/** Word is sent round. */
export function invite(w: World, m: number): string {
  const q = mahOf(w),
    z = draft(q);
  if (z.m || partyWhy(w) || z.kim.length < FEW || !evenings(w).some((x) => x.m === m)) return "";
  const bill = billOf(z);
  if (!fromPurse(w, bill, "misafir")) return `Bu sofra ${tl(bill)} tutuyor. Çekirdek hep var; çekirdek hiç bitmez.`;
  z.m = m;
  z.ses = muzikOf(z.muzik)[4];
  z.k = sofraOf(z.sofra)[3] + muzikOf(z.muzik)[3];
  q.f.parti = dayOf(m);
  return `Haber verdin: ${dateText(m, false)}, ${clockText(m)}, senin evin. ${z.kim.length} kişi "gelirim" dedi; "gelirim" bu mahallede yarım bir söz.`;
}
export function cancel(w: World): string {
  const q = mahOf(w),
    z = q.parti;
  if (!z?.m || z.on) return "";
  for (const id of z.kim) {
    const n = who(w, id);
    if (n) n.rel.player = clamp((n.rel.player ?? 0) - 2, -100, 100);
  }
  q.parti = null;
  q.f.parti = dayOf(minuteOf(w)) - 6;
  return "Vazgeçtin, haber verdin. \"Başka zamana,\" dediler; başka zaman da bunu duydu.";
}
/** The hour for which one has to be at home. */
export function partyCall(w: World): { m: number; x: number; y: number; name: string; label: string } | null {
  const z = w.player.mah?.parti,
    t = w.player.mah?.tarz,
    m = minuteOf(w);
  if (z?.m && !z.on) {
    const b = buildingById(homeOfTier(w.player.home.tier)).door!.in;
    return { m: z.m, x: b[0] + 0.5, y: b[1] + 0.5, name: "Evin", label: "Misafirleri karşıla" };
  }
  return t?.kat && t.m > m - 60 ? { m: t.m, x: STAGE[0], y: STAGE[1], name: "Martı'nın önü", label: "Yürü" } : null;
}
const STAGE: [number, number] = [8.5, 10.5];
export const partyNow = (w: World): boolean => {
  const c = partyCall(w),
    m = minuteOf(w);
  return !!c && m >= c.m - 20 && m <= c.m + 45;
};
/** Everybody who can comes over, to a place of their own in the room. */
function gather(w: World, z: Parti): void {
  const home = homeOfTier(w.player.home.tier),
    seat = SPOTS[homeSpots(home).seat],
    room = roomAt(Math.floor(seat.x), Math.floor(seat.y)),
    free: [number, number][] = [];
  for (let y = Math.floor(seat.y) - 5; y <= seat.y + 5; y++) for (let x = Math.floor(seat.x) - 6; x <= seat.x + 6; x++) if (roomAt(x, y) === room && isOpen(x, y) && Math.hypot(x + 0.5 - seat.x, y + 0.5 - seat.y) > 0.8) free.push([x + 0.5, y + 0.5]);
  free.sort((a, b) => hash(w.seed, a[0] * 31 + a[1], z.m) - hash(w.seed, b[0] * 31 + b[1], z.m));
  z.kim.forEach((id, i) => {
    const n = who(w, id);
    if (n && n.act.type !== "visit" && n.goal?.type !== "visit" && free[i] && hash(w.seed, hashStr(id), z.m) < 0.72 + (n.rel.player ?? 0) / 220) comeOver(w, n, free[i][0], free[i][1], Math.max(30, z.m + 200 - minuteOf(w)));
  });
}
/** Those who are in the room. */
export const here = (w: World): Npc[] => w.npcs.filter((n) => w.player.mah?.parti?.kim.includes(n.id) && n.act.type === "visit" && !n.hidden);
/** The door is opened: to one's own guests, or onto the pavement. */
export function partyDo(w: World): string {
  const q = mahOf(w),
    z = q.parti,
    m = minuteOf(w);
  if (z?.m && !z.on && partyNow(w)) {
    z.on = 1;
    gather(w, z);
    z.next = m + 5;
    const seat = SPOTS[homeSpots(homeOfTier(w.player.home.tier)).seat];
    if (!atHome(w)) Object.assign(w.player, { x: seat.x, y: seat.y + 0.8 });
    return `${sofraOf(z.sofra)[4]} ${muzikOf(z.muzik)[5]}`;
  }
  if (q.tarz?.kat && partyNow(w)) {
    ask(w, `tarz:${q.tarz.tema}`, q.tarz.tema, m, true);
    return "";
  }
  return "";
}
/** What the next half hour brings. */
function moment(w: World, z: Parti, m: number): void {
  const n = here(w).length || z.kim.length,
    late = z.had.length >= LONG - 1,
    fits = (id: string): boolean => !z.had.includes(id) && id !== "son" && (id === "kapi" ? !z.had.length : id === "polis" ? z.ses >= 4 && z.had.length >= 2 : id === "itiraf" ? n >= 4 : id === "elektrik" ? hash(w.seed, dayOf(m), 9901) < 0.3 : id === "dans" ? z.muzik !== "radyo" : true),
    l = ANLAR.filter((t) => fits(t.id)),
    first = l.find((t) => t.id === "kapi" && hash(w.seed, dayOf(m), 9902) < 0.55) ?? l.find((t) => t.id === "polis"),
    t = late || !l.length ? ANLAR.find((x) => x.id === "son")! : (first ?? l.filter((x) => x.id !== "kapi")[Math.floor(rnd2(w) * l.filter((x) => x.id !== "kapi").length)] ?? l[0]);
  z.had.push(t.id);
  ask(w, `parti:${t.id}`, t.id, m, true);
}
/** The door shut behind the last of them. */
function over(w: World, q: Quarter, z: Parti): string {
  const p = w.player,
    m = minuteOf(w),
    l = z.kim.map((id) => who(w, id)).filter((n): n is Npc => !!n),
    how = z.k >= 34 ? "iyi" : z.k >= 18 ? "orta" : "kotu";
  for (const n of l) {
    n.rel.player = clamp((n.rel.player ?? 0) + (how === "iyi" ? 7 : how === "orta" ? 4 : 1), -100, 100);
    if (how !== "orta") remember(w, n, "misafir", how === "iyi" ? 5 : 1);
    // they go home from here
    if (n.act.type === "visit") n.act.until = m;
  }
  bump(p, "sosyallik", 1 + l.length * 0.35);
  bump(p, "itibar", how === "iyi" ? 1.6 : how === "orta" ? 0.6 : 0);
  bump(p, "taninirlik", 0.6);
  p.house.dirt = clamp((p.house.dirt ?? 0) + 6 + l.length * 3, 0, 100);
  p.done.parti = (p.done.parti ?? 0) + 1;
  if (z.ses >= 3) q.f.gurultu = dayOf(m); // the ceiling has heard it (sim/family/bina.ts)
  p.done.guest = (p.done.guest ?? 0) + l.length;
  if (how === "iyi") unOf(w).olay.ev = m; // something to be hung out
  rumour(w, "ev", "sen", ERTESI[how][0].replaceAll("{sen}", p.name), how === "iyi" ? 4 : 2, l.map((n) => n.id));
  if (z.ses >= 4) {
    const id = evSahibi(w), s = who(w, id);
    if (s) s.rel.player = clamp((s.rel.player ?? 0) - 5, -100, 100);
    text(w, id, "Dün akşam hangi şarkıydı evladım? Duvardan tamamını duyamadım, yarısı kaldı aklımda. Bir daha duymayayım.", { kind: "bilgi" });
  }
  q.parti = null;
  return how === "iyi" ? "Sabah dört kişi teşekkür mesajı attı; beşincisi tabağını unutmuş, bilerek." : how === "orta" ? "Fena değildi. Bir tabak kırıldı, bir laf yarım kaldı, ikisi de tamir olur." : "Herkes erken kalktı. Ev bir anda büyüdü.";
}

// ---- what is asked -------------------------------------------------------------------------------------------------------------------------------------------------
export function partyTale(_w: World, at: At): Tale | undefined {
  const [k, a] = partsOf(at);
  if (k === "parti") return ANLAR.find((t) => t.id === a);
  const t = TEMA.find((x) => x.id === a);
  if (!t) return undefined;
  return {
    id: "tarz", text: `Martı'nın önünde üç sandalye: Arif Usta, Cansu, Zeliha Abla. Bu seferki konu ${t.ad}. ${t.soz} Sıra sende; kaldırım podyum, Tekir seyirci.`,
    ways: [
      ["Üstündekiyle yürü", null, "Yürüdün. Kimse kaldırım taşına basmanı beklemiyordu; sen de.", "m1"],
      ["Üstündekine bir hikâye uydur", ["karizma", 4], "\"Bu dedemden kalma,\" dedin. Etiketi görünüyordu; kimse bakmadı, herkes dinledi.", "m2 !hikaye", "\"Bu dedemden kalma,\" dedin. Cansu etiketi okudu, yüksek sesle.", "m-1"],
      ["Önce Arif Usta'nın çırağına bir dikiş attır", null, "İki dikiş, bir ütü, bir \"hayırlı olsun\". Yakan yerini buldu.", "p-14 m1 !dikis"],
    ],
  };
}
const pals = (w: World, at: At): Npc[] => {
  const z = w.player.mah?.parti,
    l = here(w).length > 1 ? here(w) : (z?.kim ?? []).map((id) => who(w, id)).filter((n): n is Npc => !!n);
  return [...l].sort((a, b) => hash(w.seed, hashStr(a.id), at.m) - hash(w.seed, hashStr(b.id), at.m));
};
export function partyFace(w: World, at: At): Face {
  const [k, a] = partsOf(at),
    n = k === "tarz" ? who(w, "arif") : a === "polis" ? who(w, "derya") : pals(w, at)[0],
    p = w.player;
  return n ? { name: n.title, look: n.look } : { name: p.name, look: p.look };
}
const COUNT = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
export function partyFill(w: World, at: At, t: string): string {
  const l = pals(w, at);
  return t.replaceAll("{uye}'nin elinden", `${l[0]?.title ?? "birinin"} ile el ele`).replaceAll("{uye}", l[0]?.title ?? "Biri").replaceAll("{obur}", l[1]?.title ?? "öbürü").replace(/(\. )?\{kisi\}/g, (_, a?: string) => (a ?? "") + (a ? up(COUNT[Math.min(9, l.length + 1)]) : COUNT[Math.min(9, l.length + 1)])).replaceAll("{sen}", w.player.name).replace(/^./, up);
}
/** Three people look, each at something else. */
export function verdict(w: World, tema: string, story: boolean, stitch: boolean): { good: boolean[]; fits: boolean; place: 0 | 1 | 2 } {
  const p = w.player,
    l = worn(p),
    a = airs(p),
    t = TEMA.find((x) => x.id === tema)!,
    worth = l.reduce((s, g) => s + (CLOTHES[g.k]?.price ?? 0), 0),
    hues = new Set(l.map((g) => g.col)).size,
    good = [a.kir < 45 && (stitch || worth >= 90 || a.sik >= 4), a.kir < 60 && ((hues >= 2 && hues <= 3) || story), p.stats.moral >= 58 || (who(w, "zeliha")?.rel.player ?? 0) >= 24 || story],
    fits = l.some((g) => t.ister.includes(g.k)),
    n = good.filter(Boolean).length;
  return { good, fits, place: n === 3 && fits ? 0 : n >= 2 ? 1 : 2 };
}
export function partyAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    q = mahOf(w),
    m = minuteOf(w),
    z = q.parti,
    [k, a] = partsOf(at),
    x = partyTale(w, at)?.ways[way];
  if (!x) return "";
  const said = partyFill(w, at, ok ? x[2] : (x[4] ?? x[2])),
    l = pals(w, at),
    word = new Set<string>();
  p.career.at = null;
  const out = leave(w, (ok ? x[3] : x[5]) ?? "", undefined, (v) => {
    word.add(v);
    if (v === "ses" && z) z.ses++;
    else if (v === "yakin" && l[0]) l[0].rel.player = clamp((l[0].rel.player ?? 0) + 8, -100, 100);
    else if (v === "cift" && l[1]) {
      // something may come of it between the two of them
      l[0].rel[l[1].id] = clamp((l[0].rel[l[1].id] ?? 0) + 14, -100, 100);
      l[1].rel[l[0].id] = clamp((l[1].rel[l[0].id] ?? 0) + 14, -100, 100);
    } else {
      const n = who(w, v);
      if (n) n.rel.player = clamp((n.rel.player ?? 0) + 6, -100, 100);
    }
  }, (letter, v) => {
    if (letter === "k" && z) z.k += v;
  });
  if (k === "tarz") {
    const v = verdict(w, a, word.has("hikaye"), word.has("dikis"));
    q.tarz = null;
    q.f.tarz = dayOf(m);
    if (v.place === 0) {
      bump(p, "itibar", 2.2);
      bump(p, "taninirlik", 3);
      bump(p, "moral", 7);
      p.done.birinci = (p.done.birinci ?? 0) + 1;
      rumour(w, "ev", "sen", `${p.name} Martı'nın önündeki şıklık yarışında birinci olmuş; Arif Usta ayağa kalkmış.`, 4, ["arif", "cansu", "zeliha"]);
    } else if (v.place === 1) {
      bump(p, "taninirlik", 1.2);
      bump(p, "moral", 3);
    }
    return [said, ...JURI.map((j, i) => (v.good[i] ? j.iyi : j.kotu)), v.place === 0 ? SONUC.birinci : v.place === 1 ? SONUC.ikinci : SONUC.son].join(" ");
  }
  if (!z) return said;
  if (a === "son" || z.had.length >= LONG) return [said, out, over(w, q, z)].filter(Boolean).join(" ");
  z.next = m + 30;
  if (!w.over) hold(w, "parti", 28);
  return [said, out].filter(Boolean).join(" ");
}

// ---- the calendar ----------------------------------------------------------------------------------------------------------------------------------------------------
export function partyMinute(w: World, q: Quarter, m: number): void {
  const p = w.player,
    z = q.parti,
    tod = todOf(m),
    d = dayOf(m);
  if (z?.m) {
    if (!z.on && m >= z.m - 20 && m <= z.m + 40 && (m - z.m + 20) % 20 === 0) gather(w, z);
    if (!z.on && m >= z.m && atHome(w) && unQuiet(w)) w.toast = { text: partyDo(w), tick: w.tick };
    else if (z.on && m >= z.next && !p.held && !p.career.at && !w.convo && !w.fight && !p.sleepUntil && !w.over) moment(w, z, m);
    else if (!z.on && m > z.m + 45) {
      // they stood before a dark window
      for (const id of z.kim) {
        const n = who(w, id);
        if (n) n.rel.player = clamp((n.rel.player ?? 0) - 7, -100, 100);
        if (n?.act.type === "visit") n.act.until = m;
      }
      q.parti = null;
      bump(p, "itibar", -2);
      if (!w.paper) text(w, z.kim[0], "Kapıdaydık. Zil çalıyor, ışık yok, tepsi soğuyor. Neyse; gözleme merdivende yendi.", { kind: "sitem" });
    } else if (z.on && m > z.m + 300) q.parti = null;
  }
  // three chairs, once in six weeks
  const t = q.tarz;
  if (t && m > t.m + 60) {
    if (t.kat) text(w, "arif", "Sandalyen boş kaldı. Kumaş bekler, insan beklemez.", { kind: "sitem" });
    q.tarz = null;
    q.f.tarz = d;
  }
  if (!t && !w.paper && !p.home.semt && tod === hm(11) && dowOf(m) === 3 && !kapaliMi(m + 3 * DAY) && d >= 24 && d - (q.f.tarz ?? 0) >= 36 && !["cezaevi", "asker", "memleket", "tutuklu"].includes(p.held ?? "")) {
    const x = TEMA[Math.floor(hash(w.seed, d, 9903) * TEMA.length)];
    q.tarz = { m: (d + 3) * DAY + hm(15), tema: x.id };
    text(w, "arif", `Pazar günü üçte Martı'nın önü: kim ne giymiş. Konu ${x.ad}. Ben, Cansu, Zeliha bakacağız. ${x.soz}`, { kind: "yaris", n: q.tarz.m, opts: [{ id: "tarz", label: "Gelirim" }, { id: "yok", label: "Bu sefer değil" }] });
  }
}
export function partyDates(w: World): { id: string; m: number; title: string; note: string; heavy?: boolean }[] {
  const q = w.player.mah!,
    out: { id: string; m: number; title: string; note: string; heavy?: boolean }[] = [];
  if (q.parti?.m && !q.parti.on) out.push({ id: "parti", m: q.parti.m, title: "Evinde toplanılıyor", note: `${q.parti.kim.length} kişi`, heavy: true });
  if (q.tarz?.kat) out.push({ id: "tarz", m: q.tarz.m, title: "Sokağın şıkı", note: `Martı'nın önü · ${TEMA.find((x) => x.id === q.tarz!.tema)!.ad}` });
  return out;
}
/** The contest is said yes to (sim/phone.ts). */
export function sayYes(w: World): string {
  const t = mahOf(w).tarz;
  if (!t) return "";
  t.kat = 1;
  return "Güzel. Ütüyü sen yap, yürümeyi biz öğretiriz.";
}
export const PARTI = new Set(["parti"]);
export function partySheet(w: World): Sheet {
  const q = mahOf(w),
    z = q.parti;
  if (z?.m) return { title: "Evde toplanma", sub: `${dateText(z.m)}, ${clockText(z.m)}. ${sofraOf(z.sofra)[1]}, ${muzikOf(z.muzik)[1].toLocaleLowerCase("tr")}.`, lines: z.kim.map((id): [string, string] => [who(w, id)?.title ?? "", "geliyor"]), groups: z.on ? [] : [{ title: "", actions: [{ id: "vazgec", label: "Vazgeç, haber ver" }] }] };
  const why = partyWhy(w);
  if (why) return { title: "Evde toplanma", sub: `Üçten sekize kadar misafir, bir sofra, bir müzik. Şimdilik: ${why}.`, lines: [], groups: [] };
  const x = draft(q),
    l = friends(w).slice(0, 14);
  x.kim = x.kim.filter((id) => l.some((n) => n.id === id));
  return {
    title: "Evde toplanma", sub: "Üçten sekize kadar misafir, bir sofra, bir müzik. Gürültü alt kata, dedikodu bütün sokağa gider.", lines: [["Şu hâliyle", `${x.kim.length} kişi · ${tl(billOf(x))}`]],
    groups: [
      { title: "Kim gelsin", actions: l.map((n) => ({ id: `kim:${n.id}`, label: `${x.kim.includes(n.id) ? "✓ " : ""}${n.title}`, off: !x.kim.includes(n.id) && x.kim.length >= MANY ? "ev bu kadar" : undefined })) },
      { title: "Sofra", actions: SOFRA.map(([id, ad, kisi]) => ({ id: `sofra:${id}`, label: `${x.sofra === id ? "✓ " : ""}${ad} · kişi başı ${tl(kisi)}` })) },
      { title: "Müzik", actions: MUZIK.map(([id, ad, fiyat]) => ({ id: `muzik:${id}`, label: `${x.muzik === id ? "✓ " : ""}${ad}${fiyat ? ` · ${tl(fiyat)}` : ""}` })) },
      { title: "Ne zaman", note: x.kim.length < FEW ? "Önce en az üç kişi seç." : undefined, actions: evenings(w).map((e) => ({ id: `gun:${e.id}`, label: `${e.ad}, 20.00`, off: x.kim.length < FEW ? "üç kişi" : undefined })) },
    ],
  };
}
export function partyPress(w: World, id: string): string {
  const [verb, a] = id.split(":"),
    q = mahOf(w),
    z = draft(q);
  if (verb === "vazgec") return cancel(w);
  if (z.m) return "";
  if (verb === "kim") z.kim = z.kim.includes(a) ? z.kim.filter((x) => x !== a) : z.kim.length < MANY ? [...z.kim, a] : z.kim;
  else if (verb === "sofra") z.sofra = sofraOf(a)[0];
  else if (verb === "muzik") z.muzik = muzikOf(a)[0];
  else if (verb === "gun") return invite(w, evenings(w).find((e) => e.id === a)?.m ?? 0);
  return "";
}
