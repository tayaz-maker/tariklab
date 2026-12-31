// What one's own hands are for. An hour at a saz, an easel, a bench or four pots teaches something every time, less the third time in a day; it goes
// quicker with somebody who knows, on six evenings that have an hour and a door. What comes of it can be hung, given, sung, eaten or sold, and none of it
// pays like work. Listeners are whoever stands near; a picture is a picture of where one stood. It comes after the first screen (core/late.ts).
import type { Career, ConvoOpt, Hobiler, Npc, Player, World } from "../../core/types.ts";
import { DAY, clockText, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { priced, r2, tl } from "../../core/money.ts";
import { isWinter } from "../../core/season.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { areaName } from "../../world/district.ts";
import { BITKILER, HOBILER, KURSLAR, MIKROFON, RAF1, RESIM_AD, SAKSI, SARKI, SOKAKTA, VERDI, type Bitki, type HobiId, type Kurs } from "../../world/play/hobi.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { View as Sheet } from "../money/finance.ts";
import { hemen } from "../people/cakisma.ts";
import { duy, halOf } from "../body/duygu.ts";
import { basamak, ESIK, mutfakOf } from "../family/ev.ts";
import { fromPurse } from "../money/estate.ts";
import { FURN, atHome, order } from "../family/house.ts";
import { huyVar, korkut } from "../body/heves.ts";
import { hold } from "../body/vice.ts";
import { bump } from "../stats.ts";
import { train } from "../rpg.ts";
import { isRaining, visible } from "../people/npc.ts";
import { clamp, leave, who } from "../people/told.ts";

type At = NonNullable<Career["at"]>;
export const emptyHobi = (): Hobiler => ({ k: {}, saksi: [null, null, null, null], resim: [], sarki: [], kurs: null, f: {} });
export const hobiOf = (w: World): Hobiler => (w.player.hobi ??= emptyHobi());
export const kac = (p: Player, id: string): number => p.hobi?.k[id]?.lv ?? 0;
const bitki = (id: string): Bitki => BITKILER.find((b) => b.id === id)!;
export const kursDef = (id: string): Kurs => KURSLAR.find((k) => k.id === id)!;
/** Whether what it takes stands at home. */
export const aletVar = (p: Player, id: HobiId): boolean => p.house.items.some((i) => i.k === HOBILER[id].alet);
/** One gets better at it: more when something is in the air, less the third time in a day. */
export function ilerle(w: World, id: HobiId, xp: number): string {
  const p = w.player,
    h = hobiOf(w),
    m = minuteOf(w),
    s = (h.k[id] ??= { lv: 0, xp: 0, m, n: 0 }),
    was = s.lv;
  s.xp += xp * (p.duygu?.o ?? 1) * (halOf(p) === "ilham" ? 1.5 : 1);
  s.lv = basamak(s.xp);
  if (s.lv === was) return "";
  train(w, HOBILER[id].attr, 12);
  bump(p, "moral", 4);
  return ` ${HOBILER[id].ad}: ${HOBILER[id].basamak[s.lv].toLocaleLowerCase("tr")}.`;
}
/** How far to the next step, from nought to one. */
export const yolu = (p: Player, id: string): number => {
  const s = p.hobi?.k[id];
  return !s ? 0 : s.lv >= 5 ? 1 : clamp((s.xp - ESIK[s.lv]) / (ESIK[s.lv + 1] - ESIK[s.lv]), 0, 1);
};
const pratik = (p: Player, dk: number): number => Math.round(dk * (huyVar(p, "pratik") ? 0.75 : 1));

// ---- an hour of it ----------------------------------------------------------------------------------------------------------------------------------------
export function calisWhy(w: World, id: HobiId): string {
  const p = w.player,
    d = HOBILER[id];
  if (!aletVar(p, id)) return `${FURN[d.alet].name.toLocaleLowerCase("tr")} ister`;
  if (p.held || p.sleepUntil) return "şimdi olmaz";
  if (p.energy < 14) return "yorgunsun";
  if (id === "muzik" && (todOf(minuteOf(w)) >= hm(23) || todOf(minuteOf(w)) < hm(8))) return "bu saatte üst kat çalar, kapıyı";
  return atHome(w) ? "" : EVDE;
}
/** All that is wrong is that one is not at home. */
export const EVDE = "evde";
/** An hour at it, at home. `el`: how well it went under one's fingers (ui/play/el.ts), or null. */
export function calis(w: World, id: HobiId, el: number | null): string {
  if (calisWhy(w, id)) return "Olmaz.";
  const p = w.player,
    h = hobiOf(w),
    m = minuteOf(w),
    day = dayOf(m),
    d = HOBILER[id],
    n = h.f[`g:${id}`] === day ? (h.f[`n:${id}`] ?? 0) + 1 : 1,
    less = n === 1 ? 1 : n === 2 ? 0.55 : 0.25;
  h.f[`g:${id}`] = day;
  h.f[`n:${id}`] = n;
  h.f.saat = (h.f.saat ?? 0) + 1;
  p.energy = Math.max(6, p.energy - 7);
  p.done.restDay = day;
  bump(p, "moral", n === 1 ? 3 : 1);
  if (n === 3) duy(w, "tekrar");
  const up = ilerle(w, id, (10 + (el === null ? 3 : el * 9)) * less),
    lv = kac(p, id),
    list = lv >= 3 ? d.usta : d.acemi,
    said = list[Math.floor(hash(w.seed, m, hashStr(id)) * list.length)];
  let more = "";
  if (id === "muzik") {
    if (p.mah?.ust && lv < 2) p.mah.ust.ger = Math.min(100, p.mah.ust.ger + 2.5);
    if (lv >= 3 && day - (h.f.sarkiGun ?? -99) >= 45 && hash(w.seed, day, 9981) < 0.4) {
      const ad = `${SARKI.yer[Math.floor(hash(w.seed, day, 9983) * SARKI.yer.length)]} ${SARKI.ne[Math.floor(hash(w.seed, day, 9985) * SARKI.ne.length)]}`;
      h.f.sarkiGun = day;
      if (!h.sarki.includes(ad)) {
        h.sarki.push(ad);
        h.f.sarki = h.sarki.length;
        h.f.eser = (h.f.eser ?? 0) + 1;
        duy(w, "eserin", `“${ad}” adında bir şarkı`);
        more = ` Bir ezgi kaldı elinde, bırakmadın. Adını koydun: “${ad}”.`;
      }
    }
  } else if (id === "tamir" && lv >= 1 && (h.k.tamir.n = h.k.tamir.n + 1) % 5 === 0) {
    const got = 18 + lv * 14;
    p.money = r2(p.money + got);
    h.f.eser = (h.f.eser ?? 0) + 1;
    duy(w, "eserin", "çalışan bir radyo");
    more = ` Eskicinin bıraktığı radyo artık çalıyor; akşamına ${tl(got)} verip aldılar.`;
  }
  hold(w, "hobi", pratik(p, 55));
  p.house.laf = `${said}${more}${up}`;
  return d.is;
}

// ---- in the street -----------------------------------------------------------------------------------------------------------------------------------------
export const yakindakiler = (w: World, r = 7): Npc[] => w.npcs.filter((n) => visible(n) && Math.hypot(n.x - w.player.x, n.y - w.player.y) < r);
/** The spot one stands at, a dozen steps wide: whoever passes there has heard this tune already. */
const koseId = (w: World, x: number, y: number): string => `kose:${hashStr(`${w.place ?? ""}:${Math.floor(x / 12)}:${Math.floor(y / 12)}`)}`;
/** How often this corner has heard it of late: each time counts one, and half of it is forgotten every night. */
export function koseYuku(w: World, x: number, y: number): number {
  const f = w.player.hobi?.f,
    id = koseId(w, x, y);
  return f?.[id] ? f[id] * 0.5 ** Math.max(0, dayOf(minuteOf(w)) - (f[`${id}:g`] ?? 0)) : 0;
}
/** Jobs and shifts done so far in this life; a day at a post weighs as much as three parcels. */
const isGunu = (p: Player): number => (p.done.gig ?? 0) + (p.done.mesai ?? 0) * 3;
/** What the street gives here and now, before a note is played, and why. Nought to one and a bit; the reasons are what the page says. */
export function sokakHali(w: World, x = w.player.x, y = w.player.y): { taze: number; saat: number; hava: number; yorgun: number; neden: string[] } {
  const p = w.player,
    m = minuteOf(w),
    tod = todOf(m),
    load = koseYuku(w, x, y),
    hafta = dowOf(m) >= 5,
    today = p.hobi?.f.sokakGun === dayOf(m) ? (p.hobi.f.sokakN ?? 0) : 0,
    taze = 1 / (1 + 0.55 * load),
    saat = tod < hm(11, 30) ? 0.65 : tod < hm(14) ? 0.95 : tod < hm(16, 30) ? (hafta ? 1 : 0.75) : tod < hm(20, 30) ? 1.1 : 0.85,
    islak = w.weather.kind === "rain" && m >= w.weather.to && m - w.weather.to < 90,
    hava = islak ? 0.7 : isWinter(m) ? 0.75 : 1,
    // two sets a day are a pleasure; after that the fingers count them
    // …and hands that carried boxes all day hold a neck like the handle of one
    is = Math.min(0.24, Math.max(0, isGunu(p) - (p.hobi?.f.is0 ?? isGunu(p))) * 0.06),
    yorgun = Math.max(0, today - 1) * 0.07 + (p.energy < 45 ? 0.1 : 0) + is;
  const neden = [
    load < 0.3 ? "köşe taze" : load < 1 ? "bu köşe seni biliyor" : "bu köşe seni ezberledi, başka köşe dene",
    saat < 0.7 ? "herkes işine koşuyor" : saat < 0.8 ? "ölü saat" : saat > 1.05 ? "iş çıkışı kalabalığı" : "",
    islak ? "yağmur yeni dindi" : hava < 1 ? "soğukta az duran olur" : "",
    is >= 0.12 ? "bütün gün çalıştın, ellerin ağır" : yorgun >= 0.14 ? "parmakların yoruldu" : yorgun ? "biraz yorgunsun" : "",
  ].filter(Boolean);
  return { taze, saat, hava, yorgun, neden };
}
export function sokakWhy(w: World): string {
  const p = w.player,
    m = minuteOf(w);
  if (!aletVar(p, "muzik")) return "sazın yok";
  if (kac(p, "muzik") < 1) return "önce evde, kapalı kapı ardında";
  if (atHome(w) || p.on !== null) return "sokakta olur";
  if (p.held || p.sleepUntil || w.convo) return "şimdi olmaz";
  if (todOf(m) < hm(10) || todOf(m) > hm(22, 30)) return "bu saatte dinleyen yok";
  if (isRaining(w, m)) return "saz ıslanır, sen de";
  if (p.energy < 14) return "yorgunsun";
  if (m - (hobiOf(w).f.sokakta ?? -1e9) < 120) return "parmakların dinlensin";
  return yakindakiler(w).length < 2 ? "burada kimse yok" : "";
}
const CESARET = [0, 4, 4, 3.5, 1.5, 0];
export function sokakCal(w: World, el: number | null): string {
  if (sokakWhy(w)) return "Olmaz.";
  const p = w.player,
    h = hobiOf(w),
    m = minuteOf(w),
    lv = kac(p, "muzik"),
    near = yakindakiler(w),
    hal = sokakHali(w),
    s = clamp(0.2 + lv * 0.115 + ((el ?? rnd2(w)) - 0.5) * 0.5 + (halOf(p) === "nese" ? 0.06 : halOf(p) === "utanc" ? -0.12 : 0) - hal.yorgun, 0, 1),
    // who stops: whoever is about, less those who heard it here already, at this hour, in this weather
    n = Math.max(1, Math.round((near.length * (0.6 + s) + lv * 1.8 * s + Math.min(8, (p.un?.bakan ?? 0) / 400)) * hal.taze * hal.saat * hal.hava)),
    // …and who puts a hand in a pocket: most listen for nothing
    veren = Math.max(1, Math.round(n * (0.5 + s * 0.3))),
    // a beginner is given something for the courage of it, by whoever remembers being one; a master is not
    cesaret = Math.round((CESARET[lv] ?? 0) * hal.taze * hal.hava * 4) / 4,
    got = r2(Math.round(veren * (1.2 + s * 1.05) * 4) / 4 + cesaret),
    how = s >= 0.62 ? "iyi" : s >= 0.34 ? "orta" : "kotu",
    kose = koseId(w, p.x, p.y),
    load = koseYuku(w, p.x, p.y),
    day = dayOf(m);
  h.f.sokakta = m;
  h.f.sokak = (h.f.sokak ?? 0) + 1;
  h.f.sokakN = (h.f.sokakGun === day ? (h.f.sokakN ?? 0) : 0) + 1;
  h.f.sokakGun = day;
  // a corner that has forgotten one is no longer kept in mind either
  for (const k of Object.keys(h.f)) if (k.startsWith("kose:") && k.endsWith(":g") && day - h.f[k] > 6) {
    delete h.f[k];
    delete h.f[k.slice(0, -2)];
  }
  h.f[kose] = Math.round((load + 1) * 100) / 100;
  h.f[`${kose}:g`] = day;
  p.done.sokakCal = h.f.sokak;
  p.energy = Math.max(6, p.energy - 8);
  bump(p, "taninirlik", 0.3 + s);
  bump(p, "sosyallik", 0.5);
  bump(p, "moral", how === "iyi" ? 6 : how === "orta" ? 3 : -1);
  p.done.restDay = day;
  for (const q of near.slice(0, 5)) q.rel.player = clamp((q.rel.player ?? 0) + (how === "kotu" ? 0.2 : 1.2), -100, 100);
  if (how === "iyi") duy(w, "eserin", "sokakta bir alkış");
  if (how === "kotu" && lv >= 2) duy(w, "rezil", "", 0.5);
  // an evening's third set teaches the fingers no more than the third hour at home does (calis above)
  const oturus = h.f["g:muzik"] === day ? (h.f["n:muzik"] ?? 0) + 1 : 1,
    up = ilerle(w, "muzik", (8 + s * 8) * (oturus === 1 ? 1 : oturus === 2 ? 0.55 : 0.25));
  h.f["g:muzik"] = day;
  h.f["n:muzik"] = oturus;
  hold(w, "hobi", 45);
  // nobody has asked anybody for a paper, until somebody does; and somebody does where the same tune is heard every day
  if (hash(w.seed, m, 9987) < Math.min(0.2, 0.03 + load * 0.04) && near.length >= 4) {
    p.money = Math.max(0, r2(p.money + got - 38));
    duy(w, "ceza");
    p.house.laf = priced(SOKAKTA.zabita[Math.floor(hash(w.seed, m, 9989) * 2)]) + up;
    return "Çalıyorsun…";
  }
  p.money = r2(p.money + got);
  const why = hal.taze < 0.65 ? "kose" : hal.yorgun >= 0.14 ? "yorgun" : hal.hava < 1 ? "hava" : hal.saat < 0.8 ? "saat" : cesaret >= 3 ? "acemi" : "";
  p.house.laf = `${SOKAKTA[how][Math.floor(hash(w.seed, m, 9991) * SOKAKTA[how].length)].replaceAll("{n}", String(n)).replaceAll("{p}", tl(got))}${n > veren && how !== "kotu" ? ` ${SOKAKTA.veren.replace("{v}", String(veren))}` : ""}${why ? ` ${SOKAKTA.neden[why]}` : ""}${up}`;
  return "Çalıyorsun…";
}

// ---- a picture of where one stood -------------------------------------------------------------------------------------------------------------------------
export const TUVAL = { en: 24, boy: 16 };
/** Two dozen colours, the few first: with more of them comes the skill to use them. */
export const BOYALAR = ["#f7f0dc", "#1c1650", "#e05a6a", "#ffd23f", "#4fae6a", "#9adcff", "#8a5a3a", "#c77dff", "#ff9f43", "#2f7f8f", "#ff8fc0", "#5b6ab0", "#b8d86a", "#6a3a5a", "#d8c8f0", "#e0a080", "#33277a", "#7dffb0", "#a02a3e", "#f4d0a0", "#4a4a5a", "#c6f04f", "#2a1f63", "#ffe6a0"];
const RENK = [4, 6, 9, 14, 20, 24];
const rgb = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
/** What is seen (three numbers a dot, row by row) as this hand puts it down: one letter a dot. */
export function tuvale(gor: ArrayLike<number>, lv: number, seed: number, { en, boy }: { en: number; boy: number } = TUVAL): string {
  const pal = BOYALAR.slice(0, RENK[clamp(lv, 0, 5)]).map(rgb),
    shake = [0.5, 0.32, 0.18, 0.09, 0.03, 0][clamp(lv, 0, 5)];
  let out = "";
  for (let y = 0; y < boy; y++) for (let x = 0; x < en; x++) {
    // a hand that does not know yet puts things a little beside where they are
    const r = hash(seed, x + y * en, 77),
      sx = clamp(x + (r < shake ? 1 : r > 1 - shake ? -1 : 0), 0, en - 1),
      sy = clamp(y + (hash(seed, x + y * en, 79) < shake * 0.7 ? 1 : 0), 0, boy - 1),
      i = (sy * en + sx) * 3;
    let best = 0,
      far = 1e9;
    for (let c = 0; c < pal.length; c++) {
      const [a, b, d] = pal[c],
        v = (a - gor[i]) ** 2 * 0.9 + (b - gor[i + 1]) ** 2 * 1.2 + (d - gor[i + 2]) ** 2 * 0.8;
      if (v < far) {
        far = v;
        best = c;
      }
    }
    out += best.toString(36);
  }
  return out;
}
export function resimWhy(w: World): string {
  const p = w.player,
    m = minuteOf(w);
  if (!aletVar(p, "resim")) return "boya takımın yok";
  if (p.held || p.sleepUntil || w.convo || p.on !== null) return "şimdi olmaz";
  if (p.energy < 14) return "yorgunsun";
  if (!atHome(w) && isRaining(w, m)) return "yağmurda boya akar";
  if (!atHome(w) && (todOf(m) < hm(7) || todOf(m) > hm(21))) return "ışık yok";
  if (hobiOf(w).resim.length >= 8) return "duvar da dolap da doldu; birini ver ya da sat";
  return "";
}
/** What one sees with one's eyes shut: a sky of this hour, a line of roofs, the water under them. For whoever paints without anybody looking on. */
export function akildan(w: World): number[] {
  const m = minuteOf(w),
    tod = todOf(m),
    { en, boy: high } = TUVAL,
    sky = tod < hm(7) || tod > hm(20) ? [[28, 22, 80], [74, 42, 120]] : tod > hm(17) ? [[110, 60, 130], [255, 160, 90]] : [[110, 190, 240], [230, 240, 240]],
    out: number[] = [];
  for (let y = 0; y < high; y++) for (let x = 0; x < en; x++) {
    const roof = 5 + Math.floor(hash(m, x >> 2, 81) * 4),
      sun = Math.hypot(x - 5 - (hash(m, 83) * 12), y - 3) < 1.9;
    out.push(...(y >= 12 ? (hash(m, x, y) < 0.16 ? [220, 240, 250] : [58, 120, 190]) : y >= 11 ? [190, 160, 130] : y >= roof ? (hash(m, x, y + 50) < 0.16 ? [255, 220, 140] : [[224, 90, 106], [240, 192, 138], [122, 90, 134], [79, 174, 106]][Math.floor(hash(m, x >> 2, 85) * 4)]) : sun ? [255, 225, 120] : sky[0].map((v, i) => v + ((sky[1][i] - v) * y) / 9)));
  }
  return out;
}
export function resimYap(w: World, gor: ArrayLike<number>): string {
  if (resimWhy(w)) return "Olmaz.";
  const p = w.player,
    h = hobiOf(w),
    m = minuteOf(w),
    lv = kac(p, "resim"),
    yer = atHome(w) ? "Bizim oda" : areaName(p.x, p.y),
    q = clamp(0.14 + lv * 0.145 + hash(w.seed, m, 9993) * 0.2 + (halOf(p) === "ilham" ? 0.1 : halOf(p) === "keder" ? 0.05 : 0), 0.05, 1),
    ad = RESIM_AD[Math.floor(hash(w.seed, m, 9995) * RESIM_AD.length)].replace("{yer}", yer).replace("{saat}", clockText(m));
  h.resim.push({ d: tuvale(gor, lv, m), ad, q: Math.round(q * 100) / 100, m });
  h.f["g:resim"] = dayOf(m);
  h.f.eser = (h.f.eser ?? 0) + 1;
  h.f.saat = (h.f.saat ?? 0) + 1;
  p.done.resim = (p.done.resim ?? 0) + 1;
  p.energy = Math.max(6, p.energy - 9);
  p.done.restDay = dayOf(m);
  bump(p, "moral", 4);
  duy(w, "eserin", `“${ad}”`);
  const up = ilerle(w, "resim", 17),
    d = HOBILER.resim,
    list = lv >= 3 ? d.usta : d.acemi;
  hold(w, "hobi", pratik(p, 70));
  p.house.laf = `${list[Math.floor(hash(w.seed, m, 9997) * list.length)]} Adı: “${ad}”.${up}`;
  return "Baktın, sonra bir daha baktın…";
}
/** What somebody would give for it. */
export const deger = (q: number): number => Math.round((6 + q * q * 150) / 5) * 5;
export function resimAct(w: World, what: string, i: number): string {
  const h = hobiOf(w),
    r = h.resim[i],
    p = w.player;
  if (!r) return "";
  if (what === "as") {
    if (r.as) {
      delete r.as;
      return "İndirdin. Duvarda bir çivi, bir de gölgesi.";
    }
    if (h.resim.filter((x) => x.as).length >= 3) return "Üç çivi var, üçü de dolu.";
    if (!atHome(w)) return "Duvar evde.";
    r.as = true;
    if (p.home.kind === "kira" && !p.home.prop) hemen(w, "civi:sukran"); // the wall is somebody's (sim/people/cakisma.ts)
    return "Astın, geri çekildin, biraz sola aldın, sonra yine sağa. Artık ev senin gibi duruyor.";
  }
  if (what === "sat") {
    if (dayOf(minuteOf(w)) - (h.f.satti ?? -99) < 7) return "Cansu bu hafta bir tane astı bile.";
    if (r.q < 0.42) return "Cansu baktı. \"Bunu sen sakla\" dedi. \"Yıllar sonra lazım olacak.\" Kibar bir hayır.";
    h.f.satti = dayOf(minuteOf(w));
    const got = deger(r.q);
    h.resim.splice(i, 1);
    p.money = r2(p.money + got);
    bump(p, "taninirlik", 0.8);
    return `Cansu ipine astı; iskelede bir çift aldı. ${tl(got)}. Hangi duvarda olduğunu hiç bilmeyeceksin.`;
  }
  h.resim.splice(i, 1);
  return "Yırtmadın. Katladın, çekmecenin en altına koydun; ressamların çöpü odur.";
}

// ---- four pots -----------------------------------------------------------------------------------------------------------------------------------------------
export const ayinda = (b: Bitki, m: number): boolean => b.ay.includes(dateOf(m).mo);
export function ek(w: World, i: number, id: string): string {
  const p = w.player,
    h = hobiOf(w),
    b = bitki(id),
    m = minuteOf(w);
  if (!b || h.saksi[i] || !aletVar(p, "bahce") || !atHome(w)) return "Olmaz.";
  if (!ayinda(b, m)) return `${b.ad} bu ay ekilmez; ekersen de küser.`;
  if (!fromPurse(w, b.tl, "ikram")) return `Tohumu ${tl(b.tl)}.`;
  h.saksi[i] = { id, m, su: dayOf(m), kuru: 0 };
  return `${b.ad} ektin. Toprağı parmağınla kapattın. Şimdi beklemek; bahçenin yüzde doksanı budur.${ilerle(w, "bahce", 4)}`;
}
export function sula(w: World, byItself = false): string {
  const p = w.player,
    h = hobiOf(w),
    m = minuteOf(w),
    day = dayOf(m),
    l = h.saksi.filter((s) => s && s.su < day);
  if (!l.length) return "Bugün suladın. Fazlası da öldürür; sevgi gibi.";
  for (const s of l) {
    s!.su = day;
    s!.kuru = Math.max(0, s!.kuru - 1);
  }
  const up = ilerle(w, "bahce", 4 + l.length);
  h.f.saat = (h.f.saat ?? 0) + 0.25;
  if (byItself) return "";
  p.done.restDay = day;
  bump(p, "moral", 1.5);
  if (kac(p, "bahce") >= 2 && hash(w.seed, day, 9999) < 0.4) duy(w, "cicegin");
  hold(w, "hobi", pratik(p, 12));
  const list = kac(p, "bahce") >= 3 ? HOBILER.bahce.usta : HOBILER.bahce.acemi;
  p.house.laf = `${list[Math.floor(hash(w.seed, m, 10003) * list.length)]}${up}`;
  return "Suladın…";
}
/** How far one of them has come. */
export const boy = (s: NonNullable<Hobiler["saksi"][number]>, m: number): number => clamp((m - s.m) / DAY / bitki(s.id).gun, 0, 1);
export function topla(w: World, i: number): string {
  const p = w.player,
    h = hobiOf(w),
    m = minuteOf(w),
    s = h.saksi[i];
  if (!s || boy(s, m) < 1) return "Daha değil. Baktın diye büyümüyor; yine de bak.";
  const b = bitki(s.id),
    key = s.id === "sogan" ? "biber" : s.id;
  if (b.cicek) h.f.cicek = (h.f.cicek ?? 0) + 1;
  else h.f[`h:${key}`] = (h.f[`h:${key}`] ?? 0) + b.n;
  h.f.eser = (h.f.eser ?? 0) + 1;
  h.f.hasat = (h.f.hasat ?? 0) + 1;
  p.done.hasat = h.f.hasat;
  duy(w, "cicegin", "", 1.3);
  // some of them begin again by themselves
  h.saksi[i] = b.kis || b.cicek ? { ...s, m: m - Math.round(b.gun * 0.45) * DAY } : null;
  return `${b.t}${ilerle(w, "bahce", 14)}`;
}
function saksilar(w: World, m: number): void {
  const p = w.player,
    h = p.hobi!,
    day = dayOf(m),
    mo = dateOf(m).mo;
  h.saksi.forEach((s, i) => {
    if (!s) return;
    const b = bitki(s.id),
      dry = day - s.su > (mo >= 6 && mo <= 9 ? 2 : 4);
    let end = "";
    if ((mo === 12 || mo <= 2) && !b.kis && hash(w.seed, day, i + 9100) < 0.1) end = SAKSI.don;
    else if (dry && ++s.kuru >= 4) end = SAKSI.oldu;
    if (dry) s.m += DAY; // nothing grows on nothing
    if (end) h.saksi[i] = null;
    if ((end || (dry && s.kuru === 2)) && !w.paper && atHome(w)) w.toast = { text: (end || SAKSI.susuz).replace("{ad}", b.ad), tick: w.tick };
  });
}

// ---- six evenings -------------------------------------------------------------------------------------------------------------------------------------------
const sonraki = (m: number, k: Kurs): number => {
  let day = dayOf(m);
  while (dowOf(day * DAY) !== k.gun || day * DAY + k.saat < m + 60) day++;
  return day * DAY + k.saat;
};
export function kursYaz(w: World, id: string): string {
  const h = hobiOf(w),
    k = kursDef(id),
    m = minuteOf(w);
  if (!k || h.kurs) return h.kurs ? "Birine yazılısın; ikisi birden yarım kalır." : "";
  if ((h.f[`k:${id}`] ?? -1e9) > m - 240 * DAY) return "Yeni bitirdin. Hoca da dinlensin.";
  if (!fromPurse(w, k.para, "okul")) return `Altı akşamı ${tl(k.para)}.`;
  h.kurs = { id, n: 0, next: sonraki(m, k), kac: 0 };
  return `Yazıldın. ${k.soz} İlk ders ${dateText(h.kurs.next, false)}, ${clockText(h.kurs.next)}: ${k.yer}.`;
}
export type Kapi = { m: number; x: number; y: number; name: string; label: string };
export function dersNow(w: World): Kapi | null {
  const q = w.player.hobi?.kurs,
    m = minuteOf(w);
  if (!q || m < q.next - 40 || m > q.next + 30) return null;
  const k = kursDef(q.id);
  return { m: q.next, x: k.at[0], y: k.at[1], name: k.yer, label: "Derse gir" };
}
export function dersDo(w: World, ask: (id: string, what: string, own?: boolean) => void): string {
  const q = w.player.hobi?.kurs;
  if (!q || !dersNow(w)) return "";
  if (!q.kim || !w.npcs.some((n) => n.id === q.kim && n.hidden !== "away")) q.kim = arkadas(w, q.id);
  ask(`ders:${q.id}:${q.kim}`, String(q.n), true);
  return "";
}
/** Somebody of the street sits in the same row, all six evenings. */
const arkadas = (w: World, id: string): string => {
  const l = w.npcs.filter((n) => n.hidden !== "away" && n.age >= 18 && n.id !== kursDef(id).hoca && !["sukran", "kenan", "cemil"].includes(n.id));
  return l[Math.floor(hash(w.seed, hashStr(id), dayOf(minuteOf(w)) >> 7) * l.length)]?.id ?? "muzeyyen";
};
export function hobiTale(at: At): Tale | undefined {
  const [k, id = ""] = at.id.split(":");
  if (k !== "ders") return undefined;
  const d = kursDef(id)?.ders[Number(at.what)];
  return d ? ({ id: `${id}${at.what}`, text: d.t, ways: d.ways } as Tale) : undefined;
}
export const dersKimle = (at: At): string => at.id.split(":")[2] ?? "";
export function hobiAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    h = hobiOf(w),
    q = hobiTale(at)!.ways[way],
    c = h.kurs,
    m = minuteOf(w),
    [, id] = at.id.split(":"),
    k = kursDef(id),
    said = ok || !q[4] ? q[2] : q[4]!,
    mate = who(w, dersKimle(at)),
    hoca = who(w, k.hoca);
  let more = "";
  leave(w, ok || !q[4] ? q[3] : (q[5] ?? ""), mate, (word) => {
    if (word.startsWith("xp")) {
      const xp = Number(word.slice(2)) * 2.4;
      if (k.hobi === "yemek") {
        const kit = mutfakOf(w),
          was = kit.lv;
        kit.xp += xp;
        kit.lv = basamak(kit.xp);
        if (kit.lv > was) more = " Mutfakta bir basamak çıktın.";
      } else more = ilerle(w, k.hobi, xp);
    } else if (word === "belge") {
      h.f.belge = (h.f.belge ?? 0) + 1;
      h.f[`k:${id}`] = m;
      more = " Bir de belge verdiler: imzası ıslak, kenarı kıvrık. Duvarda yer açtın.";
      if (k.hobi === "yemek") for (const x of ["yahni", "fasulye"]) if (!mutfakOf(w).bil.includes(x)) {
        mutfakOf(w).bil.push(x);
        break;
      }
      else ilerle(w, k.hobi as HobiId, 40);
    }
  }, (l, v) => (l === "a" ? (bump(p, "sosyallik", v * 0.4), mate && (mate.rel.player = clamp((mate.rel.player ?? 0) + v * 0.6, -100, 100))) : undefined));
  duy(w, "ders");
  p.done.restDay = dayOf(m);
  p.done.atolye = (p.done.atolye ?? 0) + 1;
  h.f.saat = (h.f.saat ?? 0) + 1;
  if (mate) mate.rel.player = clamp((mate.rel.player ?? 0) + 1, -100, 100);
  if (hoca) hoca.rel.player = clamp((hoca.rel.player ?? 0) + 1.5, -100, 100);
  if (c) {
    c.n++;
    c.kac = 0;
    if (c.n >= k.ders.length) h.kurs = null;
    else c.next = sonraki(m + DAY, k);
  }
  hold(w, "hobi", 80);
  p.house.laf = c && h.kurs ? `Haftaya aynı gün, aynı saat. ${k.ders.length - c.n} ders kaldı.` : "Altı akşam bitti. Haftaya o saatte ne yapacağını bilemeyeceksin.";
  return `${said}${more}`.replaceAll("{arkadas}", mate?.title ?? "Yanındaki");
}

// ---- the last Friday of the month ---------------------------------------------------------------------------------------------------------------------------
export function sonCuma(m: number): number {
  // to the end of this month, then back to its last Friday; a month further if that has been
  const last = (from: number): number => {
    let day = from;
    while (dateOf((day + 1) * DAY).mo === dateOf(from * DAY).mo) day++;
    while (dowOf(day * DAY) !== 4) day--;
    return day;
  };
  let f = last(dayOf(m));
  if (f * DAY + hm(20, 30) <= m + 30) {
    let day = dayOf(m);
    while (dateOf(day * DAY).mo === dateOf(m).mo) day++;
    f = last(day);
  }
  return f * DAY + hm(20, 30);
}
export function mikYaz(w: World): string {
  const h = hobiOf(w),
    m = minuteOf(w);
  if (h.f.mik) return "Adın listede. Rıza Usta altını çizmiş, sebebini söylemiyor.";
  if (kac(w.player, "muzik") < 2) return "Rıza Usta sordu: \"Kaç türkün var?\" Sustun. \"İkinci basamakta gel\" dedi, çay koydu.";
  h.f.mik = sonCuma(m);
  return `Adını yazdılar. ${MIKROFON.gel}`;
}
export function mikNow(w: World): Kapi | null {
  const at = w.player.hobi?.f.mik ?? 0,
    m = minuteOf(w);
  return at && m >= at - 35 && m <= at + 40 ? { m: at, x: MIKROFON.at[0], y: MIKROFON.at[1], name: MIKROFON.yer, label: "Mikrofona çık" } : null;
}
/** How many would sit there tonight. */
export const salon = (w: World): number => Math.round(clamp(9 + kac(w.player, "muzik") * 7 + w.player.stats.taninirlik * 0.28 + Math.min(18, (w.player.un?.bakan ?? 0) / 120) + (hobiOf(w).f.sokak ?? 0) * 0.5, 8, 80));
export function mikCal(w: World, el: number | null): string {
  const p = w.player,
    h = hobiOf(w),
    m = minuteOf(w);
  if (!mikNow(w)) return "Mikrofon kapalı.";
  delete h.f.mik;
  const n = salon(w),
    fear = p.heves?.kork.kalabalik ? 0.08 : 0,
    s = clamp(0.16 + kac(p, "muzik") * 0.12 + ((el ?? rnd2(w)) - 0.5) * 0.55 + (h.sarki.length ? 0.06 : 0) + (p.rpg.attr.maske - 4) * 0.015 - fear, 0, 1),
    how = s >= 0.6 ? "iyi" : s >= 0.36 ? "orta" : "kotu",
    list = MIKROFON[how];
  h.f.mikN = (h.f.mikN ?? 0) + 1;
  p.done.mikrofon = h.f.mikN;
  if (how !== "kotu") h.f.alkis = Math.max(h.f.alkis ?? 0, n);
  bump(p, "moral", how === "iyi" ? 12 : how === "orta" ? 5 : -6);
  bump(p, "taninirlik", how === "iyi" ? 3 : 1);
  bump(p, "itibar", how === "iyi" ? 1.5 : 0.3);
  const ozan = who(w, "ozan");
  if (ozan) ozan.rel.player = clamp((ozan.rel.player ?? 0) + (how === "kotu" ? 1 : 4), -100, 100);
  if (how === "iyi") {
    duy(w, "eserin", "mikrofonun başındaki üç dakika");
    if (p.heves?.kork.kalabalik) p.heves.kork.kalabalik.g -= 25;
  } else if (how === "kotu") {
    duy(w, "rezil", "", 0.8);
    korkut(w, "kalabalik", 48);
  }
  const up = ilerle(w, "muzik", 14 + s * 14);
  hold(w, "hobi", 90);
  p.house.laf = `${list[Math.floor(hash(w.seed, m, 10007) * list.length)].replaceAll("{n}", String(n))}${h.sarki.length ? ` “${h.sarki.at(-1)}” artık başkalarının da ağzında.` : ""}${up}`;
  return "Işık üstünde. Ampulü değiştiren yok.";
}

// ---- in a conversation --------------------------------------------------------------------------------------------------------------------------------------
export function hobiOptions(w: World, n: Npc): ConvoOpt[] {
  const p = w.player,
    h = p.hobi,
    out: ConvoOpt[] = [];
  if (!h) return out;
  if (h.f.cicek && (n.rel.player ?? 0) >= 0) out.push({ id: "hob:cicek", label: "Balkondan bir çiçek uzat" });
  if (h.resim.some((r) => !r.as) && (n.rel.player ?? 0) >= 10 && (h.f[`r:${n.id}`] ?? -999) < dayOf(minuteOf(w)) - 60) out.push({ id: "hob:resim", label: "Bir resmini ver" });
  return out;
}
export function hobiSay(w: World, n: Npc, opt: string): string {
  const p = w.player,
    h = hobiOf(w),
    m = minuteOf(w),
    love = p.love.who === n.id;
  if (opt === "hob:cicek") {
    if (!h.f.cicek) return "Elin boş.";
    if (--h.f.cicek <= 0) delete h.f.cicek;
    n.rel.player = clamp((n.rel.player ?? 0) + (love ? 8 : 5), -100, 100);
    if (love) p.love.huzur = Math.min(100, p.love.huzur + 5);
    bump(p, "moral", 2);
    return love ? `${n.title} çiçeği aldı, bir şey demedi, kokladı, yine bir şey demedi. En uzun teşekkür buydu.` : `"Balkondan mı?" dedi ${n.title}. "Balkondan." Parayla alınandan farkını ikiniz de biliyordunuz.`;
  }
  const i = h.resim.reduce((b, r, k) => (r.as ? b : b < 0 || r.q > h.resim[b].q ? k : b), -1),
    r = h.resim[i];
  if (!r) return "Elinde resim yok.";
  h.resim.splice(i, 1);
  h.f[`r:${n.id}`] = dayOf(m);
  h.f.verdi = (h.f.verdi ?? 0) + 1;
  p.done.resimVer = h.f.verdi;
  n.rel.player = clamp((n.rel.player ?? 0) + 3 + r.q * 9, -100, 100);
  bump(p, "maneviyat", 2);
  duy(w, "eserin", `${n.title} duvarındaki resmin`);
  return VERDI[Math.floor(hash(w.seed, m, 10009) * VERDI.length)].replaceAll("{ad}", n.title);
}

// ---- every five minutes -------------------------------------------------------------------------------------------------------------------------------------
export function hobiMinute(w: World, m: number): void {
  const p = w.player,
    h = p.hobi,
    tod = todOf(m);
  if (!h) return;
  // what the bench at home has learnt from the things that gave up (sim/family/ev.ts)
  if (p.ev?.f.usta) {
    ilerle(w, "tamir", p.ev.f.usta);
    delete p.ev.f.usta;
  }
  if (tod === hm(5)) h.f.is0 = isGunu(p);
  if (tod === hm(6, 5) && h.saksi.some(Boolean)) saksilar(w, m);
  // whoever lives by a routine waters them without being told, and so does whoever is at home when one is away for the army
  if (tod === hm(7, 55) && h.saksi.some(Boolean) && ((p.routine.on && !p.held) || w.paper)) sula(w, true);
  if (h.kurs && m > h.kurs.next + 35 && !p.career.at?.id.startsWith("ders:")) {
    const k = kursDef(h.kurs.id);
    h.kurs.kac++;
    if (h.kurs.kac >= 3) h.kurs = null;
    else h.kurs.next = sonraki(m, k);
  }
  if (h.f.mik && m > h.f.mik + 45) delete h.f.mik;
}
export function hobiDates(w: World): { id: string; m: number; title: string; note: string; heavy?: boolean }[] {
  const h = w.player.hobi,
    out: ReturnType<typeof hobiDates> = [];
  if (h?.kurs) out.push({ id: `ders:${h.kurs.id}`, m: h.kurs.next, title: kursDef(h.kurs.id).ad, note: `${kursDef(h.kurs.id).yer} · ${h.kurs.n + 1}. ders` });
  if (h?.f.mik) out.push({ id: "mikrofon", m: h.f.mik, title: "Açık mikrofon", note: MIKROFON.yer, heavy: true });
  return out;
}

const buyuk = (t: string): string => t.charAt(0).toLocaleUpperCase("tr") + t.slice(1);
// ---- the page ------------------------------------------------------------------------------------------------------------------------------------------------
const pct = (v: number): string => `sonraki adım yüzde ${Math.round(v * 20) * 5}`;
export function hobiSheet(w: World): Sheet {
  const p = w.player,
    h = hobiOf(w),
    m = minuteOf(w),
    ids = RAF1,
    c = h.kurs;
  return {
    title: "Elinin işi",
    sub: "Kimse para vermiyor; bu yüzden güzel.",
    lines: ids.filter((id) => aletVar(p, id) || h.k[id]).map((id): [string, string] => [HOBILER[id].ad, `${HOBILER[id].basamak[kac(p, id)]}${kac(p, id) < 5 && h.k[id] ? ` · ${pct(yolu(p, id))}` : ""}`]),
    groups: [
      ...ids.map((id) => {
        const d = HOBILER[id],
          have = aletVar(p, id),
          waiting = p.house.orders.some((o) => o.k === d.alet) || p.house.box.includes(d.alet);
        if (!have) return { title: d.ad, note: `${FURN[d.alet].not} ${who(w, d.kim)?.title ?? ""} bilir.`, actions: [{ id: `getir:${d.alet}`, label: `${FURN[d.alet].name} · ${tl(FURN[d.alet].price)}`, ...(waiting ? { off: "yolda ya da kutuda; “Evi düzenle” ile kur" } : {}) }] };
        const off = calisWhy(w, id);
        if (id === "bahce") return { title: d.ad, actions: [{ id: "sula", label: "Sula, bak · 12 dk", ...(off ? { off } : h.saksi.some((s) => s && s.su < dayOf(m)) ? {} : { off: "bugün suladın" }) }, ...h.saksi.flatMap((s, i) => {
          if (s) {
            const b = bitki(s.id),
              k = boy(s, m);
            return [{ id: `topla:${i}`, label: `${i + 1}. saksı: ${b.ad}${k >= 1 ? " · topla" : ""}`, not: k >= 1 ? "Oldu. Bekletme." : `${s.kuru ? "Susuz kalmış. " : ""}${Math.max(1, Math.ceil(b.gun * (1 - k)))} gün daha.`, ...(k < 1 ? { off: "büyüyor" } : off ? { off } : {}) }];
          }
          return [{ id: `sec:${i}`, label: `${i + 1}. saksı boş · bir şey ek`, ...(off ? { off } : {}) }];
        })] };
        const extra = id === "muzik" ? [{ id: "elle:sokak", label: "Burada çal · 45 dk", ...((q) => (q ? { off: q } : { not: `${buyuk(sokakHali(w).neden.join(", "))}.` }))(sokakWhy(w)) }] : id === "resim" ? [{ id: "tuval", label: atHome(w) ? "Odayı çiz · 70 dk" : "Buranın resmini yap · 70 dk", ...((q) => (q ? { off: q } : {}))(resimWhy(w)) }] : [];
        return { title: d.ad, ...(id === "muzik" && h.sarki.length ? { note: `Şarkıların: ${h.sarki.map((s) => `“${s}”`).join(", ")}.` } : {}), actions: [...(id === "resim" ? [] : [{ id: `elle:${id}`, label: `${d.is} · 55 dk`, ...(off ? { off } : {}) }]), ...extra] };
      }),
      ...(h.f.sec !== undefined && !h.saksi[h.f.sec] ? [{ title: `${h.f.sec + 1}. saksıya ne ekilsin?`, actions: BITKILER.map((b) => ({ id: `ek:${h.f.sec}:${b.id}`, label: `${b.ad} · ${tl(b.tl)}`, not: b.not, ...(ayinda(b, m) ? {} : { off: "bu ay ekilmez" }) })) }] : []),
      ...(h.resim.length ? [{ title: "Resimlerin", actions: h.resim.flatMap((r, i) => [{ id: `as:${i}`, label: `“${r.ad}” · ${r.as ? "duvardan indir" : "duvara as"}`, ...(atHome(w) ? {} : { off: "duvar evde" }) }, ...(r.as ? [] : [{ id: `sat:${i}`, label: `Cansu'ya bırak · ${tl(deger(r.q))}` }])]) }] : []),
      c
        ? { title: kursDef(c.id).ad, note: `${kursDef(c.id).yer}. ${c.n}/${kursDef(c.id).ders.length} ders oldu; sıradaki ${dateText(c.next, false)}, ${clockText(c.next)}.`, actions: [{ id: "birak", label: "Bırak" }] }
        : { title: "Altı akşam, bir bilen", note: "Haftada bir ders. Üç kere üst üste gelmeyenin adı silinir.", actions: KURSLAR.map((k) => ({ id: `kurs:${k.id}`, label: `${k.ad} · ${tl(k.para)}`, not: k.soz, ...((h.f[`k:${k.id}`] ?? -1e9) > m - 240 * DAY ? { off: "yeni bitirdin" } : {}) })) },
      { title: "İkinci raf", note: "Bir daktilo, iki şiş, bir makine, bir dürbün.", actions: [{ id: "go:zanaat", label: "Öbür rafa bak" }] },
      ...(aletVar(p, "muzik") ? [{ title: "Açık mikrofon", note: MIKROFON.gel, actions: [{ id: "mik", label: h.f.mik ? `Adın listede · ${dateText(h.f.mik, false)}` : "Adını yazdır", ...(h.f.mik ? { off: "bekleniyorsun" } : kac(p, "muzik") < 2 ? { off: "iki türkü bilmek ister" } : {}) }] }] : []),
    ],
  };
}
export function hobiPress(w: World, id: string): string {
  const h = hobiOf(w),
    [k, a = "", b = ""] = id.split(":");
  if (k === "getir") return FURN[a] ? order(w, a) : "";
  if (k === "sula") return sula(w);
  if (k === "topla") return topla(w, Number(a));
  if (k === "sec") {
    h.f.sec = Number(a);
    return "Aşağıdan seç. Tohum paketinin üstündeki resme inanma.";
  }
  if (k === "ek") {
    delete h.f.sec;
    return ek(w, Number(a), b);
  }
  if (k === "as" || k === "sat") return resimAct(w, k, Number(a));
  if (k === "kurs") return kursYaz(w, a);
  if (k === "birak") {
    h.kurs = null;
    return "Bıraktın. Sandalyen boş kaldı; birkaç hafta kimse oturmaz.";
  }
  if (k === "mik") return mikYaz(w);
  if (k === "tuval") return resimYap(w, akildan(w));
  if (k === "elle") {
    const el = b === "" ? null : clamp(Number(b) || 0, 0, 1);
    return a === "sokak" ? sokakCal(w, el) : calis(w, a as HobiId, el);
  }
  return "";
}
