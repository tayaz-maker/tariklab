// The shelf in the notebook. Once an hour the life itself is asked whether something has been done for the first time, and nothing is counted. Four
// sets of eight come from where such things come from: a box at the second-hand bookseller's, the strip below the quay after rain, an envelope under the
// door. And in the margin of the first book read to its end stands the first of four lines that lead somewhere. The words are in world/play/shelf.ts.
// It comes after the first screen (core/late.ts).
import type { Quarter, World } from "../../core/types.ts";
import { DAY, TPM, dateOf, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { hash, rnd2 } from "../../core/rng.ts";
import { postOf } from "../../world/work/jobs.ts";
import { schoolOf } from "../../world/work/schools.ts";
import { DEFINE, HARITA, KIYI, ROZETLER, TAKIMLAR, type Takim } from "../../world/play/shelf.ts";
import { areaName, roomAt } from "../../world/district.ts";
import { unQuiet } from "../street/fame.ts";
import { say } from "../people/npc.ts";
import { fromPurse } from "../money/estate.ts";
import { text } from "../phone.ts";
import { BUCKET } from "../player.ts";
import { mahOf } from "../street/quarter.ts";
import { bump } from "../stats.ts";
import { clamp, who } from "../people/told.ts";
import { TRAM_STOPS } from "../street/tram.ts";

const any = (o: Record<string, number>): number => Object.values(o).filter(Boolean).length;
export const setOf = (id: string): Takim => TAKIMLAR.find((t) => t.id === id)!;
/** How many of a set of eight one has. */
export const haveOf = (q: Quarter, id: string): number => (q.parca[id] ?? 0).toString(2).replaceAll("0", "").length;
export const hasPart = (q: Quarter, id: string, i: number): boolean => !!((q.parca[id] ?? 0) & (1 << i));
/** Whether a thing has been earned: asked of the life itself, never counted twice. */
export function earned(w: World, id: string): boolean {
  const p = w.player,
    q = mahOf(w),
    m = minuteOf(w),
    job = p.career.job;
  switch (id) {
    case "balik": return p.fish > 0 || !!p.done.fishSold;
    case "kova": return p.fish >= BUCKET;
    case "duraklar": return TRAM_STOPS.every((_, i) => !!p.done[`durak${i}`]);
    case "birin": return !!job && dayOf(m) - job.since >= 365;
    case "kilit": return p.home.kind === "mulk";
    case "kepenk": return !!p.shop || !!p.biz;
    case "tanidik": return Object.keys(p.met).length >= 30;
    case "dost": return w.npcs.filter((n) => (n.rel.player ?? 0) >= 50).length >= 5;
    case "kediler": return Object.keys(q.f).filter((k) => k.startsWith("kedi:")).length >= 6;
    case "namaz": return !!p.done.seher;
    case "halay": return p.love.stage === 4;
    case "besik": return p.love.kids.length > 0;
    case "diploma": return !!p.done.diploma;
    case "terhis": return p.service.st === "yapti";
    case "temiz30": return (p.huy?.en ?? 0) >= 30;
    case "temiz365": return (p.huy?.en ?? 0) >= 365;
    case "kar": return !!q.f.kar;
    case "acik": return Object.values(p.acik?.d ?? {}).filter((x) => x.bit).length >= 3;
    case "gece": return !!q.f.safak;
    case "sir": return (p.un?.sir.length ?? 0) >= 5;
    case "bakan": return (p.un?.top ?? 0) >= 250;
    case "kulup": return (p.done.kulup ?? 0) >= 10;
    case "miyav": return !!q.kedi;
    case "muhur": return !!p.done.muhtar;
    case "yanki": return !!p.done.yanki;
    case "usta": return !!job && postOf(job.post).rungs.length > 1 && job.rung >= postOf(job.post).rungs.length - 1;
    case "temizel": return dayOf(m) - (q.f.leke ?? 0) >= 730;
    case "seyyah": return (q.f.vapur ?? 0) >= 20;
    case "raf": return TAKIMLAR.some((t) => haveOf(q, t.id) >= 8);
  }
  return false;
}
/** What has to be written down while it goes by. */
function notice(w: World, m: number): void {
  const p = w.player,
    q = mahOf(w),
    d = dayOf(m),
    tod = todOf(m),
    out = !p.held && !p.sleepUntil && roomAt(Math.floor(p.x), Math.floor(p.y)) === 0,
    rain = w.weather.kind === "rain" && m >= w.weather.from && m < w.weather.to;
  if (rain) {
    q.f.yagdi = d;
    if (out && [12, 1, 2].includes(dateOf(m).mo)) q.f.kar = 1;
  }
  if (tod === hm(5) && out) q.f.safak = 1;
  if (p.law.sabika > 0) q.f.leke = d;
  // across and back, on a day on which work or a lesson is over there
  if (tod === hm(20) && ((p.career.job?.day === d && postOf(p.career.job.post).ferry) || (p.school.at && !p.school.at.frozen && p.school.at.day === d && schoolOf(p.school.at.id).ferry))) q.f.vapur = (q.f.vapur ?? 0) + 2;
}
export function shelfMinute(w: World, m: number): void {
  if (m % 60) return;
  const q = mahOf(w),
    d = dayOf(m),
    tod = todOf(m);
  notice(w, m);
  if (q.f.raf === undefined) {
    // a life that has already been lived: everything it has earned is there when the shelf is put up
    q.f.raf = d;
    for (const [id] of ROZETLER) if (earned(w, id)) q.rozet[id] = Math.max(1, m);
    if (any(q.rozet) > 2) text(w, "not", `Defterinde bir raf var artık; üstünde ${any(q.rozet)} şey duruyor. Hepsi senin yaptığın.`, { kind: "bilgi" });
    return;
  }
  if (w.paper) {
    for (const [id] of ROZETLER) if (!q.rozet[id] && earned(w, id)) q.rozet[id] = m;
    return;
  }
  // something under the door, now and then
  if (tod === hm(9) && d >= 30 && d - (q.f.zarf ?? 0) >= 70 && hash(w.seed, d, 9801) < 0.05) {
    q.f.zarf = d;
    const said = take(w, "kart", (x) => hash(x.seed, d, 9802)); // nobody has asked for it, so it costs no luck
    if (said) text(w, "not", `Kapının altında bir zarf; gönderen yok, içinde eski bir kart. ${said}`, { kind: "hos" });
  }
  // it waits for an hour in which nothing else is being said
  if (tod < hm(8) || tod > hm(23) || !unQuiet(w) || (w.toast && w.tick - w.toast.tick < 8 * TPM)) return;
  const x = ROZETLER.find(([id]) => !q.rozet[id] && earned(w, id));
  if (!x) return;
  q.rozet[x[0]] = m;
  bump(w.player, "moral", 1.5);
  w.toast = { text: `Rafa bir rozet: ${x[1]}. ${x[3]}`, tick: w.tick };
}

// ---- the four sets ---------------------------------------------------------------------------------------------------------------------------------------------
/** One more of a set, whichever is still missing; "" when there is none. */
export function take(w: World, id: string, luck = rnd2): string {
  const p = w.player,
    q = mahOf(w),
    t = setOf(id),
    left = t.parca.map((_, i) => i).filter((i) => !hasPart(q, id, i));
  if (!left.length) return "";
  const i = left[Math.floor(luck(w) * left.length)];
  q.parca[id] = (q.parca[id] ?? 0) | (1 << i);
  bump(p, "moral", 1.5);
  if (left.length > 1) return `${t.parca[i][0]}. ${t.parca[i][1]} (${haveOf(q, id)}/8)`;
  // the eighth
  bump(p, "moral", 7);
  if (id === "plak" && !p.house.items.some((x) => x.k === "pikap") && !p.house.box.includes("pikap")) p.house.box.push("pikap");
  if (id === "kart") say(w, minuteOf(w), "İsmet Bey eski kartpostalları yazmış; sekizinin de altında aynı imza varmış.");
  if (id === "para") p.hunger = clamp(p.hunger - 6, 0, 100);
  return `${t.parca[i][0]}. ${t.parca[i][1]} ${t.bitti}`;
}
export const BOX = 6;
/** Whether Nurettin Bey has filled the box again: once a week, on a Saturday. */
export const boxWhy = (w: World): string => (dayOf(minuteOf(w)) - (w.player.mah?.f.kutu ?? -99) < 6 ? "haftaya dolar" : ["plak", "kart", "para"].every((id) => haveOf(mahOf(w), id) >= 8) ? "kutuda sana yeni bir şey kalmadı" : "");
export function openBox(w: World): string {
  if (boxWhy(w)) return "";
  if (!fromPurse(w, BOX, "sahaf")) return `Kutuyu karıştırmak ${tl(BOX)}. "Tozu bedava," dedi Nurettin Bey.`;
  const q = mahOf(w),
    l = ["plak", "kart", "para"].filter((id) => haveOf(q, id) < 8);
  q.f.kutu = dayOf(minuteOf(w));
  if (rnd2(w) < 0.22) return "Bu hafta kutudan bir düğün davetiyesi çıktı; 1978, tarih geçmiş. Yine de merak ettin: gitmişler mi?";
  return take(w, l[Math.floor(rnd2(w) * l.length)]);
}
/** After rain the sea gives things back: for a day or two, twice. */
export function shoreOpen(w: World): boolean {
  const p = w.player,
    q = p.mah,
    m = minuteOf(w),
    d = dayOf(m);
  if (!q || q.f.yagdi === undefined || d - q.f.yagdi > 1 || (w.weather.kind === "rain" && m >= w.weather.from && m < w.weather.to) || todOf(m) < hm(6) || todOf(m) > hm(21)) return false;
  if (q.kiyi === q.f.yagdi && (q.f.kiyiN ?? 0) >= 2) return false;
  return p.y >= 25 && p.y < 27 && !p.held && /Rıhtım|İskele/.test(areaName(p.x, p.y));
}
export function shore(w: World): string {
  const p = w.player,
    q = mahOf(w);
  if (!shoreOpen(w)) return "";
  if (q.kiyi !== q.f.yagdi) {
    q.kiyi = q.f.yagdi;
    q.f.kiyiN = 0;
  }
  q.f.kiyiN++;
  p.energy = clamp(p.energy - 4, 4, 100);
  const l = ["cam", "cam", "para"].filter((id) => haveOf(q, id) < 8);
  if (l.length && rnd2(w) < 0.58) return `Taşların arasında bir şey parladı. ${take(w, l[Math.floor(rnd2(w) * l.length)])}`;
  return KIYI[Math.floor(rnd2(w) * KIYI.length)];
}

// ---- four lines in the margin --------------------------------------------------------------------------------------------------------------------------------
/** The line one is after just now, or none: odd while one is looking, eight when the tin has been found. */
export const clueOf = (w: World): (typeof HARITA)[number] | null => {
  const n = w.player.mah?.harita ?? 0;
  return n % 2 ? HARITA[(n - 1) / 2] : null;
};
/** A book has been read to its end: in the first one somebody has written into the margin. */
export function margin(w: World): string {
  const q = mahOf(w);
  if (q.harita) return "";
  q.harita = 1;
  return ` Kenarında kurşun kalemle bir not: ${HARITA[0].ipucu} (Defter › Raf)`;
}
export const nearClue = (w: World): boolean => {
  const c = clueOf(w),
    p = w.player;
  return !!c && Math.hypot(p.x - c.at[0] - 0.5, p.y - c.at[1] - 0.5) < 1.5;
};
export function digUp(w: World): string {
  const q = mahOf(w),
    c = clueOf(w);
  if (!c || !nearClue(w)) return "";
  q.harita += 2;
  if (q.harita < 8) {
    bump(w.player, "moral", 3);
    return `${c.buldu} Sıradaki satır: ${HARITA[(q.harita - 1) / 2].ipucu}`;
  }
  q.harita = 8;
  for (const id of ["halil", "ismet"]) {
    const n = who(w, id);
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + 14, -100, 100);
  }
  bump(w.player, "moral", 9);
  bump(w.player, "itibar", 1.5);
  w.player.done.define = 1;
  say(w, minuteOf(w), `${w.player.name}, Halil Amca'yla İsmet Bey'in çocukken gömdüğü kutuyu bulmuş; ikisi de o gün zar istememiş.`);
  return `${c.buldu} ${DEFINE}`;
}
/** How long ago something came onto the shelf is not asked; only on which day. */
export const dayGot = (q: Quarter, id: string): number => Math.floor((q.rozet[id] ?? 0) / DAY);
