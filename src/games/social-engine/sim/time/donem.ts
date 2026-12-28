// What the years bring by themselves: an evening of hail, fifteen seconds in a September, two years indoors, a February, a hundredth birthday; and in any
// year a street without current, a tap without water, a lamp that swings. Each day comes on its own day and at its own hour, to whoever is there. A bag by the
// door, an insurance, a pane of glass, a needle in the arm, a basket on a string: what one has done about it beforehand is what one has when it comes. When
// one may be where is a table of its own (core/genelge.ts). It is asked on the page of sim/play/dis.ts ("donem"); the words are in world/time/donem.ts.
// It comes after the first screen (core/late.ts).
import type { Career, Donem, Npc, World } from "../../core/types.ts";
import { DAY, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { ekmekSaati, evdeKal, genelge, gunNo, kapaliMi } from "../../core/genelge.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { levelIn, monthNo } from "../../core/prices.ts";
import { r2, tl } from "../../core/money.ts";
import { isWinter } from "../../core/season.ts";
import { roomAt } from "../../world/district.ts";
import { postOf } from "../../world/work/jobs.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import { KUPA, type Sahne } from "../../world/play/oyun.ts";
import { AGIR, ASI, ASI_SIRA, BEKCI, CANTA, ERTELE, EVDE, EVDESIN, GENELGE, GUNLER, GUNUN, KAPIDA_KAGIT, NALBUR } from "../../world/time/donem.ts";
import { ageOf, worksOn } from "../work/career.ts";
import { duy } from "../body/duygu.ts";
import { gain } from "../street/fame.ts";
import type { Group, View as Sheet } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { say, visible } from "../people/npc.ts";
import { text } from "../phone.ts";
import { train } from "../rpg.ts";
import { atHome } from "../family/house.ts";
import { bump } from "../stats.ts";
import { clamp, leave, who } from "../people/told.ts";
import { hasFlu } from "./winter.ts";

type At = NonNullable<Career["at"]>;
type Ask = (id: string, what: string, own?: boolean) => void;
type Gun = keyof typeof GUNLER;
export const emptyDonem = (): Donem => ({ gor: {}, canta: [], dask: 0, asi: 0, asiM: 0, cov: null, f: {} });
export const donemOf = (w: World): Donem => (w.player.donem ??= emptyDonem());
/** On which day of the game each of them is; counted once, when somebody first asks (the words come after the first screen). */
let gunler: Record<Gun, number> | null = null;
const no = (k: Gun): number => (gunler ??= Object.fromEntries(Object.entries(GUNLER).map(([x, [d]]) => [x, gunNo(d)])) as Record<Gun, number>)[k];
const sira = (): Gun[] => Object.keys(GUNLER) as Gun[];
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, dayOf(minuteOf(w)), k) * l.length)];
/** Which of them is on this day, if any. */
export const bugun = (m: number): Gun | null => sira().find((k) => no(k) === dayOf(m)) ?? null;

// ---- the days themselves ---------------------------------------------------------------------------------------------------------------------------------------
/** What must be met at the very minute, and what can wait until one is up and has a hand free. */
const ANI = new Set<string>(["dolu", "sarsinti"]);
const disarida = (w: World): boolean => roomAt(Math.floor(w.player.x), Math.floor(w.player.y)) === 0;
const bos = (w: World): boolean => {
  const p = w.player;
  // between the soup and the bill of an evening out one is not to be had either
  return !p.career.at && !p.held && !p.sleepUntil && !w.convo && !w.fight && !w.chase && !p.ride && !p.opening?.at && p.gezi?.plan?.st !== "icinde";
};
const uzak = (w: World): boolean => ["uzak", "memleket", "asker", "cezaevi", "tutuklu", "nezaret", "hastane"].includes(w.player.held ?? "");
/** A car of one's own that stands under the sky. */
const arabasi = (w: World): World["player"]["cars"][number] | undefined => w.player.cars.find((c) => c.k !== "bisiklet" && c.how === "own" && !c.towed && !c.garaj && !c.usta);
function gunuGeldi(w: World, k: Gun, m: number, ask: Ask): void {
  const d = donemOf(w),
    t = todOf(m),
    at = GUNLER[k][1];
  if (d.gor[k] || t < at) return;
  if (ANI.has(k)) {
    // it does not wait: whoever is asleep, inside or away hears of it
    d.gor[k] = m;
    if (k === "sarsinti") d.f.hat = m + hm(22) - at; // nobody's telephone rings until ten at night
    if (k === "dolu") dolu(w, m);
    if (!uzak(w) && bos(w)) return ask(`donem:${k}`, "donem", true);
    if (k === "sarsinti") {
      bump(w.player, "moral", -3);
      say(w, m, uzak(w) ? "Mahallede yer sallanmış: beş virgül sekiz. Herkes iyiymiş; herkes bunu ayrı ayrı yazdı." : "Yer sallandı: beş virgül sekiz. Bitince herkes meydana indi.");
    }
    return;
  }
  if (t > at + 200 && k !== "acildi" && k !== "bitti" && k !== "subat") {
    d.gor[k] = m;
    return;
  }
  if (!bos(w) || (k === "kapandi" && evdeKal(m))) return;
  d.gor[k] = m;
  ask(`donem:${k}`, "donem");
}
/** Ice the size of walnuts: glass, tin and leaves. */
function dolu(w: World, m: number): void {
  const p = w.player;
  say(w, m, "Dolu. Ceviz kadar diyenler var, yumurta kadar diyenler var; arabası olanlar bir şey demiyor.");
  for (const q of p.props) if (q.kind !== "arsa" && hash(w.seed, hashStr(q.id), 4201) < 0.5 && !(q.faults ?? []).some((x) => x.k === "cam")) (q.faults ??= []).push({ k: "cam", m });
  if (p.hobi && !atHome(w)) for (const s of p.hobi.saksi) if (s) s.kuru = Math.min(9, s.kuru + 2);
}

// ---- two years of letters on doors ------------------------------------------------------------------------------------------------------------------------------
/** What there is to do behind one's own door, on which day and at what hour. */
const PLAN: [number, number, string][] = ([
  ["2020-03-26", hm(10, 30), "ekran"], ["2020-03-31", hm(12), "sepet"], ["2020-04-05", hm(18), "maya"], ["2020-04-22", hm(11), "berber"], ["2020-05-06", hm(12), "sepet"],
  ["2020-12-05", hm(12), "sepet"], ["2021-01-14", hm(10, 30), "ekran"], ["2021-05-04", hm(12), "sepet"],
] as const).map(([d, t, id]) => [gunNo(d), t, id]);
/** How many in a hundred thousand of the street are caught by it on a day, by the calendar. */
const DALGA: [number, number][] = ([
  ["2020-03-20", 70], ["2020-06-01", 35], ["2020-09-01", 90], ["2020-11-01", 260], ["2021-01-05", 60], ["2021-03-10", 170], ["2021-04-01", 330], ["2021-05-10", 80], ["2021-07-20", 160], ["2021-12-25", 420],
  ["2022-03-01", 120], ["2022-05-30", 0],
] as const).map(([d, v]) => [gunNo(d), v]);
export function salginRiski(w: World, m: number): number {
  const day = dayOf(m),
    p = w.player,
    d = p.donem;
  if (day < DALGA[0][0]) return 0;
  const base = DALGA.filter(([a]) => a <= day).at(-1)![1] / 100000;
  if (!base) return 0;
  // whoever stands behind a counter meets everybody; whoever has had two needles carries less of it home
  return base * (p.shop?.open || p.career.job ? 1.7 : 1) * ((d?.asi ?? 0) >= 2 ? 0.45 : 1) * (d?.f.kolonya ? 0.9 : 1) * (d?.cov && m - d.cov.m < 200 * DAY ? 0 : 1);
}
/** What had been agreed on for an evening on which the doors are shut: nobody is blamed for it, and whatever was paid comes back. */
function ertele(w: World): void {
  const p = w.player,
    back = (v: number): string => {
      p.fin.bank = r2(p.fin.bank + v);
      return tl(v);
    };
  if (p.gezi?.plan?.st === "soz" && kapaliMi(p.gezi.plan.m)) {
    p.gezi.plan = null;
    text(w, "muhtar", ERTELE.gezi, { kind: "bilgi" });
  }
  if (p.yol?.soz && kapaliMi(p.yol.soz.m)) {
    const v = p.yol.soz.tl;
    p.yol.soz = null;
    text(w, "acente", ERTELE.yol.replace("{tl}", back(v)), { kind: "bilgi" });
  }
  if (p.dis?.tur && kapaliMi(p.dis.tur.m)) {
    const v = KUPA[p.dis.tur.id].giris;
    p.dis.tur = null;
    text(w, "muhtar", ERTELE.kupa.replace("{tl}", back(v)), { kind: "bilgi" });
  }
  const z = p.mah?.parti;
  if (z?.m && !z.on && kapaliMi(z.m)) {
    p.mah!.parti = null;
    p.hunger = clamp(p.hunger - 10, 0, 100);
    text(w, z.kim[0], ERTELE.parti, { kind: "hos" });
  }
  for (const t of p.phone.meets.filter((q) => q.st === "soz" && (evdeKal(q.m) || (q.home && kapaliMi(q.m))))) {
    p.phone.meets = p.phone.meets.filter((q) => q !== t);
    text(w, t.who, ERTELE.bulus, { kind: "hos" });
  }
}
/** For how many days one stays in: it was fourteen, then ten, then seven. */
const kacGun = (m: number): number => (dayOf(m) < gunNo("2021-01-01") ? 14 : dayOf(m) < gunNo("2022-01-01") ? 10 : 7);
export const evdemi = (w: World, m = minuteOf(w)): boolean => (w.player.donem?.cov?.ev ?? 0) > m;
function salginGunu(w: World, m: number, ask: Ask): void {
  const p = w.player,
    d = donemOf(w),
    day = dayOf(m),
    t = todOf(m);
  if (d.cov && d.cov.ev > m) {
    if (t === hm(11)) {
      const l = one(w, EVDESIN, 4211);
      w.toast = { text: l, tick: w.tick };
      if (l.startsWith("Kapıda çorba")) p.hunger = clamp(p.hunger - 30, 0, 100);
    }
    return;
  }
  if (d.cov && !d.cov.iyi && d.cov.ev <= m && bos(w) && t >= hm(8) && t < hm(12)) {
    d.cov.iyi = 1;
    return ask("donem:iyi", "donem");
  }
  if (t === hm(15) && !d.f.hastaysa && hash(w.seed, day, 4217) < salginRiski(w, m)) d.f.hastaysa = m;
  if (d.f.hastaysa && bos(w) && t >= hm(9) && t < hm(22)) {
    delete d.f.hastaysa;
    return ask("donem:hasta", "donem", true);
  }
  for (const [n, at, id] of PLAN) if (n === day && t >= at && t < at + 180 && !d.gor[`${id}:${n}`] && bos(w)) {
    d.gor[`${id}:${n}`] = m;
    if (id === "ekran" && !p.career.job && !p.love.kids.length && !p.school.at) return;
    return ask(`donem:${id}`, "donem");
  }
  // whose turn it is
  if (t === hm(10) && d.asi === 0 && !d.f.sira && ASI_SIRA.some(([a, yas]) => gunNo(a) <= day && ageOf(w) >= yas)) {
    d.f.sira = m;
    text(w, "saglik", ASI.sms, { kind: "bilgi" });
  }
  if (t === hm(10) && d.asi === 1 && day === dayOf(d.asiM) + 21) text(w, "saglik", ASI.ikinci, { kind: "bilgi" });
}
export const asiOlur = (w: World, m = minuteOf(w)): boolean => {
  const d = w.player.donem;
  return !!d && ((d.asi === 0 && !!d.f.sira) || (d.asi === 1 && dayOf(m) >= dayOf(d.asiM) + 21)) && !evdemi(w, m);
};
/** What one is out for, if it is something one may be out for: a dog on its lead, a post that has to be there, a parcel with somebody's name on it,
 *  medicine, and by day whatever can be walked to and carried home. A bench is not on the list. */
export function nedeni(w: World, m: number): keyof typeof BEKCI.neden | "" {
  const p = w.player,
    dog = p.mah?.kopek && !p.mah.kopek.emanet ? w.dogs?.find((q) => q.id === p.mah!.kopek!.id) : undefined,
    t = todOf(m),
    j = p.career.job && worksOn(p.career, dayOf(m) - (postOf(p.career.job.post).to < postOf(p.career.job.post).from && t < DAY / 2 ? 1 : 0)) ? postOf(p.career.job.post) : null,
    // an hour on either side of the hours one is needed in, over midnight as well
    near = (a: number, b: number): boolean => ((t - a + 60 + DAY) % DAY) <= ((b - a + DAY) % DAY) + 120;
  if (dog && Math.hypot(dog.x - p.x, dog.y - p.y) < 4) return "kopek";
  if ((j && near(j.from, j.to)) || (p.shop && near(p.shop.open[0], p.shop.open[1]))) return "is";
  if (p.phone.gig || p.errand) return "emanet";
  if (m - (p.donem?.f.elde ?? -1e9) < 45) return "donus"; // and whoever has handed it over has to get home
  if (hasFlu(p, m)) return "hasta";
  return ekmekSaati(m) && p.on === null && !p.seat ? "ekmek" : "";
}
/** Out of doors at an hour at which nobody is: the first time a word, after that a paper, and never two of them in one week. */
function sokakta(w: World, m: number): void {
  const p = w.player,
    d = donemOf(w);
  if (!disarida(w) || p.held || p.sleepUntil || p.career.at || todOf(m) % 15) return;
  if (d.f.ekip === dayOf(m) || hash(w.seed, m, 4219) > 0.08) return;
  const why = nedeni(w, m);
  d.f.ekip = dayOf(m);
  if (why) {
    // whoever has a reason is asked for it now and then, and goes on
    if (dayOf(m) - (d.f[`n:${why}`] ?? -99) >= 6) w.toast = { text: one(w, BEKCI.neden[why], 4223), tick: w.tick };
    d.f[`n:${why}`] = dayOf(m);
    return;
  }
  d.f.ikaz = (d.f.ikaz ?? 0) + 1;
  if (d.f.ikaz === 1) {
    w.toast = { text: BEKCI.ilk, tick: w.tick };
    return;
  }
  if (m - (d.f.makbuz ?? -1e9) < 7 * DAY) {
    w.toast = { text: one(w, BEKCI.yine, 4227), tick: w.tick };
    return;
  }
  d.f.makbuz = m;
  // 3.150 lira by the law on public health of 1930; half of it here, said in the lira of that spring
  const fine = Math.round(3150 / levelIn(monthNo(m)) / 10) * 5;
  fromPurse(w, Math.min(fine, p.money + p.fin.bank), "ceza");
  w.toast = { text: BEKCI.ceza.replace("{tl}", tl(fine)), tick: w.tick };
  bump(p, "itibar", -1);
}

// ---- in any year -------------------------------------------------------------------------------------------------------------------------------------------------------
/** Until when the street has no current, and its taps no water. */
export const karanlik = (w: World, m = minuteOf(w)): boolean => (w.player.donem?.f.karanlik ?? 0) > m;
export const susuz = (w: World, m = minuteOf(w)): boolean => (w.player.donem?.f.susuz ?? 0) > m;
/** Which of the three comes on a day: about three evenings without light a year, one or two days without water, a lamp that swings once in three. */
export function gelir(w: World, day: number): "elektrik" | "su" | "hafif" | "" {
  if (day < 24 || sira().some((k) => Math.abs(no(k) - day) < 6)) return "";
  const r = hash(w.seed, day, 4229),
    wet = isWinter(day * DAY) || w.weather.kind === "rain";
  return r < (wet ? 0.016 : 0.0065) ? "elektrik" : r > 0.9955 ? "su" : r > 0.9946 ? "hafif" : "";
}
function herYil(w: World, m: number, ask: Ask): void {
  const day = dayOf(m),
    k = gelir(w, day),
    t = todOf(m);
  if (!k) return;
  const at = k === "elektrik" ? hm(19) + Math.floor(hash(w.seed, day, 4231) * 150) : k === "su" ? hm(9, 40) : hm(20, 30) + Math.floor(hash(w.seed, day, 4233) * 120),
    d = donemOf(w);
  if (t < at || d.f[k] === day) return;
  if (t > at + 90) return void (d.f[k] = day);
  if (t === at || !d.f[`${k}O`]) {
    // it happens whether or not one is there
    d.f[`${k}O`] = 1;
    if (k === "elektrik") {
      d.f.karanlik = m + 100 + Math.floor(hash(w.seed, day, 4237) * 170);
      say(w, m, "Elektrik gitti. Bütün sokak; sigorta değil, trafo.");
      if (w.player.mutfak && hash(w.seed, day, 4239) < 0.5) for (const q of w.player.mutfak.dolap) q.m -= DAY; // a refrigerator that has stood open to the dark
    } else if (k === "su") {
      d.f.susuz = day * DAY + hm(19, 30);
      say(w, m, "Sular kesildi. Muhtarlığın camında bir kâğıt: \"Arıza.\" Başka bir şey yazmıyor.");
    }
  }
  if (uzak(w) || !bos(w)) return;
  d.f[k] = day;
  delete d.f[`${k}O`];
  ask(`donem:${k}`, "donem");
}

// ---- every minute ------------------------------------------------------------------------------------------------------------------------------------------------------------
export function donemMinute(w: World, m: number, ask: Ask): void {
  const p = w.player,
    day = dayOf(m);
  // light and water come back whether or not anybody has asked about them
  if (p.donem?.f.karanlik && m >= p.donem.f.karanlik) delete p.donem.f.karanlik;
  if (p.donem?.f.susuz && m >= p.donem.f.susuz) delete p.donem.f.susuz;
  if (w.paper) return donemPaper(w, m);
  if (p.donem?.f.sus) return;
  const k = bugun(m);
  if (k) gunuGeldi(w, k, m, ask);
  const d = p.donem;
  if (d?.gor.sarsinti === undefined ? false : dayOf(d!.gor.sarsinti) === day && todOf(m) >= hm(14, 30) && todOf(m) < hm(18) && !d!.gor.meydan && bos(w)) {
    d!.gor.meydan = m;
    return ask("donem:meydan", "donem");
  }
  if (d?.gor.sarsinti !== undefined && !d.gor.catlak && day > dayOf(d.gor.sarsinti) && day < dayOf(d.gor.sarsinti) + 9 && todOf(m) >= hm(9) && todOf(m) < hm(21) && atHome(w) && bos(w)) {
    d.gor.catlak = m;
    return ask("donem:catlak", "donem");
  }
  if (m % 10 === 0 && genelge(m)) ertele(w);
  if (day >= no("haber") && day <= DALGA.at(-1)![0]) {
    salginGunu(w, m, ask);
    if (p.phone.gig || p.errand) donemOf(w).f.elde = m;
    if (evdeKal(m)) sokakta(w, m);
  }
  // whoever has been told to stay in and does not
  if (d?.cov && d.cov.ev > m && disarida(w) && !p.held && !p.sleepUntil && d.f.cikti !== day) {
    d.f.cikti = day;
    bump(p, "maneviyat", -3);
    w.toast = { text: "Telefonun titredi: \"Evde kalmanız gereken gün sayısı değişmedi.\" Telefon senden daha çok utandı.", tick: w.tick };
    const n = w.npcs.filter((q) => visible(q) && Math.hypot(q.x - p.x, q.y - p.y) < 6)[0];
    if (n && hash(w.seed, day, 4241) < 0.4) Object.assign(n, { flu: m + 6 * DAY });
  }
  if (!p.career.at) herYil(w, m, ask);
}
/** The same days in a year that is only told: they have been, and somebody says so. */
export function donemPaper(w: World, m: number): void {
  const k = bugun(m);
  if (!k || todOf(m) !== GUNLER[k][1] - (GUNLER[k][1] % 60)) return;
  const d = donemOf(w);
  if (d.gor[k]) return;
  d.gor[k] = m;
  if (k === "dolu") dolu(w, m);
  if (k === "subat" || (k === "sarsinti" && w.player.ucus?.yurt !== "pl")) bump(w.player, "moral", -3);
  // whoever was born in Poland and is there hears of the two years that were everybody's, and not of a hailstorm over Daramcık
  if (YILDAN[k] && (HERKESIN.has(k) || w.player.ucus?.yurt !== "pl")) w.feed.push({ m, text: YILDAN[k]! });
  if (k === "bitti" && d.asi === 0 && ageOf(w) >= 18) Object.assign(d, { asi: 2, asiM: m });
}
const HERKESIN = new Set<Gun>(["kapandi", "bitti"]);
const YILDAN: Partial<Record<Gun, string>> = {
  dolu: "Temmuzda bir akşam dolu yağdı; ceviz kadar. Sokakta herkesin bir cam hikâyesi var.",
  sarsinti: "Eylülde yer sallandı. On beş saniye. Bütün mahalle o gün meydanda çay içti.",
  kapandi: "Martta kapılara birer kâğıt asıldı, herkes eve girdi. Pencereler hiç bu kadar konuşmamıştı.",
  bitti: "Temmuzda kâğıtlar kapılardan indi. Yerleri açık renk kaldı.",
  subat: "Şubatta üç gece koli yapıldı. Kimse saymadı, herkes sayıyı biliyor.",
  yuzuncu: "Ekim sonunda meydandan yüz dört fener geçti.",
};

// ---- the page of it ---------------------------------------------------------------------------------------------------------------------------------------------------------------
export function donemSahne(w: World, id: string): Sahne | undefined {
  const l = [...GUNUN, ...EVDE].filter((q) => q.id === id);
  if (l.length < 2) return l[0];
  return id === "dolu" ? l.find((q) => q.need === (arabasi(w) && disaridaMi(w) ? "araba" : "yaya")) : l.find((q) => q.need === (disarida(w) ? "dis" : "ic"));
}
/** A car that is not in a garage is under the sky, wherever one is oneself. */
const disaridaMi = (w: World): boolean => !!arabasi(w);
const EKSIK = (w: World): number => CANTA.length - (w.player.donem?.canta.length ?? 0);
export function donemTale(w: World, at: At): Tale | undefined {
  const s = donemSahne(w, at.id.split(":")[1]);
  if (!s) return undefined;
  const d = w.player.donem,
    ways = s.ways.filter((q) => !/!canta|!bakildi.*p2|p240/.test(q[3]) || (/!canta/.test(q[3]) ? EKSIK(w) <= 0 : (d?.dask ?? 0) > minuteOf(w))).filter((q) => !/!geri/.test(q[3]) || !!d?.f.bardak);
  return { id: s.id, text: w.player.house.items.some((i) => i.k === "hali") ? s.t : s.t, ways: ways.map((q) => (q[3].includes("!hali") && !w.player.house.items.some((i) => i.k === "hali") ? [q[0].replace("Halıyı", "Battaniyeyi"), q[1], q[2].replace("Salonun halısı arabanın üstünde, sen halının üstünde.", "Yatağın battaniyesi arabanın üstünde, sen battaniyenin üstünde.").replace("halıda elli", "battaniyede elli"), ...q.slice(3)] : q)) } as Tale;
}
export const donemBaslik = (at: At): string => {
  const k = at.id.split(":")[1];
  return (
    ({ dolu: "27 Temmuz", sarsinti: "13.59", meydan: "Meydan", catlak: "Duvarda bir çizgi", haber: "Gece haberleri", kapandi: "Karabatak'ın camı", alkis: "Saat dokuz", kuyruk: "Saat on", acildi: "1 Haziran", bitti: "1 Temmuz", subat: "6 Şubat", misafir: "İkinci kat", yuzuncu: "29 Ekim", sepet: "Üçüncü kattan", ekran: "On altı kare", maya: "Maya", berber: "Aynada biri", hasta: "Kahve kokmuyor", iyi: "Kahve", elektrik: "Elektrik gitti", su: "Su yok", hafif: "Avize" }) as Record<string, string>
  )[k] ?? "Yıllar";
};
const YASLI = ["muzeyyen", "halil", "ismet", "feride", "nuri", "sukran"];
const sev = (w: World, id: string, v: number): void => {
  const n = who(w, id);
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + v, -100, 100);
};
export function donemAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    d = donemOf(w),
    m = minuteOf(w),
    k = at.id.split(":")[1],
    x = donemTale(w, at)!.ways[way],
    good = ok || !x[4],
    car = arabasi(w),
    eski: Npc | undefined = who(w, one(w, YASLI, 4243)),
    got = leave(w, good ? x[3] : (x[5] ?? ""), undefined, (word) => {
      if (word === "hali" && car) car.cond = Math.max(8, car.cond - 1.5);
      else if (word === "cam" && car) {
        car.cond = Math.max(8, car.cond - 17);
        d.f.kuyruk = m + 12 * DAY;
      } else if (word === "buz") d.f.buz = m;
      else if (word === "feride") sev(w, "feride", 9);
      else if (word === "dogru") {
        d.f.dogru = 1;
        train(w, "irade", 6);
      } else if (word === "bilek") {
        if (p.govde) p.govde.sakat = Math.max(p.govde.sakat, m + 9 * DAY);
      } else if (word === "video") {
        if (p.un?.as.length) gain(w, 60);
      } else if (word === "canta") {
        d.canta = d.canta.filter((q) => !["su", "biskuvi", "battaniye"].includes(q));
        for (const n of w.npcs) if (visible(n)) n.rel.player = clamp((n.rel.player ?? 0) + 2, -100, 100);
        p.done.canta = (p.done.canta ?? 0) + 1;
      } else if (word === "nuri") sev(w, "nuri", 10);
      else if (word === "bakildi") d.f.bakildi = m;
      else if (word === "kolonya") d.f.kolonya = 1;
      else if (word === "erzak") p.inv.erzak = Math.min(14, (p.inv.erzak ?? 0) + 8);
      else if (word === "bardak") {
        d.f.bardak = 1;
        sev(w, "riza", 6);
      } else if (word === "geri") {
        delete d.f.bardak;
        sev(w, "riza", 12);
      } else if (word === "riza") sev(w, "riza", 10);
      else if (word === "sukran") sev(w, "sukran", 7);
      else if (word === "cemil") sev(w, "cemil", 6);
      else if (word === "ekmek") {
        if (p.mutfak) p.mutfak.xp += 14;
      } else if (word === "liste") for (const id of YASLI) sev(w, id, 5);
      else if (word === "yasli" && eski) {
        sev(w, eski.id, 8);
        p.done.yasli = (p.done.yasli ?? 0) + 1;
      } else if (word === "risk") {
        if (hash(w.seed, dayOf(m), 4247) < 0.16) d.f.hastaysa = m + 5 * DAY;
      } else if (word === "sac") d.f.sac = m;
      else if (word === "koli" || word === "kan") {
        p.done.yardim = (p.done.yardim ?? 0) + 1;
        p.done[word] = (p.done[word] ?? 0) + 1;
      } else if (word === "usu") p.cold = clamp((p.cold ?? 0) + 24, 0, 100);
      else if (word === "meryem") d.f.meryem = 1;
      else if (word === "merdiven") for (const n of w.npcs.filter((q) => visible(q)).slice(0, 6)) sev(w, n.id, 4);
      else if (word === "cesme") sev(w, "sukran", 3);
      else if (word === "kir") p.closet.kir = Math.min(100, p.closet.kir + 16);
      else if (word === "tazele") d.f.tazele = m;
      else if (word === "tencere" && eski) sev(w, eski.id, 6);
      else if (word === "ev" || word === "gezdi") hastalan(w, m, word === "ev");
      else if (word === "haber") for (const n of w.npcs.filter((q) => (q.rel.player ?? 0) > 20).slice(0, 5)) sev(w, n.id, 3);
    }, (letter, v) => {
      if (letter === "z") train(w, "zihin", v * 5);
    });
  if (k === "sarsinti") duy(w, "yersallandi");
  else if (k === "subat") duy(w, "subat");
  else if (k === "acildi" || k === "bitti" || k === "yuzuncu") duy(w, "acildi");
  p.done.donem = (p.done.donem ?? 0) + 1;
  return `${good ? x[2] : x[4]!}${got ? ` ${got}` : ""}`;
}
/** Down with it: a fever like the flu's, of which the lungs may make something worse (sim/body/fate.ts) unless there are two needles in the arm. */
function hastalan(w: World, m: number, evde: boolean): void {
  const p = w.player,
    d = donemOf(w);
  d.cov = { m, ev: m + kacGun(m) * DAY };
  p.body.flu = m + 9 * DAY;
  p.body.fluMed = d.asi >= 2;
  if (!evde) for (const n of w.npcs.filter((q) => visible(q)).slice(0, 3)) Object.assign(n, { flu: m + 7 * DAY });
  if (!p.body.fluMed && (ageOf(w) >= 58 || p.stats.saglik < 40)) text(w, "sukran", AGIR, { kind: "bilgi" });
}

// ---- counters ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Whatever is for pleasure and has a door of its own. */
const EGLENCE = new Set(["kahve", "hamam", "halisaha", "sokhane", "gece", "salon", "jeton", "luna", "bulusma", "agac", "kutup", "program", "amhane", "berber", "acente", "sandal"]);
export function kapida(w: World, id: string, m = minuteOf(w)): string {
  if (!EGLENCE.has(id) || !kapaliMi(m)) return "";
  const g = genelge(m)!;
  if (id === "berber" && g.id > 1) return ""; // the barbers were the first to be let open again
  return KAPIDA_KAGIT[Math.floor(hash(w.seed, hashStr(id), g.id) * KAPIDA_KAGIT.length)].replaceAll("{ad}", GENELGE[g.id]);
}
export const cantaTam = (w: World): boolean => EKSIK(w) <= 0;
export function nalburSheet(w: World): Sheet {
  const m = minuteOf(w),
    d = w.player.donem,
    has = d?.canta ?? [],
    open = todOf(m) >= hm(8, 30) && todOf(m) < hm(19) && (dayOf(m) + 1) % 7 !== 6;
  return {
    title: NALBUR.ad, sub: NALBUR.alt, closed: open ? undefined : "Kepenk inik. Hasan Abi'nin çekici içeride susuyor.",
    lines: [["Kapıdaki çanta", `${has.length}/${CANTA.length}`]],
    groups: !open ? [] : [{
      title: "Kapının yanında duracak çanta", note: has.length >= CANTA.length ? NALBUR.tam : NALBUR.not,
      actions: CANTA.map((q) => ({ id: `canta:${q.id}`, label: has.includes(q.id) ? q.ad : `${q.ad} · ${tl(q.tl)}`, note: q.not, ...(has.includes(q.id) ? { off: "çantada" } : {}) })),
    }],
  };
}
export function nalburPress(w: World, id: string): string {
  const [k, v] = id.split(":"),
    q = k === "canta" ? CANTA.find((x) => x.id === v) : undefined;
  if (!q || nalburSheet(w).closed) return "";
  const d = donemOf(w);
  if (d.canta.includes(q.id)) return "";
  if (!fromPurse(w, q.tl, "ev")) return "Cebin yetmedi. Hasan Abi rafa geri koydu, kenara ayırdı.";
  d.canta.push(q.id);
  if (cantaTam(w)) {
    w.player.done.canta8 = (w.player.done.canta8 ?? 0) + 1;
    bump(w.player, "moral", 3);
    return NALBUR.tam;
  }
  return `${q.ad}: çantada. ${q.not}`;
}
/** What the policy for the walls costs a year, for one's own home and whatever else one owns. */
const evler = (w: World): number => w.player.props.filter((q) => q.kind !== "arsa").length + (w.player.home.prop && !w.player.props.some((q) => q.id === w.player.home.prop) ? 1 : 0);
export const daskTl = (w: World): number => evler(w) * 118;
export function daskGrup(w: World): Group[] {
  const n = evler(w),
    till = w.player.donem?.dask ?? 0,
    m = minuteOf(w);
  return n ? [{ title: NALBUR.dask, note: NALBUR.daskNot, actions: [{ id: "dask", label: `${n} kapı, bir yıl · ${tl(daskTl(w))}`, ...(till > m + 30 * DAY ? { off: dateText(till, true) } : {}) }] }] : [];
}
export function daskPress(w: World): string {
  const v = daskTl(w),
    d = donemOf(w),
    m = minuteOf(w);
  if (!v || d.dask > m + 30 * DAY || !fromPurse(w, v, "ev")) return "Olmadı.";
  d.dask = Math.max(m, d.dask) + 365 * DAY;
  return `Poliçe yazıldı, ${dateText(d.dask, true)} gününe kadar. Duvar da rahatladı; öyle geldi sana.`;
}
export function asiGrup(w: World): Group[] {
  const d = w.player.donem,
    m = minuteOf(w);
  if (!d || (!d.f.sira && !d.asi) || d.asi >= 2) return [];
  return [{ title: ASI.grup, note: ASI.not, actions: [{ id: "asi", label: d.asi ? "İkinci doz" : "Birinci doz", ...(asiOlur(w, m) ? {} : { off: evdemi(w, m) ? "önce iyileş" : dateText((dayOf(d.asiM) + 21) * DAY, false) }) }] }];
}
export function asiPress(w: World): string {
  if (!asiOlur(w)) return "Sıran gelmedi.";
  const d = donemOf(w);
  d.asi++;
  d.asiM = minuteOf(w);
  w.player.energy = clamp(w.player.energy - 8, 4, 100);
  bump(w.player, "moral", 4);
  w.player.done.asi = d.asi;
  return ASI.oldu[d.asi - 1];
}

// ---- what others ask of it ------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Nobody rings and nobody is rung: the lines are down until ten at night. */
export const hatYok = (w: World, m = minuteOf(w)): boolean => (w.player.donem?.f.hat ?? 0) > m;
export function donemLines(w: World): [string, string][] {
  const d = w.player.donem,
    m = minuteOf(w);
  if (!d) return [];
  return [
    ...(d.cov && d.cov.ev > m ? [["Evdesin", `${dateText(d.cov.ev, false)} gününe kadar`] as [string, string]] : []),
    ...(d.canta.length ? [["Kapıdaki çanta", `${d.canta.length}/${CANTA.length}`] as [string, string]] : []),
    ...(d.asi ? [["Aşı", d.asi > 1 ? "iki doz" : "bir doz"] as [string, string]] : []),
    ...(d.f.buz ? [["Buzlukta", "27 Temmuz 2017'den bir dolu tanesi"] as [string, string]] : []),
    ...(d.f.bardak ? [["Rafta", "Rıza Usta'nın bardağı; açılınca gidecek"] as [string, string]] : []),
  ];
}
export function donemDates(w: World): { id: string; m: number; title: string; note: string }[] {
  const d = w.player.donem,
    m = minuteOf(w);
  return d?.asi === 1 && dayOf(d.asiM) + 21 >= dayOf(m) ? [{ id: "asi", m: (dayOf(d.asiM) + 21) * DAY + hm(11), title: "Aşı, ikinci doz", note: "Köşe Han, giriş kat" }] : [];
}
/** What a year is told of on a day like this, for whoever wants to know why nobody is in the street. */
export const kagit = (w: World, m = minuteOf(w)): string => {
  const g = genelge(m);
  return g ? GENELGE[g.id] : "";
};
