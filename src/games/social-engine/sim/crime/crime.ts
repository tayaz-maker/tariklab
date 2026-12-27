// Crime and justice. The dark side of the district: picking pockets, lifting from a stall,
// breaking into a shop at night, robbing someone at knife-point, leaning on a shopkeeper for
// protection money, dealing, a fight. Everything leaves a trace: witnesses raise the heat, heat
// brings the police, an arrest brings charges, charges bring a court date, and a conviction
// brings a fine, probation or time inside — and a record that follows the player around.
import type { Law, Npc, World } from "../../core/types.ts";
import { DAY, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { accusative, dativeOf, genitive, locativeOf } from "../../core/suffix.ts";
import { changed, described } from "../body/wear.ts";
import { rint, rnd, rnd2 } from "../../core/rng.ts";
import { bump } from "../stats.ts";
import { DRUGS, STUFF, armed, has, hold } from "../body/vice.ts";
import { say, visible } from "../people/npc.ts";
import { belgePay } from "../street/meclis.ts";
import { panik } from "../people/sokak.ts";
import { VENUES, isOpenAt, venueAt, isHome, homeOfTier, isShopRoom } from "../../world/district.ts";
import type { View } from "../money/finance.ts";
import { mettle, startFight } from "./fight.ts";
import { brawn, coolRate, foundRate, noticeRate, proofRate, sleight } from "../rpg.ts";
import { remember } from "../people/memory.ts";
import { rumour } from "../people/gossip.ts";
import { turfAt } from "../../world/crime/turf.ts";
import { nameOf, reclaim, takeWheels, theftOdds, wheelsNear, TOW, inPound } from "../street/wheels.ts";
import { karakol } from "./karakol.ts";
import { withChild } from "../family/child.ts";
import { NAME, holdUp, prep, tillWhy } from "./caper.ts";
import { covered, lookedOn, shelve, witnessLines } from "./witness.ts";
import { searched } from "./shade.ts";
import { allHere } from "../../core/late.ts";
import { iz } from "../body/saat.ts";
import { arandi, bagaj, bakis, cezaPay, dosyadan, haracGuc, sogur, tarzGrup } from "./ad.ts";
import { ayikAct, ayikGrup, bilinen, korEt, maskeAct, taniRate, yazil, yuzGrup } from "./tani.ts";

export type Charge = World["player"]["law"]["charges"][number];
export const CRIMES: Record<string, { label: string; days: [number, number]; fine: number; weight: number }> = {
  yankesici: { label: "Hırsızlık (yankesicilik)", days: [8, 20], fine: 1500, weight: 1 },
  tezgah: { label: "Hırsızlık (tezgâhtan)", days: [4, 12], fine: 900, weight: 1 },
  darp: { label: "Kasten yaralama", days: [8, 18], fine: 2000, weight: 2 },
  soygun: { label: "Gece vakti işyerinden hırsızlık", days: [14, 26], fine: 0, weight: 3 },
  harac: { label: "Tehdit ve haraç", days: [14, 26], fine: 0, weight: 3 },
  gasp: { label: "Yağma (gasp)", days: [24, 40], fine: 0, weight: 4 },
  ticaret: { label: "Uyuşturucu ticareti", days: [24, 40], fine: 0, weight: 4 },
  madde: { label: "Kullanmak için madde bulundurma", days: [2, 6], fine: 600, weight: 1 },
  silah: { label: "Ruhsatsız silah taşıma", days: [10, 20], fine: 0, weight: 2 },
  rusvet: { label: "Rüşvet teklifi", days: [10, 20], fine: 3000, weight: 2 },
  arac: { label: "Araç hırsızlığı", days: [15, 28], fine: 0, weight: 3 },
  trafik: { label: "Taksirle yaralama, olay yerini terk", days: [6, 16], fine: 1800, weight: 2 },
  kacma: { label: "Dur ihtarına uymamak", days: [3, 9], fine: 900, weight: 1 },
  kacak: { label: "Kaçak mal taşımak", days: [5, 12], fine: 1600, weight: 1 },
  calinti: { label: "Çalıntı eşya satmak", days: [4, 10], fine: 1300, weight: 1 },
  aklama: { label: "Kara para aklama", days: [16, 30], fine: 0, weight: 3 },
  nitelikli: { label: "Nitelikli hırsızlık", days: [24, 40], fine: 0, weight: 4 },
  mala: { label: "Mala zarar verme", days: [2, 6], fine: 700, weight: 1 },
  ihale: { label: "İhaleye fesat karıştırma", days: [14, 28], fine: 0, weight: 3 },
};
export const LAWYER_FEE = 2500;
/** For a paper that says what the police know. */
const STAMP = 15;
/** No sentence is played out for longer than this: the rest is served as probation. */
export const MAX_DAYS = 45;
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

export const heatWord = (h: number): string => (h >= 70 ? "her yerde aranıyorsun" : h >= 40 ? "aranıyorsun" : h >= 20 ? "polis seni tanıyor" : h > 0 ? "hakkında söylenti var" : "temiz");
export const heatStars = (h: number): string => "★".repeat(h >= 70 ? 3 : h >= 40 ? 2 : h >= 20 ? 1 : 0);

/** The nearest person within arm's reach, awake and on the street. */
export function mark(w: World, reach = 1.7): Npc | null {
  const p = w.player;
  let best: Npc | null = null,
    bd = reach * reach;
  for (const n of w.npcs) {
    if (!visible(n)) continue;
    const d = (n.x - p.x) ** 2 + (n.y - p.y) ** 2;
    if (d < bd) {
      bd = d;
      best = n;
    }
  }
  return best;
}
/** People close enough to see what happens, other than the one it happens to. */
export const witnesses = (w: World, except: string | null): number => w.npcs.filter((n) => visible(n) && n.id !== except && (n.x - w.player.x) ** 2 + (n.y - w.player.y) ** 2 < 30).length;
const watchman = (w: World, r: number): boolean => w.npcs.some((n) => (n.job?.route === "patrol" || n.job?.route === "devriye") && visible(n) && n.act.type !== "rest" && (n.x - w.player.x) ** 2 + (n.y - w.player.y) ** 2 < r * r);
const shopkeeper = (n: Npc): boolean => n.act.type === "work" && n.pi >= n.path.length && !!n.job && n.job.kind !== "route";
const dark = (m: number): boolean => todOf(m) >= hm(21) || todOf(m) < hm(5, 30);
/** How much someone is likely to have on them, from what they do for a living. */
const purse = (w: World, n: Npc): number => (n.job ? (shopkeeper(n) ? rint(w, 60, 240) : rint(w, 30, 150)) : rint(w, 15, 90));

export function record(w: World, k: string, proof: number, heat: number): void {
  const p = w.player,
    l = p.law;
  // a face that gives nothing away is harder to describe and harder to pin down
  // and on the player's own ground people have seen less
  // and whatever is on the wrist was there as well, and counted
  const kol = allHere() ? iz(w) : null,
    c: Charge = { k, m: minuteOf(w), proof: clamp(proof * proofRate(p) * (w.turf[turfAt(p.x, p.y)].who === "sen" ? 0.85 : 1) + (kol?.pay ?? 0), 0.05, 0.97), ...(kol ? { saat: kol.nabiz } : {}) };
  l.charges.push(c);
  // whoever stood nearest is asked about it: they have a name, and can be talked to
  if (LOOKED.has(k)) {
    const n = mark(w, 5.5);
    if (n && n.job?.route !== "devriye") lookedOn(w, c, n);
  }
  if (allHere()) dosyadan(w, k, CRIMES[k].weight, c.proof);
  if (allHere()) yazil(w, c); // and whatever else there was to be seen: a face, a coat, a plate, a box over a door
  l.heat = clamp(l.heat + heat * noticeRate(p) * (p.law.maske ? 0.7 : 1), 0, 100);
  l.worn = described(p); // what the witnesses will say the player had on
}
/** What somebody can have looked on at. */
const LOOKED = new Set(["yankesici", "tezgah", "darp", "soygun", "harac", "gasp", "ticaret", "arac", "trafik", "calinti", "nitelikli"]);
/** A name is made by those who can say whose it was: of a scarf there is less to tell. */
const nam = (l: Law, v: number): number => (l.maske ? v * 0.4 : v);
/** Nobody holds it against somebody whose face they have not seen. */
function hurt(w: World, n: Npc, by: number): void {
  if (!w.player.law.maske) n.rel.player = clamp((n.rel.player ?? 0) - by, -100, 100);
}
/** What is said of it afterwards: a name, or a scarf. */
function adli(w: World, n: Npc, key: string, weight: number, gossip: string, words: string, stir: number): void {
  const p = w.player;
  if (p.law.maske) return void w.feed.push({ m: minuteOf(w), text: words.replaceAll("{o}", "yüzü kapalı biri").replace(/^./, (x) => x.toLocaleUpperCase("tr")) });
  remember(w, n, key, weight);
  rumour(w, gossip, "sen", words.replaceAll("{o}", p.name), stir);
}

/** A closed shop whose door the player is standing at, in the dead of night. */
function shutShop(w: World): string | null {
  const p = w.player,
    m = minuteOf(w);
  if (!(todOf(m) < hm(5, 30))) return null;
  for (const b of VENUES) {
    if (b.gizli || isHome(b.id) || isShopRoom(b.id) || isOpenAt(b.id, todOf(m))) continue;
    if ((b.door!.out[0] + 0.5 - p.x) ** 2 + (b.door!.out[1] + 0.5 - p.y) ** 2 < 2.6) return b.id;
  }
  return null;
}
const SHOP_NAME: Record<string, string> = { bakkal: "Çarşı Bakkalı", lokanta: "Rıhtım Lokantası", cay: "Karabatak Çay Ocağı" };
/** What there are buyers for in these streets. */
const SOLD = ["esrar", "amfetamin", "kokain", "eroin"];
/** How long a shop that has been broken into keeps its new lock and its empty till, in days. */
export const WARY = 45;
/** How long a buyer lasts on one purchase, in days. */
const THIRST = 4;
const wary = (w: World, shop: string): boolean => minuteOf(w) - (w.player.law.shops?.[shop] ?? -1e9) < WARY * DAY;
/** Break-ins already on file from the last month: the more there are, the plainer the hand behind them. */
const series = (w: World): number => w.player.law.charges.filter((c) => c.k === "soygun" && minuteOf(w) - c.m < 30 * DAY).length;
/** What the police have to go on, all told: every charge by its weight and its proof. */
export const fileWeight = (w: World): number => w.player.law.charges.reduce((s, c) => s + CRIMES[c.k].weight * c.proof, 0);
/** A fixed trait: roughly one neighbour in four will buy. */
const buys = (n: Npc): boolean => {
  let h = 0;
  for (const ch of n.id) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return h % 4 === 0;
};

export function crimeAct(w: World, svc: string, id: string): string {
  const p = w.player,
    l = p.law,
    m = minuteOf(w);
  if (svc === "avukat" || svc === "karakol") return id.startsWith("ayik:") ? ayikAct(w, id) : lawyerAct(w, id);
  if (id === "maske") return maskeAct(w);
  if (withChild(w)) return "Elinde küçük bir el var. Bunu o görmeyecek.";
  if (venueAt(p.x, p.y) && isHome(venueAt(p.x, p.y)!.id)) return "Evin içinde yapılacak bir iş değil bu.";
  const n = mark(w),
    seen = witnesses(w, n?.id ?? null),
    night = dark(m);
  if (id === "kor") return korEt(w);
  if (id === "yankesici") {
    if (!n) return "Yakınında kimse yok.";
    const chance = clamp(0.42 + l.racon / 200 + (seen >= 3 ? 0.12 : 0) + (night ? 0.08 : 0) - (w.convo ? 0.3 : 0) - (p.body.alkol >= 50 ? 0.2 : 0) + sleight(p), 0.1, 0.9);
    if (rnd(w) < chance) {
      const got = r2(Math.min(purse(w, n), 400, Math.max(0, n.money)));
      n.money = r2(n.money - got); // it comes out of their pocket, not out of thin air
      p.money = r2(p.money + got);
      l.racon = clamp(l.racon + nam(l, 0.6), 0, 100);
      // nobody felt it, but somebody may have seen it
      if (rnd(w) < seen * 0.035) record(w, "yankesici", 0.35, 6);
      else l.heat = clamp(l.heat + 1, 0, 100);
      bump(p, "maneviyat", -0.6);
      return `${n.title} fark etmedi. Cüzdanından ${tl(got)} çıktı.`;
    }
    hurt(w, n, 35);
    adli(w, n, "caldi", -7, "hirsiz", `{o}, ${genitive(n.title)} cebine el atmış, eli cebindeyken yakalanmış.`, -7);
    if (!l.maske) bump(p, "itibar", -4);
    record(w, "yankesici", 0.85, 14);
    if (!l.maske) say(w, m, `${n.title}, ${accusative(p.name)} eli cebindeyken yakalamış. Çarşı bunu konuşuyor.`);
    return `${n.title} bileğini yakaladı: "Hırsız var!" Etraf sana bakıyor.`;
  }
  if (id === "tezgah") {
    if (!n || !shopkeeper(n) || !n.job?.sells?.length) return "Yakınında tezgâhı olan bir esnaf yok.";
    const chance = clamp(0.5 + l.racon / 250 + (seen >= 2 ? 0.1 : -0.05) + sleight(p), 0.15, 0.88);
    if (rnd(w) < chance) {
      p.hunger = Math.max(0, p.hunger - 22);
      l.heat = clamp(l.heat + 1, 0, 100);
      bump(p, "maneviyat", -0.4);
      return `${n.title} arkasını dönmüşken tezgâhtan bir şeyler kaptın. Karnın doydu.`;
    }
    hurt(w, n, 25);
    adli(w, n, "caldi", -5, "hirsiz", `{o}, ${genitive(n.title)} tezgâhından bir şey aşırmaya kalkmış.`, -4);
    if (!l.maske) bump(p, "itibar", -3);
    record(w, "tezgah", 0.8, 9);
    return `${n.title} gördü: "Bırak onu! Bir daha dükkânıma gelme."`;
  }
  if (id === "darp") {
    if (!n) return "Yakınında kimse yok.";
    // the first blow is the assault; how it goes from there is fought out round by round
    hurt(w, n, 20);
    adli(w, n, "dovdu", -7, "kavga", `{o}, ${genitive(n.title)} üstüne yürümüş; araya zor girmişler.`, -5);
    record(w, "darp", seen ? 0.85 : 0.5, seen ? 14 : 8);
    if (!l.maske) say(w, m, `${p.name}, ${n.title} ile kavgaya tutuşmuş. Araya girenler olmuş.`);
    startFight(w, { id: n.id, name: n.title, skill: mettle(n) }, "darp", seen > 0);
    w.fight!.charged = true;
    w.fight!.log.push(`${genitive(n.title)} yakasına yapıştın.`);
    return `${n.title} ile kavgaya tutuştun.`;
  }
  if (id === "gasp") {
    if (!n) return "Yakınında kimse yok.";
    if (!armed(p)) return "Elinde gösterecek bir şey olmadan kimse parasını vermez.";
    const got = r2(Math.min(purse(w, n) * (armed(p) >= 3 ? 3 : 2), Math.max(0, n.money)));
    n.money = r2(n.money - got);
    hurt(w, n, 80);
    adli(w, n, "gasp", -10, "gasp", `${accusative(n.title)} silahla soyan {o} diyorlar.`, seen || !night ? -10 : -6);
    if (!l.maske) bump(p, "itibar", -9);
    bump(p, "maneviyat", -3);
    l.racon = clamp(l.racon + nam(l, 3.5), 0, 100);
    // the victim always goes to the police; whether they can describe you is another matter
    record(w, "gasp", seen || !night ? 0.9 : 0.55, seen || !night ? 34 : 20);
    p.money = r2(p.money + got);
    say(w, m, `${n.title} ${night ? "gece karanlığında" : "güpegündüz"} soyulmuş. Karakola gitmiş.`);
    if (allHere()) panik(w, p.x, p.y, 8);
    return `${n.title} titreyerek cebindekileri uzattı: ${tl(got)}. Koşarak uzaklaştı; polise gidecek.`;
  }
  if (id === "kasa") return holdUp(w, n);
  if (id === "harac") {
    if (!n || !shopkeeper(n)) return "Yakınında işinin başında bir esnaf yok.";
    if (l.rackets[n.id]) return `${n.title} zaten sana ödüyor.`;
    if (l.maske) return `${n.title} boyunluğa baktı: "Kime ödeyeceğimi görmem lazım." Haklı; bu iş yüzle yapılır.`;
    // on one's own ground a shopkeeper has fewer places to turn; on somebody else's, there is an owner to answer to
    const turf = turfAt(p.x, p.y),
      holder = w.turf[turf].who,
      power = l.racon + p.stats.guc * 0.4 + armed(p) * 12 + p.stats.nufuz * 0.3 + brawn(p) * 60 + (holder === "sen" ? 12 : holder ? -8 : 0) + (allHere() ? haracGuc(p) : 0);
    if (holder && holder !== "sen") w.rivals[holder].kin = clamp(w.rivals[holder].kin + 10, 0, 100);
    remember(w, n, "harac", -6);
    rumour(w, "harac", "sen", `${p.name}, ${genitive(n.title)} dükkânına gidip para istemiş.`, -5);
    if (rnd(w) * 100 < power - 18) {
      l.rackets[n.id] = m;
      hurt(w, n, 40);
      l.racon = clamp(l.racon + 3, 0, 100);
      bump(p, "itibar", -4);
      bump(p, "maneviyat", -2);
      l.heat = clamp(l.heat + 4, 0, 100);
      return `${n.title} gözlerini kaçırdı: "Tamam… haftada bir uğra." Dükkân artık senin koruman altında.`;
    }
    hurt(w, n, 45);
    bump(p, "itibar", -5);
    record(w, "harac", 0.8, 22);
    say(w, m, `${n.title}, ${genitive(p.name)} kendisinden haraç istediğini anlatıyor.`);
    return `${n.title} kapıyı gösterdi: "Sen kimsin lan? Karakolu arıyorum."`;
  }
  if (id === "topla") {
    if (!n || !l.rackets[n.id]) return "Yakınında sana ödeyen biri yok.";
    if (m < l.rackets[n.id]) return `${n.title} bu haftayı ödedi. ${dateText(l.rackets[n.id])} günü yine gel.`;
    const got = rint(w, 45, 120);
    l.rackets[n.id] = m + 7 * DAY;
    p.money = r2(p.money + got);
    hurt(w, n, 6);
    l.heat = clamp(l.heat + 3, 0, 100);
    // sooner or later somebody talks
    if (rnd(w) < 0.12 - l.racon / 1200) {
      delete l.rackets[n.id];
      record(w, "harac", 0.85, 24);
      say(w, m, `${n.title} sonunda dayanamamış, ${p.name} için şikâyetçi olmuş.`);
      return `${n.title} zarfı uzattı: ${tl(got)}. Ama gözlerinde bu sefer başka bir şey vardı; şikâyet etmiş.`;
    }
    return `${n.title} zarfı uzattı: ${tl(got)}.`;
  }
  if (id.startsWith("sat:")) {
    const k = id.slice(4);
    if (!SOLD.includes(k) || has(p, k) < 1) return "Üstünde satacak mal yok.";
    if (!n) return "Yakınında kimse yok.";
    if (shopkeeper(n)) return `${n.title} iş başında; şimdi olmaz.`;
    if (!buys(n)) {
      hurt(w, n, 20);
      if (rnd(w) < 0.3) {
        record(w, "ticaret", 0.6, 16);
        return `${n.title} yüzünü buruşturdu ve hızla uzaklaştı. Birine haber verecek gibi.`;
      }
      return `${n.title}: "Benden uzak dur."`;
    }
    if (m - (l.buyers?.[n.id] ?? -1e9) < THIRST * DAY) return `${n.title}: "Bende daha var. Birkaç güne konuşuruz."`;
    const price = Math.round((STUFF[k].price * 1.7) / 5) * 5;
    if (n.money < price) return `${n.title} ceplerini yokladı, başını salladı: o kadar parası yok.`;
    n.money = r2(n.money - price);
    (l.buyers ??= {})[n.id] = m;
    p.inv[k] = has(p, k) - 1;
    if (p.inv[k] <= 0) delete p.inv[k];
    p.money = r2(p.money + price);
    l.racon = clamp(l.racon + nam(l, 0.8), 0, 100);
    l.sold++;
    const holder = w.turf[turfAt(p.x, p.y)].who;
    if (holder && holder !== "sen") w.rivals[holder].kin = clamp(w.rivals[holder].kin + 3, 0, 100);
    bump(p, "maneviyat", -1.2);
    if (rnd(w) < 0.06 + seen * 0.02) record(w, "ticaret", 0.7, 12);
    else l.heat = clamp(l.heat + 2.5, 0, 100);
    return `${n.title} parayı avucuna sıkıştırdı: ${tl(price)}. ${STUFF[k].label} el değiştirdi.`;
  }
  if (id === "arac") {
    const c = wheelsNear(w);
    return c && c.how === "other" ? takeWheels(w, c, seen) : "Yanında başkasının aracı yok.";
  }
  if (id === "soygun") {
    const shop = shutShop(w);
    if (!shop) return "Gece yarısından sonra, kapalı bir dükkânın kapısında olman gerek.";
    if (!has(p, "levye")) return "Kepengi açacak bir levyen yok. Keten Sokak'taki arka kapıdan bulunur.";
    if (watchman(w, 9)) {
      record(w, "soygun", 0.95, 30);
      return arrest(w, `Bekçi düdüğü çaldı: ${SHOP_NAME[shop]} kapısında suçüstü yakalandın.`);
    }
    p.energy = Math.max(0, p.energy - 12);
    // a shop learns from one night: a new lock, a lamp, a till emptied at closing
    const again = wary(w, shop),
      hand = series(w);
    (l.shops ??= {})[shop] = m;
    if (rnd(w) < clamp(0.5 + p.stats.guc / 220 + l.racon / 300 - (again ? 0.25 : 0), 0.2, 0.9)) {
      const full = rint(w, 600, 2600),
        got = again ? Math.round(full * 0.14) : full;
      p.money = r2(p.money + got);
      l.racon = clamp(l.racon + nam(l, again ? 1 : 4), 0, 100);
      bump(p, "maneviyat", -3);
      // found in the morning: prints, a neighbour who heard something, and the same crowbar marks as last time
      record(w, "soygun", Math.min(0.85, (seen ? 0.7 : 0.25) + hand * 0.08), (seen ? 22 : 9) + hand * 2);
      say(w, m + 1, `${SHOP_NAME[shop]} gece soyulmuş; ${again ? "kasada bozukluktan başka bir şey yokmuş" : "kasa boşaltılmış"}. Polis parmak izi alıyor.`);
      return again ? `Kepenk açıldı, kasa açıktı: içinde ${tl(got)} bozukluk ve "Bir daha gelme" yazan bir kâğıt.` : `Kepenk gıcırdayarak açıldı. Kasadan ${tl(got)} aldın ve karanlığa karıştın.`;
    }
    record(w, "soygun", Math.min(0.9, 0.5 + hand * 0.08), 18);
    say(w, m + 1, `${SHOP_NAME[shop]} kepengini gece zorlamışlar; alarm çalınca kaçmışlar.`);
    return "Kepenk açılmadı, alarm ötmeye başladı. Kaç!";
  }
  return "Öyle bir iş yok.";
}

/** Taken in: what is forbidden is seized, a night in the cells, then a court date. */
export function arrest(w: World, how: string): string {
  const p = w.player,
    l = p.law,
    m = minuteOf(w);
  if (has(p, "tabanca")) l.charges.push({ k: "silah", m, proof: 0.97 });
  // whoever is under a doctor's care for it is not charged with having needed it; whoever sells is
  const much = DRUGS.reduce((s, k) => s + has(p, k), 0);
  if (much >= 5 || (much > 0 && !p.huy?.tedavi)) l.charges.push({ k: much >= 5 ? "ticaret" : "madde", m, proof: 0.97 });
  for (const k in p.inv) if (STUFF[k]?.illegal || k === "levye") delete p.inv[k];
  l.heat = 0;
  l.arrests++;
  bump(p, "itibar", -6);
  bump(p, "moral", -8);
  bump(p, "taninirlik", 2);
  const heavy = l.charges.some((c) => CRIMES[c.k].weight >= 3) || l.sabika >= 2,
    tin = heavy ? searched(w) : "", // a heavy file brings them home as well, to the top of the cupboard
    boot = allHere() ? bagaj(w) : null,
    // and behind it, now and then; the boot of the car one was taken beside they always open
    found = allHere() ? [...(boot !== null ? [arandi(w, "car", boot)] : []), ...(heavy && rnd2(w) < 0.5 ? [arandi(w, "ev")] : [])] : [];
  for (const q of found) for (const k of q.k) l.charges.push({ k, m, proof: k === "silah" ? 0.9 : 0.85 });
  // the hearing: within the week, at ten in the morning
  const day = dayOf(m) + (heavy ? 3 : rint(w, 4, 6));
  l.trial = day * DAY + hm(10);
  l.remand = heavy;
  hold(w, heavy ? "tutuklu" : "nezaret", heavy ? l.trial - m : DAY);
  const station = karakol(w.place);
  if (station) {
    w.feed.push({ m, text: l.surrendered ? `${p.name} ${dativeOf(station.ad)} gidip teslim olmuş.` : `${accusative(p.name)} ${dativeOf(station.ad)} götürmüşler.` });
    // Whoever saw it here tells it here, without waking a street in another quarter.
    rumour(w, "gozalti", "sen", l.surrendered ? `${p.name} karakola gidip teslim olmuş.` : `${accusative(p.name)} ekip otosuyla götürmüşler.`, -5);
    how += ` İfaden ${locativeOf(station.ad)} alınıyor.`;
  } else {
    w.feed.push({ m, text: `${p.name} gözaltına alınmış; ekip otosu çarşıdan geçerken herkes baktı.` });
    rumour(w, "gozalti", "sen", `${accusative(p.name)} ekip otosuyla götürmüşler.`, -5, ["kenan", "derya", "ismet", "cemil"]);
  }
  return `${how}${tin ? ` ${tin}` : ""}${found.map((q) => (q.k.length ? ` ${q.said}` : "")).join("")} ${heavy ? `Savcılık tutuklama istedi: duruşmaya kadar içeridesin (${dateText(l.trial)}).` : `Bir gece nezarettesin; duruşman ${dateText(l.trial)} günü saat 10:00'da.`}`;
}

/** The court decides: each charge stands or falls on its proof, the lawyer and who you know. */
export function verdict(w: World): string {
  const p = w.player,
    l = p.law,
    m = minuteOf(w),
    lawyer = l.lawyer,
    soft = (lawyer === 2 ? 0.62 : lawyer === 1 ? 0.9 : 1) * (p.gezi?.f.hukuk ? 0.94 : 1), // whoever has read the book about the chimney knows when to be silent
    pull = 1 - p.stats.nufuz / 260;
  let days = 0,
    fine = 0;
  const terms: number[] = [],
    guilty: string[] = [],
    cleared: string[] = [];
  for (const c of l.charges) {
    const def = CRIMES[c.k];
    if (rnd(w) < c.proof * soft * pull) {
      guilty.push(def.label);
      if (def.weight <= 1 && l.sabika === 0) fine += def.fine;
      else terms.push(rint(w, def.days[0], def.days[1]));
    } else {
      cleared.push(def.label);
      shelve(w, [c]);
    }
  }
  // the heaviest term is served in full, the others by a third
  terms.sort((a, b) => b - a).forEach((d, i) => (days += i ? d / 3 : d));
  days = Math.round(days);
  if (l.sabika > 0) days = Math.round(days * 1.3);
  if (lawyer === 2) days = Math.round(days * 0.7);
  if (l.surrendered) days = Math.round(days * 0.75);
  if (allHere()) days = Math.round(days * cezaPay(p) * (belgePay(w) ? 0.9 : 1));
  // time already spent on remand counts
  const served = l.remand ? Math.max(0, Math.round((m - (l.trial - 3 * DAY)) / DAY)) : 0;
  const total = days;
  days = clamp(days - served, 0, MAX_DAYS);
  l.charges = [];
  l.trial = 0;
  l.remand = false;
  l.lawyer = 0;
  l.surrendered = false;
  if (!guilty.length) {
    bump(p, "moral", 6);
    w.feed.push({ m, text: `${p.name} mahkemeden beraat etmiş.` });
    return "Mahkeme: delil yetersizliğinden beraat. Kapıdan serbest çıktın.";
  }
  l.sabika++;
  bump(p, "itibar", -6 - guilty.length * 2);
  bump(p, "nufuz", -3);
  if (fine) {
    const paid = Math.min(p.money, fine);
    p.money = r2(p.money - paid);
    // what cannot be paid is served: a day for every hundred lira
    if (paid < fine) days = clamp(days + Math.ceil((fine - paid) / 100), 0, MAX_DAYS);
  }
  if (total > MAX_DAYS || (days === 0 && guilty.length)) l.denetim = Math.max(l.denetim, m + 180 * DAY);
  w.feed.push({ m, text: `${p.name} mahkûm olmuş: ${guilty.join(", ")}.` });
  const head = `Mahkeme: ${guilty.join(", ")} suçundan mahkûm oldun${cleared.length ? `; ${cleared.join(", ")} düştü` : ""}.`;
  if (days > 0) {
    hold(w, "cezaevi", days * DAY);
    l.served += days;
    return `${head} ${fine ? `${tl(fine)} adli para cezası ve ` : ""}${days} gün hapis${total > MAX_DAYS ? "; kalanı denetimli serbestlik" : ""}. Cezaevi aracı bekliyor.`;
  }
  return `${head} ${fine ? `${tl(fine)} adli para cezası; ` : ""}hapis cezası ertelendi, altı ay denetimli serbestlik.`;
}

function lawyerAct(w: World, id: string): string {
  const p = w.player,
    l = p.law;
  if (id === "baro") {
    if (!l.trial) return "Açık bir davan yok.";
    if (l.lawyer) return "Zaten bir avukatın var.";
    l.lawyer = 1;
    return "Barodan bir avukat atandı. Dosyana duruşma sabahı bakacak.";
  }
  if (id === "tut") {
    if (!l.trial) return "Açık bir davan yok.";
    if (l.lawyer === 2) return "Av. Selim Bey zaten dosyanda.";
    if (p.money < LAWYER_FEE) return `Vekâlet ücreti ${tl(LAWYER_FEE)}.`;
    p.money = r2(p.money - LAWYER_FEE);
    l.lawyer = 2;
    return `Av. Selim Bey dosyayı aldı: "Tanıkları konuşturmam. Sen ağzını açma yeter."`;
  }
  if (id === "kapat") {
    if (!l.charges.length) return "Kapatılacak bir dosya yok.";
    const cost = 2000 * l.charges.reduce((s, c) => s + CRIMES[c.k].weight, 0);
    if (p.money < cost) return `Bu iş ${tl(cost)} ister; o kadar paran yok.`;
    p.money = r2(p.money - cost);
    if (rnd(w) < clamp(0.2 + p.stats.nufuz / 140, 0.1, 0.85)) {
      l.charges = [];
      l.trial = 0;
      l.heat = Math.max(0, l.heat - 30);
      bump(p, "maneviyat", -3);
      return `Zarf el değiştirdi (${tl(cost)}). Dosya "takipsizlik" kararıyla kapandı.`;
    }
    if (rnd(w) < 0.3) {
      l.charges.push({ k: "rusvet", m: minuteOf(w), proof: 0.9 });
      l.heat = clamp(l.heat + 20, 0, 100);
      return `Zarfı uzattığın memur müfettişmiş. Para gitti (${tl(cost)}), dosyana rüşvet teklifi de eklendi.`;
    }
    return `Para gitti (${tl(cost)}) ama dosya yerinde duruyor. "Yukarıdan soruyorlar" dediler.`;
  }
  if (id === "belge") {
    if (p.money < STAMP) return `Adli sicil belgesi harcı ${tl(STAMP)}.`;
    p.money = r2(p.money - STAMP);
    return l.sabika ? `Belge çıktı: adli sicil kaydınız VARDIR (${l.sabika} kayıt). İşverenler bunu görür.` : "Belge çıktı: adli sicil kaydınız YOKTUR.";
  }
  if (id === "cekilen") return reclaim(w);
  if (id === "teslim") {
    if (l.heat < 20 || l.trial) return "Teslim olmanı gerektiren bir durum yok.";
    l.surrendered = true;
    return arrest(w, "Karakola kendi ayağınla gittin; bu, dosyana iyi hal olarak geçti.");
  }
  return "Öyle bir işlem yok.";
}

/** Once a game minute: heat cools, the police come looking, the court sits. */
export function crimeMinute(w: World, m: number): void {
  const p = w.player,
    l = p.law;
  if (l.trial && m >= l.trial) {
    w.toast = { text: verdict(w), tick: w.tick };
    return;
  }
  if (p.held) {
    if (p.held === "cezaevi" || p.held === "tutuklu") {
      // inside: the body hardens, the spirit does not, and the yard teaches its own lessons
      p.energy = Math.min(80, p.energy + 0.05);
      p.hunger += (50 - p.hunger) * 0.01;
      bump(p, "guc", 0.0012);
      bump(p, "moral", -0.003);
      bump(p, "saglik", -0.0008);
      l.racon = clamp(l.racon + 0.0012, 0, 100);
    }
    return;
  }
  // in the morning the station goes through its files: what nobody can prove is shelved in time, and a thick one is read again
  if (todOf(m) === hm(10) && l.charges.length && !l.trial) {
    const old = l.charges.filter((c) => m - c.m >= (c.proof < 0.5 ? 75 : 150) * DAY);
    l.charges = l.charges.filter((c) => !old.includes(c));
    shelve(w, old);
    const file = fileWeight(w);
    if (file > 1.2 && rnd2(w) < Math.min(0.16, (file - 1.2) * 0.04)) {
      l.heat = clamp(l.heat + 17, 0, 100);
      say(w, m, `Karakolda ${p.name} adına açılan dosyaları yan yana koymuşlar.`);
      if (!w.convo) w.toast = { text: "Karakolda dosyaların yan yana konmuş; seni soruyorlar.", tick: w.tick };
    }
  }
  if (l.heat <= 0) return;
  // a quiet day takes the edge off; lying low at home helps more
  const inside = venueAt(p.x, p.y),
    atHome = !!inside && inside.id === homeOfTier(p.home.tier);
  l.heat = Math.max(0, l.heat - ((atHome ? 3.2 : 1.6) * coolRate(p) * (changed(p) ? 1.6 : 1) * (covered(w, m) ? 1.6 : 1) * (allHere() && !bilinen(w).yuz ? 1.35 : 1) * ((p.nizam?.unvan ?? 0) >= 4 ? 0.8 : 1) * (allHere() ? sogur(p) : 1)) / DAY);
  if (l.heat < 25 || l.trial || p.sleepUntil > 0 || !l.charges.length) return;
  // a patrol car answers a description; the watchman knows faces
  const chance = (l.heat / 2600) * (allHere() ? taniRate(w) * bakis(p) : 1) * (watchman(w, 7) ? 4 : 1) * (atHome ? (l.heat >= 70 ? 0.35 : 0.012) : inside ? 0.6 : 1) * foundRate(p) * (changed(p) ? 0.6 : 1) * (covered(w, m) ? 0.45 : 1);
  if (rnd(w) < chance) w.toast = { text: arrest(w, atHome ? "Sabaha karşı kapı çalındı: polis." : "Bir ekip otosu yanında durdu: “Kimlik!”"), tick: w.tick };
}

export function crimeView(w: World, svc: string): View {
  const p = w.player,
    l = p.law,
    m = minuteOf(w);
  const file: [string, string][] = l.charges.map((c): [string, string] => [CRIMES[c.k].label, c.proof >= 0.8 ? "delil güçlü" : c.proof >= 0.5 ? (c.who ? `tanık: ${w.npcs.find((q) => q.id === c.who)?.title ?? "biri"}` : "tanık var") : "şüphe"]).map(([a, b], i): [string, string] => [a, `${b}${l.charges[i].saat ? ` · saatin de oradaymış, nabız ${l.charges[i].saat}` : ""}`]);
  if (svc === "karakol") {
    const station = karakol(w.place);
    return {
      title: station?.ad ?? "Daramcık Polis Merkezi", sub: station ? station.masa ?? "Gece gündüz açık." : "Karakol Meydanı, Değirmenaltı. Nöbetçi memur yirmi dört saat masada.",
      lines: [["Durum", `${heatWord(l.heat)} ${heatStars(l.heat)}`.trim()], ["Sabıka", String(l.sabika)], ["Gözaltı sayısı", String(l.arrests)], ["İçeride geçen gün", String(l.served)], ["Duruşma", l.trial ? `${dateText(l.trial)} · 10:00` : "yok"], ...file],
      groups: [
        { title: "Danışma", note: "Aranıyorsan kapıdan girmen yeter; kendi gelen, getirilenden iyi karşılanır ve bu dosyana iyi hal olarak geçer.", actions: [{ id: "teslim", label: "Teslim ol", off: l.heat >= 20 && !l.trial ? undefined : "aranmıyorsun" }, { id: "belge", label: `Adli sicil belgesi al · ${tl(STAMP)}` }] },
        ...(inPound(w) ? [{ title: "Yediemin otoparkı", note: "Çekilen araç burada bekler; bekledikçe sessizleşir.", actions: [{ id: "cekilen", label: `Aracını teslim al · ${tl(TOW)}` }] }] : []),
      ],
    };
  }
  if (svc === "avukat") {
    const cost = 2000 * l.charges.reduce((s, c) => s + CRIMES[c.k].weight, 0);
    return {
      title: "Av. Selim Bey · Hukuk Bürosu", sub: "Sahaf Pasajı, birinci kat. Ceza davaları, icra, tapu.",
      lines: [["Cebindeki", tl(p.money)], ["Sabıka", String(l.sabika)], ["Durum", heatWord(l.heat)], ["Duruşma", l.trial ? `${dateText(l.trial)} · 10:00` : "yok"], ["Avukat", l.lawyer === 2 ? "Av. Selim Bey" : l.lawyer === 1 ? "baro avukatı" : "yok"], ...file],
      groups: [
        { title: "Savunma", note: "İyi bir avukat delili zayıflatır, cezayı indirir. Baro avukatı parasızdır ama dosyayı duruşma sabahı okur.", actions: [{ id: "baro", label: "Barodan avukat iste · ücretsiz", off: !l.trial ? "açık dava yok" : l.lawyer ? "avukatın var" : undefined }, { id: "tut", label: `Av. Selim Bey'i tut · ${tl(LAWYER_FEE)}`, off: !l.trial ? "açık dava yok" : l.lawyer === 2 ? "zaten tuttun" : undefined }] },
        ayikGrup(w),
        { title: "Kestirme yollar", note: "Tanıdığın çoksa dosya kapanabilir. Kapanmazsa para gider; yanlış kişiye denk gelirsen dosya kabarır.", actions: [{ id: "kapat", label: `Dosyayı kapattır · ${tl(cost)}`, off: l.charges.length ? undefined : "dosya yok" }, { id: "teslim", label: "Karakola git, teslim ol", off: l.heat >= 20 && !l.trial ? undefined : "gerek yok" }] },
      ],
    };
  }
  const n = mark(w),
    shop = shutShop(w),
    keeper = !!n && shopkeeper(n),
    none = n ? undefined : "yakınında kimse yok",
    seen = witnesses(w, n?.id ?? null),
    park = wheelsNear(w),
    other = park?.how === "other" ? park : null,
    carried = SOLD.filter((k) => has(p, k) > 0);
  return {
    title: "Karanlık işler", sub: "Kimse bakmıyorken yapılanlar. Her biri iz bırakır: tanık, söylenti, dosya.",
    lines: [["Yakınındaki", n ? n.title : "kimse yok"], ["Gören göz", seen ? `${seen} kişi` : "yok"], ["Durum", `${heatWord(l.heat)} ${heatStars(l.heat)}`.trim()], ["Racon", `${Math.round(l.racon)}/100`], ["Sabıka", String(l.sabika)], ["Duruşma", l.trial ? `${dateText(l.trial)} · 10:00` : "yok"], ...file],
    groups: [
      ...tarzGrup(w),
      yuzGrup(w),
      { title: "Üstündekiler", note: "Üstünde iki alet taşınır; kalanı dolabın arkasında ya da bagajda durur.", actions: [{ id: "go:zula", label: "Üstün, dolabın arkası, bagaj" }] },
      { title: "El çabukluğu", note: "Kalabalık ve karanlık işini kolaylaştırır; yakalanırsan bütün çarşı duyar.", actions: [{ id: "yankesici", label: "Cebine uzan", off: none }, { id: "tezgah", label: "Tezgâhtan aşır", off: keeper && n!.job?.sells?.length ? undefined : "tezgâh başında esnaf yok" }] },
      { title: "Zor kullanmak", note: "Silah gösterirsen para gelir ama mağdur doğruca karakola gider.", actions: [{ id: "darp", label: "Yumruk at", off: none }, { id: "gasp", label: "Silah göster, soy", off: none ?? (armed(p) ? undefined : "silahın yok") }, { id: "kasa", label: keeper ? `${n!.title}: kasayı boşalttır` : "Kasayı boşalttır", not: "Güpegündüz, bir dakikada. Dükkân seni bir mevsim unutmaz.", off: tillWhy(w, n) || undefined }] },
      { title: "Haraç", note: "Racon, güç ve silah esnafı ikna eder. Haftada bir uğrayıp zarfı alırsın; biri konuşana kadar.", actions: [{ id: "harac", label: "Dükkânı korumana al", off: keeper ? (l.rackets[n!.id] ? "zaten ödüyor" : undefined) : "iş başında esnaf yok" }, { id: "topla", label: "Haftalığı topla", off: n && l.rackets[n.id] ? (m >= l.rackets[n.id] ? undefined : "bu hafta ödedi") : "sana ödeyen biri değil" }] },
      { title: "Mal satmak", note: "Herkes alıcı değildir; yanlış kişiye teklif edersen ihbar edilirsin. Üstünde çok malla yakalanırsan suç ticarete döner.", actions: carried.length ? carried.map((k) => ({ id: `sat:${k}`, label: `${STUFF[k].label} sat · ${tl(Math.round((STUFF[k].price * 1.7) / 5) * 5)} (${has(p, k)} var)`, off: none })) : [{ id: "sat:esrar", label: "Satacak malın yok", off: "önce mal bul" }] },
      { title: "Tekerlek", note: "Kilit Sokak'a bakar; levye ve karanlık yardım eder. Çalıntı araçla polisin yanından geçmek ayrı bir cesaret.", actions: [{ id: "arac", label: other ? `${nameOf(other)}${other.from ? ` (${w.npcs.find((q) => q.id === other.from)?.title ?? "biri"})` : ""} çal · %${Math.round(theftOdds(w, other, seen) * 100)}` : "Araç çal", off: other ? undefined : "yanında park etmiş araç yok" }] },
      { title: "Gece işi", note: "Gece yarısından sonra kapalı bir dükkânın kapısında, levyeyle. Bekçi yakındaysa suçüstü.", actions: [{ id: "soygun", label: shop ? `${SHOP_NAME[shop]} kepengini aç${wary(w, shop) ? " · yeni kilit, boş kasa" : ""}` : "Dükkân soy", off: shop ? (has(p, "levye") ? undefined : "levyen yok") : "kapalı bir dükkânın kapısında değilsin" }] },
      { title: "Büyük iş", note: "Önce sofrada konuşulur, sonra bakılır, en son gidilir.", actions: [{ id: "go:masa", label: p.isler?.plan ? "Sofraya dön" : "Sofrayı kur", not: p.isler?.plan ? `Hazırlık %${prep(w)}` : undefined, off: l.racon < NAME && !p.isler?.plan ? `racon ${NAME} ister` : undefined }, ...(p.golge ? [{ id: "go:kutu", label: "Bisküvi kutusu", not: `içinde ${tl(p.golge.kirli)}` }] : [])] },
      ...(l.charges.some((c) => c.who) ? [{ title: "Görenler", note: "Yanına git, konuş: rica edilir, derdi çözülür, korkutulur ya da memleketine yollanır. Hiçbiri sonsuza kadar susmaz.", lines: witnessLines(w), actions: [] }] : []),
    ],
  };
}
