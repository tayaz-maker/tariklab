import type { World } from "../../core/types.ts";
import { tl } from "../../core/money.ts";
import { RENT } from "../../world/people.ts";
import { netWorth } from "../money/finance.ts";
import { bump } from "../stats.ts";
import { say } from "../people/npc.ts";
import { dative, genitive } from "../player.ts";
import { sahip } from "../upkeep.ts";
import { usesStove } from "./winter.ts";
import { bilinen } from "../street/lehce.ts";
import { yurdu } from "../street/sinir.ts";
import { burasi, disarida, ulkesi } from "../yer.ts";

// The goals the street sets the player, chapter by chapter: the first day teaches the street, the
// next ones how to make a living on it, and the long ones what a life there can come to (a trade,
// a home, a name). A goal, once met, stays met; finishing a chapter is noticed in the neighbourhood.

/** The opening scene of each story: a story still on it has not begun. */
const FIRST_SCENES = ["nuri1", "kaan1", "cemo1", "hasan1", "deniz1", "sedat1", "emre1", "songul1", "cansu1", "feride1", "yildiz1"];
export type Goal = { id: string; chapter: string; text: (w: World) => string; done: (w: World) => boolean };

/** Neighbours who count the player a friend. */
export const ahbap = (w: World): number => w.npcs.filter((n) => (n.rel.player ?? 0) >= 20).length;
const count = (have: number, need: number): string => `(${Math.min(need, Math.floor(have))}/${need})`;

export const CHAPTERS = ["İlk gün", "Geçim", "Mahalleli", "Ayakta", "Esnaf", "Yuva", "Mahallenin büyüğü"];
/** What the street says when a chapter is finished (the last one ends the chain). */
const CHAPTER_DONE: Record<string, string> = {
  "İlk gün": "İlk günün geride kaldı. Artık geçimini düşünme vakti.",
  Geçim: "Ekmeğini taştan çıkarmayı öğrendin. Şimdi mahalleye karış.",
  Mahalleli: "Artık yabancı değilsin; Daramcık seni tanıyor. Sırada ayakta kalmak var.",
  Ayakta: "Ayaklarının üstünde duruyorsun. Kendi işin, kendi kazancın olsun.",
  Esnaf: "Kepengi kendin açıyorsun. Bir yuva kurma vakti.",
  Yuva: "Bir yuvan var. Geriye mahallede bir isim bırakmak kalıyor.",
  "Mahallenin büyüğü": "Daramcık'ta sözü dinlenen, kapısı çalınan biri oldun. Mahallenin büyüğüsün.",
};

export const GOALS: Goal[] = [
  { id: "out", chapter: "İlk gün", text: () => "Evden çık, mahalleyi gör", done: (w) => !!w.player.done.out },
  { id: "met", chapter: "İlk gün", text: (w) => `Üç komşuyla tanış ${count(w.player.done.met ?? 0, 3)}`, done: (w) => (w.player.done.met ?? 0) >= 3 },
  { id: "tea", chapter: "İlk gün", text: () => "Karabatak Çay Ocağı'nda bir çay iç", done: (w) => !!w.player.done.tea },
  { id: "ate", chapter: "İlk gün", text: () => "Karnını doyur: simit, lokanta ya da bakkal", done: (w) => !!w.player.done.ate },
  { id: "errand", chapter: "Geçim", text: () => "Bir esnafa “Yapılacak bir iş var mı?” diye sor, emaneti sahibine ulaştır", done: (w) => !!w.player.done.errand },
  { id: "fish", chapter: "Geçim", text: (w) => (!disarida(w) ? "Rıhtımda olta at, tuttuğun balıkları Kaptan'ın tezgâhına sat" : w.player.fish ? "Kovandaki balıkları Daramcık'ta Kaptan'ın tezgâhına sat" : "Olta at; balıkları Daramcık'ta Kaptan alır"), done: (w) => !!w.player.done.fishSold },
  { id: "treat", chapter: "Geçim", text: () => "Çay içen bir komşuna çay ısmarla", done: (w) => !!w.player.done.treat },
  { id: "slept", chapter: "Geçim", text: () => "Akşam evine dön ve sabaha kadar uyu", done: (w) => !!w.player.done.slept },
  { id: "tram", chapter: "Mahalleli", text: () => "Tramvaya bin, mahallenin öbür ucunu gör", done: (w) => !!w.player.done.tram || !!w.player.home.semt },
  { id: "friends", chapter: "Mahalleli", text: (w) => `Üç komşuyla ahbap ol ${count(ahbap(w), 3)}`, done: (w) => ahbap(w) >= 3 },
  { id: "rent", chapter: "Mahalleli", text: (w) => `Ayın biri kira günü: ${dative(sahip(w))} ${tl(w.player.home.rent || RENT)} öde`, done: (w) => !!w.player.done.rent || w.player.home.kind === "mulk" },
  { id: "story", chapter: "Mahalleli", text: () => "Başında sarı ünlem olan bir komşunun derdini dinle (Defter › Hikâyeler)", done: (w) => Object.values(w.player.story).some((t) => !!t.end || (!!t.at && !FIRST_SCENES.includes(t.at))) },
  { id: "number", chapter: "Mahalleli", text: (w) => `Üç komşunun telefon numarasını al ${count(w.player.phone.who.length - 1, 3)}`, done: (w) => w.player.phone.who.length >= 4 },
  // the middle of the road: a steady living
  { id: "errands", chapter: "Ayakta", text: (w) => `Esnafın işini gör, emanetleri ulaştır ${count(w.player.done.errand ?? 0, 12)}`, done: (w) => (w.player.done.errand ?? 0) >= 12 },
  { id: "gig", chapter: "Ayakta", text: (w) => `Telefondaki İş Kapısı'ndan üç iş bitir ${count(w.player.done.gig ?? 0, 3)}`, done: (w) => (w.player.done.gig ?? 0) >= 3 },
  { id: "kadro", chapter: "Ayakta", text: () => "Kadrolu bir işe gir: telefondaki İş Kapısı › Kadrolu, ya da dükkânların kendisi", done: (w) => !!w.player.done.isegiris },
  { id: "elden", chapter: "Ayakta", text: () => "Telefondaki Elden'den bir şey al, onar, alana götür", done: (w) => (w.player.done.elden ?? 0) >= 1 },
  { id: "drive", chapter: "Ayakta", text: () => "Bir tekerleğe bin: rıhtımdan günlük scooter kirala ya da kendininkini al", done: (w) => !!w.player.done.drive },
  { id: "bank", chapter: "Ayakta", text: () => `Bankada ${tl(1000)} biriktir (ATM ya da Sahaf Pasajı'ndaki şube)`, done: (w) => w.player.fin.bank + (w.player.fin.deposit?.amount ?? 0) >= 1000 },
  { id: "rents", chapter: "Ayakta", text: (w) => `Kirayı üç ay aksatmadan öde ${count(w.player.done.rent ?? 0, 3)}`, done: (w) => (w.player.done.rent ?? 0) >= 3 || w.player.home.kind === "mulk" },
  { id: "word", chapter: "Ayakta", text: (w) => `Sözüne güvenilen biri ol: itibar 30 ${count(w.player.stats.itibar, 30)}`, done: (w) => w.player.stats.itibar >= 30 },
  { id: "wish", chapter: "Ayakta", text: () => "Bir komşunun derdine derman ol: ahbabına “Aklın bir yerde. Hayırdır?” diye sor", done: (w) => (w.player.done.wish ?? 0) >= 1 },
  { id: "nest", chapter: "Ayakta", text: () => "Evini ev yap: bir eşya al, geldiğinde yerleştir (telefondaki Eşya ya da Tepe Mobilya)", done: (w) => (w.player.done.furnished ?? 0) >= 1 },
  { id: "cook", chapter: "Ayakta", text: () => "Salı pazarından ya da bakkaldan erzak al, evde ocakta yemek pişir", done: (w) => (w.player.done.cooked ?? 0) >= 1 },
  { id: "coal", chapter: "Ayakta", text: () => "Kışa hazırlan: kömürlüğe en az 250 kg kömür al (Defter › Hayat)", done: (w) => !usesStove(w.player) || (w.player.coal ?? 0) >= 250 || (w.player.done.coalBought ?? 0) >= 250 },
  { id: "storyEnd", chapter: "Ayakta", text: () => "Bir hikâyeyi sonuna vardır: iyi ya da kötü, bir kapı kapansın", done: (w) => Object.values(w.player.story).some((t) => !!t.end) },
  // a trade of one's own
  { id: "biz", chapter: "Esnaf", text: () => "Kendi işini kur: boş dükkânlardan birine bak, tut, kepengini sen kaldır", done: (w) => !!w.player.biz || !!w.player.done.bizOpened },
  { id: "bizProfit", chapter: "Esnaf", text: () => "İşin bir ayı, giderler ve vergi düştükten sonra kârla kapatsın", done: (w) => (w.player.done.bizProfit ?? 0) >= 1 },
  { id: "worth", chapter: "Esnaf", text: (w) => `Net varlığın ${tl(25000)}'e çıksın (şu an ${tl(Math.round(netWorth(w)))})`, done: (w) => netWorth(w) >= 25000 },
  // a home
  { id: "home", chapter: "Yuva", text: () => "Daha iyi bir eve geç: deniz gören ya da Selvili'deki 2+1'e taşın, ya da kendi evini al", done: (w) => w.player.home.tier >= 2 || w.player.home.kind === "mulk" },
  { id: "friends8", chapter: "Yuva", text: (w) => `Sekiz komşuyla ahbap ol ${count(ahbap(w), 8)}`, done: (w) => ahbap(w) >= 8 },
  { id: "guest", chapter: "Yuva", text: (w) => `Evinde üç kere misafir ağırla: ahbabını telefonla çağır ${count(w.player.done.guest ?? 0, 3)}`, done: (w) => (w.player.done.guest ?? 0) >= 3 },
  { id: "family", chapter: "Yuva", text: () => "Hayatını biriyle birleştir: nişanlan ya da evlen", done: (w) => w.player.love.stage >= 3 },
  // a name
  { id: "known", chapter: "Mahallenin büyüğü", text: (w) => `Daramcık'ta herkesle tanış ${count(w.npcs.filter((n) => w.player.met[n.id]).length, w.npcs.length)}`, done: (w) => w.npcs.every((n) => w.player.met[n.id]) },
  { id: "pull", chapter: "Mahallenin büyüğü", text: (w) => `Dairelerde de sözün geçsin: nüfuz 30 ${count(w.player.stats.nufuz, 30)}`, done: (w) => w.player.stats.nufuz >= 30 },
  { id: "elder", chapter: "Mahallenin büyüğü", text: (w) => `İtibarın 70, tanınırlığın 60 olsun (${Math.floor(w.player.stats.itibar)} · ${Math.floor(w.player.stats.taninirlik)})`, done: (w) => w.player.stats.itibar >= 70 && w.player.stats.taninirlik >= 60 },
];

/** The same for whoever was born in Poland: the first chapters are Warsaw's, the last one leads to the other city. An aim that is had in the same way keeps its
 *  name, and with it whatever points to it (sim/time/guide.ts). */
const PL_CHAPTERS = ["İlk gün", "Geçim", "Mahalleli", "Ayakta", "Yuva", "İki şehir"];
const PL_DONE: Record<string, string> = {
  "İlk gün": "İlk günün geride kaldı. Şehir seni henüz tanımıyor ama itmedi de.",
  Geçim: "Ekmeğini çıkarıyorsun. Şimdi avluya karış.",
  Mahalleli: "Merdivende selam alıyorsun; burada bu, akrabalık sayılır. Sırada ayakta kalmak var.",
  Ayakta: "Ayaklarının üstünde duruyorsun. Bir yuva kurma vakti.",
  Yuva: "Bir yuvan var. Haritanın öbür ucunda da çay var.",
  "İki şehir": "İki şehrin var, iki de adresin. Uçakta cam kenarı artık alışkanlık.",
};
const turkiyede = (w: World): boolean => !!w.player.done.tea || ulkesi(burasi(w)) === "tr" || Object.keys(w.player.done).some((k) => k.startsWith("semt:") && ulkesi(k.slice(5)) === "tr");
const ayni = (id: string, chapter?: string, text?: Goal["text"]): Goal => {
  const g = GOALS.find((q) => q.id === id)!;
  return { ...g, ...(chapter ? { chapter } : {}), ...(text ? { text } : {}) };
};
const plGoals = (): Goal[] => [
  ayni("out", undefined, () => "Evden çık, avluyu gör"), ayni("met"), ayni("ate", undefined, () => "Karnını doyur: süt barı, fırın ya da kebapçı"),
  ayni("errand"), ayni("slept"), ayni("kadro", "Geçim", () => "Bir işe gir: camlardaki kâğıtlar ya da telefondaki İş Kapısı › Kadrolu"),
  ayni("friends"), ayni("rent", undefined, (w) => `Ayın biri kira günü: ${tl(w.player.home.rent)} hazır olsun`), ayni("story"), ayni("number"),
  ayni("bank", undefined, () => `Bankada ${tl(1000)} biriktir`), ayni("rents"), ayni("word"), ayni("nest", undefined, () => "Odanı ev yap: telefondaki Eşya'dan bir şey al, gelince yerleştir"), ayni("cook", undefined, () => "Bakkaldan erzak al, ocakta yemek pişir"), ayni("storyEnd"),
  { id: "plev", chapter: "Yuva", text: () => "Kendi kapın olsun: odadan çık, bir daire tut ya da al", done: (w) => w.player.home.tier >= 1 || w.player.home.kind === "mulk" || w.player.home.semt === undefined }, ayni("friends8"), ayni("family"),
  { id: "plpas", chapter: "İki şehir", text: () => "Pasaport al: Yabancılar Dairesi'nin yan binası, hafta içi", done: (w) => (w.player.yol?.pas ?? 0) > 0 },
  { id: "pldil", chapter: "İki şehir", text: () => "Türkçede A1 ol: telefondaki Türkçe, günde altı kelime", done: (w) => bilinen(w) >= 15 },
  { id: "plucus", chapter: "İki şehir", text: () => "Türkiye'ye uç: bir durağa git, Uçakla git'i seç", done: turkiyede },
  { id: "plcay", chapter: "İki şehir", text: () => "Daramcık'ta, Karabatak Çay Ocağı'nda bir çay iç", done: (w) => !!w.player.done.tea },
];
let plList: Goal[] | null = null;
/** The aims of this life, its chapters, and what the street says when one of them is over. */
export const hedefler = (w: World): Goal[] => (yurdu(w) === "pl" ? (plList ??= plGoals()) : GOALS);
export const bolumler = (w: World): string[] => (yurdu(w) === "pl" ? PL_CHAPTERS : CHAPTERS);
const key = (id: string): string => `g:${id}`;
/** Whoever grew up here has nothing to learn of the street: the first chapters are behind them. */
export const knownHere = (p: World["player"]): void => {
  for (const g of GOALS) if (CHAPTERS.indexOf(g.chapter) < 3) p.done[key(g.id)] = 1;
};
/** Met, now or before. */
export const goalMet = (w: World, g: Goal): boolean => !!w.player.done[key(g.id)] || g.done(w);
/** The first goal not yet met, in chain order. */
export const nextGoal = (w: World): Goal | null => hedefler(w).find((g) => !goalMet(w, g)) ?? null;

/** Latch goals as they are met, and mark the end of a chapter. Called every game minute. */
export function goalsMinute(w: World, m: number): void {
  const p = w.player;
  if (p.held || m % 5) return;
  const l = hedefler(w), bolum = bolumler(w);
  for (const g of l) {
    if (p.done[key(g.id)] || !g.done(w)) continue;
    p.done[key(g.id)] = m;
    const rest = l.filter((x) => x.chapter === g.chapter);
    if (rest.every((x) => p.done[key(x.id)])) {
      // a chapter behind you lifts the spirits, and the long ones get you talked about
      const i = bolum.indexOf(g.chapter);
      bump(p, "moral", 4);
      if (i >= 3) {
        bump(p, "taninirlik", 2);
        say(w, m, disarida(w) ? `Merdivende ${genitive(p.name)} adı sık geçer oldu.` : `Çay ocağında ${genitive(p.name)} adı sık geçer oldu.`);
      }
      w.toast = { text: `«${g.chapter}» tamam. ${(yurdu(w) === "pl" ? PL_DONE : CHAPTER_DONE)[g.chapter]}`, tick: w.tick };
    }
  }
}
