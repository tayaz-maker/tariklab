// The places with a name of their own (world/street/semt.ts), and what one does at each: a night-club in a cellar, a house at the end of a blind alley, a
// florist, a spring, a tea garden under a plane tree, a kiosk, a tower in the sea, a pier with a motor-boat. Each takes time or money or both, and
// leaves something behind in more than one other corner of a life. What happens behind a door stays behind it. It comes after the first screen.
import type { Npc, World } from "../../core/types.ts";
import { dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { rnd2, rint2, pick2 } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { dative } from "../../core/suffix.ts";
import { ADRES, AGIZ, SOZ } from "../../world/street/semt.ts";
import { ITEMS } from "../../world/people.ts";
import { areaName, isSheltered } from "../../world/district.ts";
import type { Action, View } from "../money/finance.ts";
import { ageOf } from "../work/career.ts";
import { fromPurse } from "../money/estate.ts";
import { gece, onceDoktor } from "../body/bulas.ts";
import { kuleYari } from "../people/cakisma.ts";
import { NIGHTS, nightAct } from "../play/night.ts";
import { strayed } from "../family/life.ts";
import { icti } from "../body/saat.ts";
import { lodos } from "../body/fate.ts";
import { isRaining, visible } from "../people/npc.ts";
import { pep } from "../player.ts";
import { dansEt, kabinGrup, kabinYap, kapida, karaokeGrup, karaokeYap } from "../play/pist.ts";
import { train } from "../rpg.ts";
import { bump, unwind } from "../stats.ts";
import { STUFF, bodyLine, consume, has, hold } from "../body/vice.ts";

export const UCRET = { kapi: 20, bira: 14, kahve: 20, papatya: 10, gul: 25, buket: 45, cay: 2, gozleme: 9, kule: 5, motor: 6, dondurma: 3, kondom: 3 };
const within = (m: number, a: number, b: number): boolean => (a < b ? todOf(m) >= a && todOf(m) < b : todOf(m) >= a || todOf(m) < b);
/** The night an hour belongs to: until five in the morning it is still the one before. */
const night = (m: number): number => dayOf(m - hm(5));
const ACIK: Record<string, (w: World, m: number) => string> = {
  sokhane: (_, m) => ([3, 4, 5].includes(dowOf(m - hm(5))) && within(m, hm(22), hm(4)) ? "" : "Kapalı; kapıda perşembe yazıyor"),
  amhane: (_, m) => (within(m, hm(21), hm(4)) ? "" : "Perdeler kapalı; zil çalmıyor"),
  cicekci: (_, m) => (within(m, hm(8), hm(20)) ? "" : "Kovalar içeride"),
  cesme: () => "",
  agac: (_, m) => (within(m, hm(8), hm(23)) ? "" : "Sandalyeler ters çevrilmiş"),
  amivar: (_, m) => (within(m, hm(8), hm(22)) ? "" : "Kepenk inik"),
  sikkale: (w, m) => (!within(m, hm(9), hm(18, 30)) ? "Kapısı kilitli" : isRaining(w, m) || lodos(w, dayOf(m)) ? "Rüzgâr var; bugün kimse çıkmıyor" : ""),
  kangele: () => "",
  motor: () => "",
};
const sefer = (w: World, m: number): string => (!within(m, hm(8), hm(21)) ? "sabahı bekle" : lodos(w, dayOf(m)) ? "lodosta kalkmıyor" : "");
const like = (n: Npc, v: number): void => void (n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v)));
const near = (w: World, r: number): Npc[] => w.npcs.filter((n) => visible(n) && Math.hypot(n.x - w.player.x, n.y - w.player.y) < r);
/** Whoever one would send flowers to: the one at home first, then the nearest, then somebody who is cross. */
function kime(w: World): Npc[] {
  const p = w.player,
    love = p.love.who && p.love.stage ? w.npcs.find((n) => n.id === p.love.who) : undefined,
    rest = w.npcs.filter((n) => n !== love && p.met[n.id]),
    dear = [...rest].filter((n) => (n.rel.player ?? 0) >= 18).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0) || a.id.localeCompare(b.id)).slice(0, 4),
    cross = [...rest].filter((n) => (n.rel.player ?? 0) <= -15).sort((a, b) => (a.rel.player ?? 0) - (b.rel.player ?? 0) || a.id.localeCompare(b.id)).slice(0, 2);
  return [...(love ? [love] : []), ...dear, ...cross];
}
const single = (w: World): boolean => w.player.love.stage < 2;

export function semtView(w: World, id: string): View {
  const p = w.player,
    m = minuteOf(w),
    day = dayOf(m),
    all = p.money + p.fin.bank,
    can = (v: number): { off?: string } => (all < v ? { off: "yetmiyor" } : {}),
    shut = ACIK[id]?.(w, m) ?? "",
    out = (groups: View["groups"], lines: [string, string][] = [["Cebinde", tl(p.money)]]): View => ({ title: ADRES[id].ad, sub: ADRES[id].alt, lines, closed: shut || undefined, groups: shut ? [] : groups });
  if (id === "sokhane") {
    const paid = p.done.sokGece === night(m),
      met = p.done.sokBiri === night(m);
    return out(paid ? [
      { title: "Pist", note: "Yarım saati geçince saatin de terler.", actions: [{ id: "dans", label: "Piste çık · otuz beş dakika", ...(p.energy < 14 ? { off: "ayakların istemiyor" } : {}) }, { id: "danszar", label: "Kalabalığın içinde salın", ...(p.energy < 14 ? { off: "ayakların istemiyor" } : {}) }] },
      ...kabinGrup(w),
      ...karaokeGrup(w),
      { title: "Bar", actions: [{ id: "bira", label: `Bira · ${tl(UCRET.bira)}`, ...can(UCRET.bira) }, { id: "su", label: "Bir bardak su · barmen bedava verir" }, { id: "koltuk", label: "Köşede otur, bak" }] },
      { title: "Biri", note: "Buradaki herkes on sekizini geçmiş; Metin kapıda bakıyor.", actions: met ? [{ id: "gece", label: single(w) ? "Birlikte çıkın" : "Birlikte çıkın · evde biri bekliyor" }] : [{ id: "yaklas", label: "Birine yaklaş · Karizma", ...(p.done.sokDene === night(m) ? { off: "bu gecelik yeter" } : {}) }] },
    ] : [{ title: "Kapı", note: ageOf(w) >= 55 ? "Metin kimliğine baktı, sana baktı, \"abi hoş geldin\" dedi. Biraz fazla saygılıydı." : "Metin kimliğine bakıyor.", actions: [{ id: "gir", label: `Gir · ${tl(UCRET.kapi)}`, ...(p.body.alkol >= 75 ? { off: "\"Bu hâlde olmaz,\" dedi Metin" } : can(UCRET.kapi)) }] }], [["Cebinde", tl(p.money)], ["Hâlin", bodyLine(p, m) || "ayıksın"]]);
  }
  if (id === "amhane") {
    const n = NIGHTS.daire;
    return out([
      { title: "İçeri", note: `Burada kural bellidir: kondomsuz olmaz. Yanında yoksa hesaba yazarlar. Kapı kapanır; gerisi anlatılmaz.`, actions: [{ id: "gece", label: `Geceyi burada geçir · ${tl(n.price + (has(p, "kondom") ? 0 : UCRET.kondom))}`, ...(onceDoktor(w) ? { off: "\"Önce doktor,\" dedi Nermin Hanım" } : p.money < n.price + UCRET.kondom ? { off: "cebinde yok" } : {}) }] },
      { title: "Salon", actions: [{ id: "kahve", label: `Nermin Hanım'la bir kahve · ${tl(UCRET.kahve)}`, ...(p.done.amKahve === night(m) ? { off: "içtiniz" } : can(UCRET.kahve)) }] },
    ]);
  }
  if (id === "cicekci") {
    const list = kime(w);
    return out([
      ...(list.length ? [{ title: "Birine", note: "Çırak götürür, kartı sen yazarsın; yazmazsan da anlarlar.", actions: list.map((n, i): Action => ({ id: `ver:${n.id}`, label: `${n.title}: ${i === 0 && p.love.who === n.id ? "buket" : (n.rel.player ?? 0) < 0 ? "gül, barışmak için" : "gül"} · ${tl(p.love.who === n.id ? UCRET.buket : UCRET.gul)}`, ...can(p.love.who === n.id ? UCRET.buket : UCRET.gul) })) }] : []),
      { title: "Kendine", actions: [{ id: "vazo", label: `Bir demet papatya, eve · ${tl(UCRET.papatya)}`, ...((p.done.vazo ?? -99) > day ? { off: "vazo dolu" } : can(UCRET.papatya)) }] },
    ]);
  }
  if (id === "cesme")
    return out([{ title: "", note: "Bedava. İki yüz yıldır.", actions: [{ id: "ic", label: "Avucunla iç" }, { id: "dilek", label: "Bir lira at, dilek tut", ...((p.done.dilek ?? -99) > day - 7 ? { off: "geçen haftaki dilek sırada" } : p.money < 1 ? { off: "bir liran yok" } : {}) }] }]);
  if (id === "agac") {
    const with_ = near(w, 7).filter((n) => n.act.type === "tea" || n.act.type === "bench").slice(0, 2);
    return out([
      { title: "Masa", actions: [
        { id: "cay", label: `Çay · ${tl(UCRET.cay)}`, ...can(UCRET.cay) },
        ...with_.map((n): Action => ({ id: `masa:${n.id}`, label: `${dative(n.title)} de bir çay · ${tl(UCRET.cay * 2)}`, ...((p.done[`cay:${n.id}`] ?? -1) === day ? { off: "bugün içtiniz" } : can(UCRET.cay * 2)) })),
        { id: "gozleme", label: `Gözleme, ayran · ${tl(UCRET.gozleme)}`, ...(p.hunger < 12 ? { off: "toksun" } : can(UCRET.gozleme)) },
      ] },
      { title: "Gölge", actions: [{ id: "golge", label: "Çınarın altında bir saat", ...(p.done.golge === day ? { off: "bugün oturdun" } : {}) }] },
    ]);
  }
  if (id === "amivar")
    return out([
      { title: "Raf", actions: ["bira", "sarap", "raki", "sigara"].map((k): Action => ({ id: `al:${k}`, label: `${STUFF[k].label} · ${tl(r2(STUFF[k].price * 1.05))}`, ...can(STUFF[k].price * 1.05) })) },
      { title: "Dolap", actions: [{ id: "su", label: `Soğuk su · ${tl(ITEMS.su.price)}`, ...can(1) }, ...(yazin(m) ? [{ id: "dondurma", label: `Dondurma · ${tl(UCRET.dondurma)}`, ...can(UCRET.dondurma) }] : [])] },
    ]);
  if (id === "sikkale") {
    const l = es(w);
    return out([{ title: "", note: "Yukarıdan herkes görünür; kim nerede, merak ettiğini sor.", actions: [{ id: "cik", label: `Çık · ${tl(UCRET.kule)}, kırk dakika`, ...(p.energy < 12 ? { off: "doksan altı basamak; bugün değil" } : can(UCRET.kule)) }, ...(l ? [{ id: "ikili", label: `${l.title} ile çık · ${tl(UCRET.kule * 2)}`, ...((p.done.kuleIki ?? -99) > day - 20 ? { off: "daha geçen gün çıktınız" } : l.hidden === "away" ? { off: "karşıda" } : p.energy < 12 ? { off: "yorgunsun" } : can(UCRET.kule * 2)) }] : [])] }]);
  }
  // two piers and one boat
  const s = sefer(w, m);
  return out([
    { title: "Motor", actions: [{ id: "bin", label: `${id === "kangele" ? "Daramcık İskelesi'ne" : "Kangele İskelesi'ne"} · ${tl(UCRET.motor)}, on dakika`, ...(s ? { off: s } : p.on !== null ? { off: "aracını bırak" } : can(UCRET.motor)) }] },
    ...(id === "kangele" ? [{ title: "Uç", actions: [{ id: "otur", label: "İskelenin ucuna otur · yirmi dakika", ...(p.done.uc === day ? { off: "bugün oturdun" } : {}) }] }] : []),
  ]);
}
const yazin = (m: number): boolean => {
  const d = dayOf(m) % 365.25; // day 0 is the eighteenth of April
  return d > 20 && d < 170;
};
const es = (w: World): Npc | undefined => (w.player.love.stage >= 2 ? w.npcs.find((n) => n.id === w.player.love.who) : undefined);

const soz = (w: World, k: string, n?: Npc): string => pick2(w, SOZ[k]).replace("{a}", n?.title ?? "").replace("{yer}", n ? areaName(n.x, n.y) : "");
/** All the way up the tower, alone or with somebody: whoever is out in the street is as small as a thumb from there, and as easy to find. */
export function kuleCik(w: World, l?: Npc): string {
  const p = w.player,
    day = dayOf(minuteOf(w)),
    fresh = (p.done.kule ?? -99) <= day - 7;
  p.done.kule = day;
  p.energy = Math.max(2, p.energy - 8);
  train(w, "beden", 2);
  bump(p, "moral", fresh ? 6 : 1.5);
  unwind(p, day);
  if (l) {
    p.done.kuleIki = day;
    p.love.huzur = Math.min(100, p.love.huzur + 6);
    like(l, 3);
  }
  const seen = w.npcs.filter((q) => visible(q) && q !== l && !isSheltered(q.x, q.y) && p.met[q.id]).sort((x, y) => Math.abs(y.rel.player ?? 0) - Math.abs(x.rel.player ?? 0) || x.id.localeCompare(y.id))[0];
  hold(w, "semt", 40);
  p.house.laf = `${soz(w, l ? "ikili" : "tepe", l)}${seen ? ` ${soz(w, "gordu", seen)}` : ""}`;
  return p.house.laf;
}
export function semtAct(w: World, id: string, action: string): string {
  const p = w.player,
    m = minuteOf(w),
    day = dayOf(m),
    v = semtView(w, id),
    a = v.groups.flatMap((g) => g.actions).find((q) => q.id === action || (/^(dans|kabin):/.test(action) && q.id === action.split(":")[0])),
    say = (k: string, n?: Npc): string => soz(w, k, n);
  if (v.closed) return `${v.closed}.`;
  if (!a || a.off) return a?.off ? `${a.off}.` : "";
  const [verb, who] = action.split(":"),
    n = who ? w.npcs.find((q) => q.id === who) : undefined,
    pay = (sum: number): boolean => fromPurse(w, sum, "eğlence");
  if (id === "sokhane") {
    if (verb === "gir") {
      if (kapida(w)) return "";
      if (!pay(UCRET.kapi)) return "Yetmiyor.";
      p.done.sokGece = night(m);
      return "Merdivenden indin. Önce ses, sonra ışık, en son hava değişti.";
    }
    // one's own feet (ui/play/el.ts says how it went), or the crowd's
    if (verb === "dans") return dansEt(w, who === undefined ? null : Number(who));
    if (verb === "danszar") return dansEt(w, null);
    if (verb === "kabin") return kabinYap(w, who === undefined ? null : Number(who));
    if (verb === "soyle") return karaokeYap(w, who ?? "");
    if (verb === "bira") {
      if (!pay(UCRET.bira)) return "Yetmiyor.";
      p.inv.bira = has(p, "bira") + 1;
      icti(w, "bira");
      return consume(w, "bira");
    }
    if (verb === "su") {
      icti(w, "su");
      return "Barmen buzunu da koydu. Gecenin en akıllı bardağı.";
    }
    if (verb === "koltuk") {
      bump(p, "sosyallik", 0.3);
      unwind(p, day);
      hold(w, "semt", 25);
      p.house.laf = say("koltuk");
      return p.house.laf;
    }
    if (verb === "yaklas") {
      p.done.sokDene = night(m);
      const odds = Math.min(0.85, 0.34 + p.rpg.attr.karizma * 0.06 - Math.max(0, ageOf(w) - 45) * 0.012 - (p.body.alkol >= 50 ? 0.15 : 0));
      train(w, "karizma", 3);
      if (rnd2(w) >= odds) {
        bump(p, "moral", -2);
        return `🎲 Karizma: tutmadı. ${say("tanismadi")}`;
      }
      p.done.sokBiri = night(m);
      bump(p, "moral", 3);
      return `🎲 Karizma: tuttu. ${pick2(w, SOZ.tanis).replace("{a}", pick2(w, ["Ece", "Can", "Derin", "Umut", "Defne", "Rüzgâr"]))}`;
    }
    // out of the cellar and behind a door
    const own = has(p, "kondom") > 0;
    if (own && --p.inv.kondom <= 0) delete p.inv.kondom;
    delete p.done.sokBiri;
    bump(p, "moral", 9);
    p.energy = Math.max(4, p.energy - 10);
    strayed(w);
    gece(w, 0.06, own);
    hold(w, "gece", 150);
    return `${say("birlikte")} ${say("sabahli")}`;
  }
  if (id === "amhane") {
    if (verb === "kahve") {
      if (!pay(UCRET.kahve)) return "Yetmiyor.";
      p.done.amKahve = night(m);
      bump(p, "moral", 3);
      unwind(p, day);
      return say("salon");
    }
    return nightAct(w, "gece", "gece:daire", 0);
  }
  if (id === "cicekci") {
    if (verb === "vazo") {
      if (!pay(UCRET.papatya)) return "Yetmiyor.";
      p.done.vazo = day + 7;
      return SOZ.vazo[0];
    }
    if (!n) return "";
    const love = p.love.who === n.id && p.love.stage > 0,
      sum = love ? UCRET.buket : UCRET.gul,
      again = day - (p.done[`cicek:${n.id}`] ?? -99) < 12,
      cross = (n.rel.player ?? 0) < 0;
    if (!pay(sum)) return "Yetmiyor.";
    p.done[`cicek:${n.id}`] = day;
    like(n, again ? 1 : cross ? 9 : 5);
    if (love) p.love.huzur = Math.min(100, p.love.huzur + (again ? 1 : 7));
    bump(p, "moral", again ? 0.5 : 2);
    return say(again ? "cicekYine" : cross ? "cicekKus" : "cicek", n);
  }
  if (id === "cesme") {
    if (verb === "ic") {
      icti(w, "", 100);
      if ((p.done.cesme ?? 0) < m - 120) {
        p.energy = Math.min(100, p.energy + pep(p, 2, day));
        bump(p, "moral", 0.6);
      }
      p.done.cesme = m;
      // a day on which nobody should be out at noon is a little less so
      if (p.omur) p.omur.acik = p.omur.acik.filter((q) => q.k !== "sicak" || q.adim !== "isaret");
      return say("su");
    }
    p.money = r2(p.money - 1);
    p.done.dilek = day;
    bump(p, "maneviyat", 0.6);
    bump(p, "moral", 1.5);
    return say("dilek");
  }
  if (id === "agac") {
    if (verb === "cay") {
      if (!pay(UCRET.cay)) return "Yetmiyor.";
      icti(w, "cay");
      p.energy = Math.min(100, p.energy + pep(p, 6, day));
      if ((p.done.agacN ?? 0) < 3 || p.done.agacDay !== day) bump(p, "moral", 1.2);
      p.done.agacN = p.done.agacDay === day ? (p.done.agacN ?? 0) + 1 : 1;
      p.done.agacDay = day;
      unwind(p, day);
      return say("cay");
    }
    if (verb === "masa" && n) {
      if (!pay(UCRET.cay * 2)) return "Yetmiyor.";
      icti(w, "cay");
      p.done[`cay:${n.id}`] = day;
      like(n, 3);
      bump(p, "sosyallik", 0.8);
      bump(p, "moral", 1.5);
      unwind(p, day);
      hold(w, "semt", 25);
      p.house.laf = say("masa", n);
      return p.house.laf;
    }
    if (verb === "gozleme") {
      if (!pay(UCRET.gozleme)) return "Yetmiyor.";
      p.hunger = Math.max(0, p.hunger - 44);
      p.done.ate = (p.done.ate ?? 0) + 1;
      icti(w, "ayran");
      bump(p, "moral", 1.5);
      return say("gozleme");
    }
    p.done.golge = day;
    bump(p, "moral", 3.5);
    p.energy = Math.min(100, p.energy + 5);
    unwind(p, day);
    hold(w, "semt", 60);
    p.house.laf = say("golge");
    return p.house.laf;
  }
  if (id === "amivar") {
    if (verb === "al") {
      const k = who!,
        sum = r2(STUFF[k].price * 1.05);
      if (!pay(sum)) return "Yetmiyor.";
      p.inv[k] = has(p, k) + (k === "sigara" ? 20 : 1);
      return `${STUFF[k].label}. ${tl(sum)}. "Poşet ister misin?" dedi, poşeti çoktan açmıştı.`;
    }
    if (verb === "su") {
      if (!pay(ITEMS.su.price)) return "Yetmiyor.";
      icti(w, "su");
      return "Şişe terliyordu, sen de. İkiniz de rahatladınız.";
    }
    if (!pay(UCRET.dondurma)) return "Yetmiyor.";
    p.hunger = Math.max(0, p.hunger - 6);
    bump(p, "moral", 1.6);
    if (p.cold !== undefined) p.cold = Math.min(100, p.cold + 4);
    return "Külahın dibindeki çikolataya kadar kimseyle konuşmadın.";
  }
  if (id === "sikkale") {
    const l = verb === "ikili" ? es(w) : undefined;
    if (!pay(UCRET.kule * (l ? 2 : 1))) return "Yetmiyor.";
    // halfway up there is a stair on which one stops, some days, and has to make up one's mind (sim/people/cakisma.ts)
    if (!l && kuleYari(w)) return "";
    return kuleCik(w, l);
  }
  if (verb === "otur") {
    p.done.uc = day;
    bump(p, "moral", 2.2);
    unwind(p, day);
    hold(w, "semt", 20);
    p.house.laf = say("iskele");
    return p.house.laf;
  }
  if (!pay(UCRET.motor)) return "Yetmiyor.";
  [p.x, p.y, p.fx, p.fy] = id === "kangele" ? [22.4, 25.6, 0, -1] : [99, 28.5, 0, -1];
  hold(w, "semt", 10);
  p.house.laf = say("motor");
  return p.house.laf;
}
/** A vase on the table is worth something every morning it lasts. */
export function semtMinute(w: World, m: number): void {
  if (todOf(m) === hm(8) && (w.player.done.vazo ?? -99) > dayOf(m) && !w.player.held) bump(w.player, "moral", 0.8);
}
/** One of these names in somebody's mouth, when they have one to say; "" most of the time. */
export function semtSoz(w: World, n: Npc): string {
  const l = AGIZ[n.id];
  return l && rnd2(w) < 0.22 ? l[rint2(w, 0, l.length - 1)] : "";
}
