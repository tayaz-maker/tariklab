import type { Attr, ConvoOpt, Npc, Player, World } from "../../core/types.ts";
import { DAY, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { rnd } from "../../core/rng.ts";
import { sozAt } from "./ses.ts";
import { calledBy } from "../../core/name.ts";
import { priced, r2 } from "../../core/money.ts";
import { bump } from "../stats.ts";
import { ATTR_LABELS, train } from "../rpg.ts";
import { record } from "../crime/crime.ts";
import { startFight } from "../crime/fight.ts";
import { dressBonus } from "../body/wear.ts";
import { afterRing } from "../body/habit.ts";
import { MORE_ENDINGS, MORE_FIRST, MORE_NAMES, MORE_SCENES, MORE_WAITS, MORE_WHERE, purse } from "./tales.ts";
import { semtBekler, semtSahnesi } from "./semthikaye.ts";
import { HIKAYELER } from "../../world/areas/index.ts";

// Stories and dice. Six people of Daramcık each carry a short chain of scenes (ADDICTED's Nuri amca,
// Kaan, Deniz, Cemo and Hasan abi, and Sedat Reis, an old man of the neighbourhood). A scene is
// opened by talking to its person once it is due; its choices may roll an attribute. Every roll
// is shown before it is made ("Karizma 5 · %62") and decided by the world's own random stream,
// so a save replays the same way. Ordinary conversations get one dice choice a day as well.
//
// Content line (owner's 18+ rule): rough language only when the player turns it on, violence and
// death may happen, intimacy stays off-screen, and no text says how much of a substance, how it is
// taken or where it is found.

/** A story's place: the scene now due (or "" when finished), the minute it becomes due, how it
 * ended, and small counters the scenes leave for each other. */
export type Tale = { at: string; wait: number; end: string; f: Record<string, number> };
export type Check = { attr: Attr; diff: number };
type Choice = {
  id: string;
  label: string;
  check?: Check;
  /** Is this choice part of the scene at all, given how the story has gone? Hidden when false. */
  show?: (t: Tale) => boolean;
  /** Can this choice be taken now? A string says why not. */
  can?: (w: World) => string | null;
  /** What happens; `ok` is the roll's outcome (true when there was no roll). Returns the words shown. */
  run: (w: World, ok: boolean, t: Tale) => string;
  /** The scene after this one, or null to end the story with `end`. */
  next?: (w: World, ok: boolean, t: Tale) => string | null;
  /** How long until the next scene is due, in minutes. */
  after?: number;
  end?: (w: World, ok: boolean, t: Tale) => string;
};
export type Scene = {
  id: string;
  who: string;
  /** The line offered in an ordinary conversation when the scene is due. */
  hook: string;
  /** Anything the hour, the place or the player's life must allow. */
  when?: (w: World) => boolean;
  say: (w: World, t: Tale) => string;
  choices: Choice[];
};

let harsh = false;
/** Rough language on or off (the pause menu's switch). Off by default. */
export function setHarsh(on: boolean): void {
  harsh = on;
}
export const isHarsh = (): boolean => harsh;
const h = (soft: string, rough: string): string => (harsh ? rough : soft);

/** The chance a roll succeeds: an even chance when the attribute equals the difficulty, 13 points a step either way. */
export const chanceOf = (p: Player, c: Check): number => Math.max(0.05, Math.min(0.95, 0.5 + (p.rpg.attr[c.attr] - c.diff) * 0.13 + dressBonus(p, c.attr) + (p.duygu?.z[c.attr] ?? 0)));
export const checkLabel = (p: Player, c: Check): string => `🎲 ${ATTR_LABELS[c.attr][0]} ${c.diff} · %${Math.round(chanceOf(p, c) * 100)}`;
/** Roll it, and let the attribute learn either way: more from a win than from a loss. */
export function roll(w: World, c: Check): boolean {
  const ok = rnd(w) < chanceOf(w.player, c);
  train(w, c.attr, ok ? 6 : 3);
  return ok;
}

const night = (w: World): boolean => {
  const t = todOf(minuteOf(w));
  return t >= hm(20) || t < hm(2, 30);
};
const evening = (w: World): boolean => {
  const t = todOf(minuteOf(w));
  return t >= hm(17) || t < hm(1);
};
const dep = (p: Player): number => Math.max(0, ...Object.values(p.body.dep));
/** Where the story of somebody begins; "" for whoever has none. */
const first = (id: string): string => FIRST[id] ?? HIKAYELER[id]?.sahneler[0].id ?? "";
const tale = (p: Player, id: string): Tale => (p.story[id] ??= { at: first(id), wait: 0, end: "", f: {} });
/** A story as it stands, without starting it: looking at somebody is not meeting them. */
const peek = (p: Player, id: string): Tale => p.story[id] ?? { at: first(id), wait: 0, end: "", f: {} };
export const rel = (w: World, id: string, by: number): void => {
  const n = w.npcs.find((q) => q.id === id);
  if (n) n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + by));
};
export const rel0 = (w: World, id: string): number => w.npcs.find((q) => q.id === id)?.rel.player ?? 0;
export const pay = (p: Player, v: number): void => {
  p.money = r2(p.money - v);
};

// ---- the six stories ---------------------------------------------------------------------------

const SCENES: Scene[] = [
  // NURİ AMCA — Çarşı Bakkalı's forty-first year, and a chain store that wants the corner
  {
    id: "nuri1", who: "nuri", hook: "📖 Dükkânın önü neden böyle sessiz, Nuri amca?",
    say: () => "Nuri amca gözlüğünü çıkardı. \"Kırk bir yıl evladım. Ev sahibi kirayı ikiye katladı; zincir marketin adamı da her hafta kapıda. 'Satın alırız' diyorlar. Dükkân satılık değil ama kira ödenmezse ne olur, sen söyle.\"",
    choices: [
      { id: "sozlesme", label: "Kira sözleşmesine bir bakalım.", check: { attr: "zihin", diff: 4 },
        run: (w, ok, t) => { t.f.law = ok ? 1 : 0; return ok ? "Sararmış sözleşmenin dördüncü maddesinde buldun: artış ancak yıllık enflasyon kadar olabilir. Nuri amca kâğıdı iki eliyle tuttu." : "Satırlar birbirine girdi. \"Avukata sormak lazım\" dedin; Nuri amca başını salladı, inanmadı."; },
        next: () => "nuri15", after: 1 * DAY },
      { id: "imza", label: "Mahalleyi toplayalım; imza kampanyası.", check: { attr: "karizma", diff: 4 },
        run: (w, ok, t) => { t.f.people = ok ? 1 : 0; if (ok) bump(w.player, "itibar", 3); return ok ? "Akşama kadar kırk iki imza topladın. Rıza Usta çay ocağına bile bir liste astı." : "Kapıları çaldın; çoğu \"haklısın ama\" deyip kapıyı kapadı. On bir imza."; },
        next: () => "nuri15", after: 1 * DAY },
      { id: "yok", label: "Elimden bir şey gelmez amca, kusura bakma.",
        run: () => "Nuri amca \"Sağ ol evladım, sordun ya\" dedi. Sesinde kırgınlık yoktu; o daha kötüydü.",
        next: () => "nuri15", after: 2 * DAY },
    ],
  },
  {
    id: "nuri15", who: "nuri", hook: "📖 O kalın defter ne, Nuri amca?",
    say: () => "Nuri amca tezgâhın altından yıpranmış bir defter çıkardı. \"Veresiye. Kırk bir yılın hesabı burada; yarısı ödenmedi, ben de istemedim. Ama Bora Bey'in önüne para koymak lazım. Dizlerim de tutmuyor; dükkânı bir saat bırakıp kapı kapı dolaşamam.\"",
    choices: [
      { id: "tahsil", label: "Defteri ver amca, borçluları ben dolaşırım.", check: { attr: "karizma", diff: 5 },
        run: (w, ok, t) => { t.f.help = ok ? 1 : 0; if (ok) bump(w.player, "itibar", 2); return ok ? "Kimseyi utandırmadan istedin: \"Nuri amcanın dükkânı için.\" Akşama zarf doldu. İsmet Bey borcundan fazlasını koydu, adını yazdırmadı." : "Kapılar açıldı, bahaneler de. \"Ay başında\" diyenlerin sayısını unuttun. Zarfta üç buruşuk banknot var."; },
        next: () => "nuri2", after: 1 * DAY },
      { id: "tezgah", label: "Sen dolaş amca, tezgâha ben bakarım.", check: { attr: "zihin", diff: 3 },
        run: (w, ok, t) => { t.f.help = ok ? 1 : 0; pay(w.player, -40); return ok ? "Öğleden akşama tezgâhtaydın; kasa kuruşu kuruşuna tuttu. Nuri amca döndüğünde zarfı doluydu. Eline kırk lira sıkıştırdı, itiraz ettirmedi." : "Terazinin darasını unuttun, iki müşteriye eksik para üstü verdin. Nuri amca farkı cebinden kapattı; yine de eline kırk lira sıkıştırdı."; },
        next: () => "nuri2", after: 1 * DAY },
      { id: "yak", label: "O defteri kapat amca. Mahalle sana borçlu kalsın.",
        run: (w) => { rel(w, "nuri", 6); return "Nuri amca defteri kapattı, uzun uzun güldü. \"Babam da böyle derdi. O yüzden zengin olamadık ya.\" Defteri yerine koydu."; },
        next: () => "nuri2", after: 1 * DAY },
    ],
  },
  {
    id: "nuri2", who: "nuri", hook: "📖 Zincir marketin adamı yine mi geldi?",
    say: (w, t) => `"Bora Bey bugün yine geldi. Bu sefer kâğıtla: üç gün süre." Nuri amca masaya bir zarf bıraktı.${t.f.law ? " Sözleşmedeki madde zarfın üstünde, kırmızı kalemle işaretli." : ""}${t.f.people ? " Yanında mahallenin imza listesi." : ""}${t.f.help ? " Veresiyeden toplanan para da zarfın içinde." : ""}`,
    choices: [
      { id: "pazarlik", label: "Bora Bey'le ben konuşayım.", check: { attr: "karizma", diff: 6 },
        run: (w, ok, t) => { t.f.win = ok || (t.f.law ?? 0) + (t.f.people ?? 0) + (t.f.help ?? 0) >= 2 ? 1 : 0; return t.f.win ? `Bora Bey'e ${t.f.law ? "maddeyi, " : ""}${t.f.people ? "imzaları, " : ""}${t.f.help ? "peşin kirayı, " : ""}mahallenin gözünü gösterdin. "Başka köşe çok" dedi, kartvizitini geri aldı.` : "Bora Bey seni dinledi, saatine baktı. \"Kişisel değil, iş\" dedi."; },
        next: () => "nuri3", after: 2 * DAY },
      { id: "korkut", label: "Bora Bey'e bu mahallenin raconunu anlatayım.", check: { attr: "sokak", diff: 5 },
        run: (w, ok, t) => { t.f.win = ok ? 1 : 0; t.f.threat = 1; if (ok) { w.player.law.racon = Math.min(100, w.player.law.racon + 6); record(w, "harac", 0.25, 8); } else record(w, "harac", 0.6, 14); return ok ? "Bora Bey bir daha gelmedi. Mahallede adın biraz daha ağır anılır oldu; karakolda da." : "Bora Bey telefonu çıkardı, konuşmanı kaydettiğini gösterdi. Dükkân yine de kapanacak; sana da bir dosya açıldı."; },
        next: () => "nuri3", after: 2 * DAY },
      { id: "ode", label: "Bir yıllık kira farkını ben veririm · ₺1.200", can: purse(1200),
        run: (w, ok, t) => { pay(w.player, 1200); t.f.win = 1; bump(w.player, "itibar", 6); return "Zarfa parayı koydun, Nuri amcanın eline bıraktın. Hiçbir şey demedi; elini omzunda uzun süre tuttu."; },
        next: () => "nuri3", after: 2 * DAY },
    ],
  },
  {
    id: "nuri3", who: "nuri", hook: "📖 Nuri amca seni dükkâna çağırıyor.",
    say: (w, t) => (t.f.win ? `Vitrine el yazısıyla bir kâğıt asılmış: "Kırk birinci yılımız."${t.f.threat ? " Nuri amca sana biraz çekingen bakıyor; Bora Bey'e ne dediğini duymuş." : ""} Tezgâhın arkasından bir anahtar uzattı. "Dizlerim artık sabah açılışa yetmiyor. Haftada birkaç sabah kepengi sen açar mısın? Para az, ama simit benden."` : "Raflar boşalmış, koliler kapının önünde. Nuri amca son koliyi bantlıyor. \"Kırk bir yıl üç koliye sığdı evladım. Terazi kaldı bir de; onu kimseye veremedim.\""),
    choices: [
      { id: "anahtar", label: "Anahtarı alırım amca.", show: (t) => !!t.f.win,
        run: (w, ok, t) => { t.f.key = 1; rel(w, "nuri", 10); bump(w.player, "itibar", 3); pay(w.player, -60); train(w, "zihin", 6); return "Anahtarı anahtarlığına taktın. Ertesi sabah altıda kepengi kaldırdın; ilk müşteri Rıza Usta'ydı. Hafta sonu Nuri amca eline ₺60 sıkıştırdı."; },
        next: () => null, end: () => "cirak" },
      { id: "musteri", label: "Anahtar sende kalsın amca; ben müşterin olurum.", show: (t) => !!t.f.win,
        run: (w) => { rel(w, "nuri", 4); return "\"Peki\" dedi Nuri amca, anahtarı cebine koydu. \"Ama simit yine benden.\""; },
        next: () => null, end: () => "kurtuldu" },
      { id: "tasi", label: "Kolileri ben taşırım.", check: { attr: "beden", diff: 3 }, show: (t) => !t.f.win,
        run: (w, ok) => { rel(w, "nuri", ok ? 10 : 7); if (!ok) bump(w.player, "saglik", -4); return ok ? "Üç koli, iki kat merdiven, bir de buzdolabı. Nuri amca yeni evinin kapısında sana sarıldı." : "Üçüncü kolide belin tutuldu. Nuri amca \"Bırak evladım\" dedi, bırakmadın; akşam ağrı kesiciyle uyudun."; },
        next: () => null, end: () => "kapandi" },
      { id: "terazi", label: "Teraziyi bana ver amca; ben saklarım.", show: (t) => !t.f.win,
        run: (w, ok, t) => { t.f.terazi = 1; rel(w, "nuri", 8); bump(w.player, "maneviyat", 3); return "Pirinç kefeli, ağır bir terazi. Evine götürüp pencerenin önüne koydun. Nuri amca \"Kırk bir yıl kimseye eksik tartmadı\" dedi."; },
        next: () => null, end: () => "terazi" },
    ],
  },
  // KAAN — an old friend from school, a courier now, who does not know how to stop
  {
    id: "kaan1", who: "kaan", hook: "📖 Kaan? Sen misin lan?", when: evening,
    say: () => h("\"Kanka! Yıllar oldu! Bu akşam bizim ekip toplanıyor, eskisi gibi. Gelsene.\" Kaan'ın gözleri fazla parlıyor; konuşurken bir yandan telefonuna bakıyor.", "\"Oha, sen misin lan! Yıllar oldu amına koyayım! Bu akşam bizim ekip toplanıyor, gelsene.\" Kaan'ın gözleri fazla parlıyor; konuşurken bir yandan telefonuna bakıyor."),
    choices: [
      { id: "gel", label: "Olur, gelirim.",
        run: (w, ok, t) => { t.f.night = 1; const p = w.player; bump(p, "moral", 8); p.energy = Math.max(0, p.energy - 25); p.body.dep.alkol = Math.min(100, (p.body.dep.alkol ?? 0) + 6); pay(p, Math.min(p.money, 60)); rel(w, "kaan", 10); return "Gece uzun sürdü. Sabaha karşı Kaan'ın kanepesinde uyandın; ne konuştuğunuzu hatırlamıyorsun, cebin hafiflemiş."; },
        next: () => "kaan2", after: 2 * DAY },
      { id: "cay", label: "Bu akşam olmaz; yarın çay içelim.", check: { attr: "irade", diff: 4 },
        run: (w, ok, t) => { if (ok) { rel(w, "kaan", 4); return "\"Sen bilirsin kanka\" dedi; yarın çay ocağında buluşmak için sözleştiniz."; } t.f.night = 1; bump(w.player, "moral", 5); w.player.energy = Math.max(0, w.player.energy - 25); return "\"Hadi be, bir saatliğine\" dedi. Bir saat dört oldu."; },
        next: () => "kaan2", after: 2 * DAY },
      { id: "iyimi", label: "Kaan, sen iyi misin?", check: { attr: "karizma", diff: 5 },
        run: (w, ok, t) => { if (ok) { t.f.open = 1; rel(w, "kaan", 8); return h("Kaan bir süre sustu. \"Bırakacağım diyorum abi, sonra akşam oluyor.\" Gözlerini kaçırdı.", "Kaan bir süre sustu. \"Bırakacağım diyorum abi, sonra akşam oluyor. Siktir et.\" Gözlerini kaçırdı."); } return "\"Ne olacak kanka, turp gibiyim!\" Güldü; gülüşü çabuk bitti."; },
        next: () => "kaan2", after: 2 * DAY },
    ],
  },
  {
    id: "kaan2", who: "kaan", hook: "📖 Kaan, yüzün bembeyaz.",
    say: () => h(`"Cemo'ya hesap var kanka. Ortalıkta görünmüyorum. ₺400 lazım, yoksa…" Cümleyi bitirmedi.`, `"Cemo'ya hesap var lan. Ortalıkta görünmüyorum. ₺400 lazım, yoksa beni sikerler." Cümleyi kendi bile beğenmedi.`),
    choices: [
      { id: "borc", label: "Borç vereyim · ₺400", can: purse(400),
        run: (w, ok, t) => { pay(w.player, 400); t.f.lent = 1; rel(w, "kaan", 10); return "Parayı aldı, \"Haftaya\" dedi. İkiniz de haftanın gelmeyeceğini biliyordunuz."; },
        next: () => "kaan3", after: 3 * DAY },
      { id: "cemo", label: "Cemo'yla ben konuşurum.", check: { attr: "sokak", diff: 5 },
        run: (w, ok, t) => { t.f.cemo = ok ? 1 : 0; tale(w.player, "cemo").f.kaan = 1; if (ok) w.player.law.racon = Math.min(100, w.player.law.racon + 3); return ok ? "Cemo'yu kıraathanenin arkasında buldun. Konuştunuz; borç bir ay ertelendi. Cemo sana uzun uzun baktı." : "Cemo seni dinledi, güldü. \"Sen kimsin de araya giriyorsun?\" Kaan'ın borcu yerinde; senin de artık bir adın var onun defterinde."; },
        next: () => "kaan3", after: 3 * DAY },
      { id: "hasan", label: "Seni biriyle tanıştırayım: Hasan abi.",
        run: (w, ok, t) => { t.f.hasan = 1; return (t.f.open ?? 0) ? "Kaan önce itiraz etti, sonra \"Bir kere\" dedi. Perşembe akşamı muhtarlığın alt katına gelecek." : h("\"Ben toplantılık değilim kanka.\" Ama numarayı kaydetti.", "\"Ben o toplantıcı ayaklarına yatmam lan.\" Ama numarayı kaydetti."); },
        next: () => "kaan3", after: 3 * DAY },
    ],
  },
  {
    id: "kaan3", who: "kaan", hook: "📖 Kaan'dan gece yarısı bir mesaj: \"gel\"", when: night,
    say: (w, t) => ((t.f.hasan ?? 0) && (t.f.open ?? 0) ? "Kaan seni Rüzgâr Apartmanı'nın önünde bekliyor. \"Üç gündür temizim kanka. Ellerim titriyor ama üç gün.\" Sesi titriyor." : "Kaan'ın kapısı aralık. İçeride Kaan yerde, nefesi düzensiz; dudakları morarmış. Telefonun elinde."),
    choices: [
      { id: "yanında", label: "Yanında dururum, sabaha kadar.",
        run: (w, ok, t) => { if ((t.f.hasan ?? 0) && (t.f.open ?? 0)) { t.f.clean = 1; rel(w, "kaan", 15); train(w, "irade", 6); return "Sabaha kadar çay içip konuştunuz. Güneş doğarken Kaan uyudu; sen de pencerenin önünde."; } return "112'yi aradın, yan yatırdın, ambulans gelene kadar konuştun onunla. Kaan yaşıyor. Hastane koridorunda sabahı ettin."; },
        next: () => "kaan4", after: 4 * DAY },
      { id: "kac", label: "Bu benim işim değil.", check: { attr: "maske", diff: 3 },
        run: (w, ok, t) => { if ((t.f.hasan ?? 0) && (t.f.open ?? 0)) { rel(w, "kaan", -20); return "Kaan bir süre arkandan baktı. Sonra telefonunu kapattı."; } t.f.dead = 1; bump(w.player, "moral", -25); bump(w.player, "maneviyat", -5); return ok ? "Kapıyı çekip gittin. Sabah Rüzgâr Apartmanı'nın önünde bir ambulans vardı; kimse sana bir şey sormadı." : "Kapıyı çekip gittin. Sabah ambulans geldi; komşular seni merdivende gördüklerini söyledi."; },
        next: () => null, end: (w, ok, t) => {
          if (!(t.f.dead ?? 0)) return "kopuk";
          return "oldu";
        } },
    ],
  },
  // CEMO — the night's own businessman
  {
    id: "kaan4", who: "kaan", hook: "📖 Kaan: \"Bir dakikan var mı kanka?\"", when: evening,
    say: (w, t) => ((t.f.clean ?? 0) ? "Kaan motorunu satmış. \"Kuryelikte gece çok kanka; gece de bana iyi gelmiyor. Hasan abinin nalburunda iş var, sabah sekiz akşam beş. Gitsem mi? Ya beceremezsem?\"" : h("Kaan hastaneden çıkalı dört gün oldu. Yine motorun üstünde, gözleri yine fazla parlak. \"O gece için sağ ol kanka. Ama hayat devam, değil mi?\"", "Kaan hastaneden çıkalı dört gün oldu. Yine motorun üstünde, gözleri yine fazla parlak. \"O gece için sağ ol lan. Ama hayat devam, siktir et.\"")),
    choices: [
      { id: "git", label: "Git Kaan; ilk gün ben de gelirim.", show: (t) => !!t.f.clean,
        run: (w) => { rel(w, "kaan", 10); rel(w, "hasan", 4); train(w, "karizma", 5); return "Sabah sekizde nalburun önündeydiniz. Hasan abi Kaan'a bir önlük uzattı, sana göz kırptı. Akşam Kaan'ın elleri boyalıydı; titremiyordu."; },
        next: () => null, end: () => "nalbur" },
      { id: "yavas", label: "Acele etme; önce perşembeleri otur.", show: (t) => !!t.f.clean,
        run: (w) => { rel(w, "kaan", 6); return "\"Haklısın\" dedi Kaan. \"Önce perşembe.\" Telefonunun takvimine yazdı."; },
        next: () => null, end: () => "temiz" },
      { id: "hasan", label: "Bu sefer gerçekten: seni Hasan abiyle tanıştırayım.", check: { attr: "karizma", diff: 5 }, show: (t) => !t.f.clean,
        run: (w, ok, t) => { if (ok) { t.f.hasan = 1; rel(w, "kaan", 12); rel(w, "hasan", 4); return "Kaan uzun süre motorun deposuna baktı. \"Perşembe saat kaçta?\" dedi sonunda. O perşembe kapıdan girerken elini omzuna koydun."; } rel(w, "kaan", 2); return h("\"Sonra kanka, sonra.\" Motorunu çalıştırdı.", "\"Sonra lan, sonra.\" Motorunu çalıştırdı."); },
        next: () => null, end: (w, ok) => (ok ? "temiz" : "hastane") },
      { id: "birak", label: "Hayat devam, haklısın.", show: (t) => !t.f.clean,
        run: () => "Kaan güldü, gaza bastı. Motorun sesi sokağın sonunda kayboldu.",
        next: () => null, end: () => "hastane" },
    ],
  },
  {
    id: "cemo1", who: "cemo", hook: "📖 Cemo: \"Bir dakika gelsene.\"", when: night,
    say: () => h("Cemo seni sokak lambasının dışına çekti. \"Bir paket var. Kanalın öbür tarafına, Değirmenaltı'na. Ne olduğunu sorma. ₺250, yarım saatlik iş.\"", "Cemo seni sokak lambasının dışına çekti. \"Bir paket var. Kanalın öbür yakasına. Ne olduğunu sorma, sorarsan siktir olup gidersin. ₺250, yarım saatlik iş.\""),
    choices: [
      { id: "tasi", label: "Taşırım.", check: { attr: "maske", diff: 4 },
        run: (w, ok, t) => { t.f.jobs = (t.f.jobs ?? 0) + 1; w.player.money = r2(w.player.money + 250); w.player.law.racon = Math.min(100, w.player.law.racon + 4); if (!ok) record(w, "ticaret", 0.35, 18); rel(w, "cemo", 10); return ok ? "Paketi teslim ettin; kimse yüzüne bakmadı. Cemo parayı elinde katlayarak verdi." : "Köprüde Memur Derya'nın gözü sana takıldı; durdurmadı ama baktı. Paket yerine ulaştı, adın da bir yere yazıldı."; },
        next: () => "cemo15", after: 2 * DAY },
      { id: "kibar", label: "Ben bu işlere girmem, kusura bakma.", check: { attr: "sokak", diff: 4 },
        run: (w, ok, t) => { if (ok) { w.player.law.racon = Math.min(100, w.player.law.racon + 2); return "Cemo omuz silkti. \"Dürüst adamsın, ona saygım var.\" Bir daha sormayacak gibi baktı."; } t.f.enemy = 1; return h("Cemo'nun yüzü gerildi. \"Seni gördük, unutmayız.\"", "Cemo'nun yüzü gerildi. \"Bak sen… Seni gördük amına koyayım, unutmayız.\""); },
        next: (w, ok) => (ok ? null : "cemo2"), after: 3 * DAY, end: () => "uzak" },
      { id: "ihbar", label: "Komiser Kenan'a anlatırım.", check: { attr: "maske", diff: 6 },
        run: (w, ok, t) => { if (ok) { t.f.jail = 1; bump(w.player, "itibar", 4); return "İsimsiz bir telefon, karakolun arka kapısında beş dakikalık bir konuşma. İki gün sonra Cemo'nun kapısına polis geldi."; } t.f.enemy = 2; return "İhbarın yerine ulaştı; ama ertesi gün Cemo'nun bakışından kimin ihbar ettiğini bildiğini anladın."; },
        next: (w, ok) => (ok ? null : "cemo2"), after: 2 * DAY, end: () => "iceride" },
    ],
  },
  {
    id: "cemo15", who: "cemo", hook: "📖 Cemo bu sefer yalnız; elinde iki çay.", when: night,
    say: () => h("Cemo bir çayı sana uzattı. \"Kardeşim Baran var, on dokuz yaşında. Sınava çalışacağına arkamdan dolaşıyor: 'Abi ben de.' Ben ona laf anlatamıyorum; ağzımdan çıkan her şey yalan gibi geliyor. Sen anlat. Bu işin sonunu.\"", "Cemo bir çayı sana uzattı. \"Kardeşim Baran var, on dokuz yaşında. Sınava çalışacağına götümün dibinde dolaşıyor: 'Abi ben de.' Ben ona laf anlatamıyorum. Sen anlat. Bu boktan işin sonunu.\""),
    choices: [
      { id: "anlat", label: "Baran'la ben konuşurum.", check: { attr: "karizma", diff: 5 },
        run: (w, ok, t) => { if (ok) { t.f.baran = 1; rel(w, "cemo", 12); bump(w.player, "moral", 4); return "Baran'la rıhtımda iki saat oturdun. Ona para saymayı değil, sayan elleri anlattın. Ertesi sabah onu dershanenin önünde gördün; sana el salladı."; } rel(w, "cemo", 4); return "Baran seni dinledi, güldü: \"Sen de onun adamısın abi.\" Haklıydı da."; },
        next: () => "cemo2", after: 3 * DAY },
      { id: "ornek", label: "Bu senin işin Cemo; kardeşine örnek ol.", check: { attr: "irade", diff: 4 },
        run: (w, ok, t) => { if (ok) { t.f.think = 1; rel(w, "cemo", 6); return "Cemo bir şey demedi. Çayını bitirdi, bardağı ters kapadı. Gitmeden önce \"Düşüneceğim\" dedi; ilk kez yalan gibi gelmedi."; } rel(w, "cemo", -4); return h("\"Bana akıl verme\" dedi Cemo; çayını yarım bıraktı.", "\"Bana akıl verme lan\" dedi Cemo; çayını yarım bıraktı."); },
        next: () => "cemo2", after: 3 * DAY },
    ],
  },
  {
    id: "cemo2", who: "cemo", hook: "📖 Cemo yine kapında.", when: night,
    say: (w, t) => ((t.f.enemy ?? 0) ? h("Cemo iki adamıyla sokağın başında. \"Hesaplaşmamız var.\"", "Cemo iki adamıyla sokağın başında. \"Hesaplaşmamız var orospu çocuğu.\"") : `${t.f.baran ? "\"Baran dershaneye gidiyor; sana borçluyum.\" Cemo sustu, sonra işe döndü. " : t.f.think ? "Cemo'nun gözünde bir yorgunluk var; yine de işe döndü. " : ""}"Seninle iyi iş yaptık. Haftada bir, düzenli. Ayda ₺2.000. Ne dersin?"`),
    choices: [
      { id: "tamam", label: "Tamam, haftada bir.", can: (w) => ((tale(w.player, "cemo").f.enemy ?? 0) ? "aranız bozuk" : null),
        run: (w, ok, t) => { t.f.crew = 1; w.player.money = r2(w.player.money + 500); w.player.law.racon = Math.min(100, w.player.law.racon + 8); record(w, "ticaret", 0.3, 10); tale(w.player, "sedat").f.cemo = 1; return "Artık Cemo'nun adamlarındansın. Para düzenli geliyor; gece sokakta sana selam verenler değişti."; },
        next: () => "cemo3", after: 6 * DAY },
      { id: "kapat", label: "Bu iş burada biter, Cemo.", check: { attr: "karizma", diff: 6 },
        run: (w, ok) => { if (ok) return "Uzun bir sessizlik. \"Peki\" dedi Cemo. \"Ama yolum yolundan geçmesin.\""; bump(w.player, "saglik", -18); w.player.energy = Math.max(0, w.player.energy - 30); bump(w.player, "moral", -10); return "Konuşma kısa sürdü; yumruklar daha uzun. Kaldırımdan kalktığında Cemo gitmişti, cüzdanın da."; },
        next: () => null, end: (w, ok) => (ok ? "uzak" : "dovdu") },
      { id: "dov", label: "Hesaplaşalım o zaman. (kavga)",
        run: (w) => { record(w, "darp", 0.5, 12); startFight(w, { id: "cemo", name: "Cemo ve iki adamı", skill: 6, armed: 1, hp: 96 }, "cemo", false); w.fight!.charged = true; w.fight!.log.push("Sokağın başında üç kişiler. Cemo ceketini çıkardı."); return "Ceketini çıkardın."; },
        // the fight itself writes the ending (see sim/crime/fight.ts)
        next: () => "cemo2", after: 0 },
    ],
  },
  {
    id: "cemo3", who: "cemo", hook: "📖 Cemo nefes nefese: \"Beni görmedin.\"", when: night,
    say: (w, t) => h(`Değirmenaltı'ndaki depoya polis bastı. Cemo arka sokaktan senin yanına çıktı, nefes nefese. "Biri üstlenmezse ben yandım${t.f.baran ? "; Baran'ın dershanesi de yanar" : ""}. Senin dosyan temiz sayılır. Düşün."`, `Değirmenaltı'ndaki depoya polis bastı. Cemo arka sokaktan senin yanına çıktı, nefes nefese. "Biri üstlenmezse ben siktirdim gittim${t.f.baran ? "; Baran'ın dershanesi de gider" : ""}. Senin dosyan temiz sayılır. Düşün."`),
    choices: [
      { id: "ustlen", label: "Ben üstlenirim.",
        run: (w, ok, t) => { t.f.took = 1; record(w, "ticaret", 0.9, 30); w.player.law.racon = Math.min(100, w.player.law.racon + 15); rel(w, "cemo", 30); return "Karakolda ifadeni verdin; Cemo'nun adını hiç anmadın. Komiser Kenan dosyayı kapatırken sana uzun uzun baktı. Cemo o hafta kapına bir zarf bıraktı; açmadın."; },
        next: () => null, end: () => "vefa" },
      { id: "kac", label: "Herkes kendi başının çaresine baksın.", check: { attr: "maske", diff: 4 },
        run: (w, ok) => { if (!ok) record(w, "ticaret", 0.4, 14); rel(w, "cemo", -10); return ok ? "Ters yöne yürüdün, ışıklı caddelerden eve döndün. Cemo o gece başka bir yol buldu; sana bir daha iş vermedi." : "Köşede bir ekip arabası yavaşladı; seni tanıdılar. Adın bir dosyaya daha yazıldı."; },
        next: () => null, end: () => "uzak" },
      { id: "sat", label: "Komiser Kenan'ı ararım.", check: { attr: "maske", diff: 5 },
        run: (w, ok, t) => { if (ok) { t.f.snitch = 1; bump(w.player, "itibar", 2); return "Kısa bir telefon. Yarım saat sonra Cemo'yu ekip arabasına bindirirlerken sen pencereden bakıyordun. Kimse kimin aradığını bilmiyor. Şimdilik."; } startFight(w, { id: "cemo", name: "Cemo", skill: 5, hp: 76 }, "cemo", false); w.fight!.log.push("Cemo telefonu elinden kaptı, yere çarptı."); return "Cemo telefonu elinden kaptı."; },
        // a call that is caught turns into a fight, and the fight writes the ending
        next: (w, ok) => (ok ? null : "cemo3"), after: 0, end: () => "iceride" },
    ],
  },
  // HASAN ABİ — eleven years clean, Thursday evenings under the muhtarlık
  {
    id: "hasan1", who: "hasan", hook: "📖 Hasan abi, perşembe toplantısı neymiş?",
    when: (w) => dep(w.player) >= 15 || (w.player.story.kaan?.f.hasan ?? 0) > 0 || w.player.law.charges.length > 0,
    say: () => "Hasan abi çay bardağını iki eliyle tuttu. \"On bir yıl önce ben de senin oturduğun yerdeydim. Perşembe akşamları sekizde muhtarlığın alt katında toplanıyoruz. Kimse kimseyi yargılamıyor. Sadece konuşuyoruz.\"",
    choices: [
      { id: "gelirim", label: "Bir perşembe gelirim.",
        run: (w, ok, t) => { t.f.invited = 1; rel(w, "hasan", 6); return "\"Kapı açık\" dedi Hasan abi. \"Gelmesen de açık.\""; },
        next: () => "hasan2", after: 0 },
      { id: "yok", label: "Benim öyle bir derdim yok abi.", check: { attr: "maske", diff: 4 },
        run: (w, ok, t) => { t.f.invited = 1; return ok ? "Hasan abi gülümsedi. \"Tamam evlat. Ama numaram sende kalsın.\"" : "Hasan abi gözlerini kaçırmadı. \"Tamam\" dedi, \"herkes önce böyle der.\""; },
        next: () => "hasan2", after: 0 },
    ],
  },
  {
    id: "hasan2", who: "hasan", hook: "📖 Hasan abi, sponsorum olur musun?", when: (w) => (w.player.story.hasan?.f.meets ?? 0) >= 1,
    say: () => "\"Sponsor dediğin sana akıl vermez. Gece üçte telefonu açar, o kadar. Hazır mısın? Bu bir söz.\"",
    choices: [
      { id: "evet", label: "Hazırım abi.", check: { attr: "irade", diff: 3 },
        run: (w, ok, t) => { t.f.sponsor = 1; t.f.since = minuteOf(w); rel(w, "hasan", 12); return ok ? "Hasan abi elini uzattı. \"Sadece bugün. Yarın da sadece bugün.\" Telefonuna adını \"Hasan abi (gece de)\" diye kaydettin." : "Elin titredi, ama uzattın. \"Titremesin diye değil, titrese de\" dedi Hasan abi."; },
        next: () => "hasan3", after: 30 * DAY },
      { id: "sonra", label: "Biraz daha düşüneyim.",
        run: () => "\"Düşün\" dedi Hasan abi. \"Ama çok uzun düşünme; düşünce de bir bahanedir.\"",
        next: () => "hasan2", after: 3 * DAY },
    ],
  },
  {
    id: "hasan3", who: "hasan", hook: "📖 Otuzuncu gün, Hasan abi.",
    say: (w) => (dep(w.player) < 15 ? "Hasan abi cebinden küçük bir anahtarlık çıkardı: üzerinde \"30\" yazıyor. \"Bunu kendine değil, otuz gün önceki haline göster.\"" : "Hasan abi anahtarlığı cebinden çıkardı, sonra geri koydu. \"Henüz değil evlat. Ama sayaç sıfırdan başlar, yeter ki başlasın.\""),
    choices: [
      { id: "al", label: "Teşekkür ederim abi.",
        run: (w, ok, t) => { if (dep(w.player) < 15) { t.f.chip = 1; train(w, "irade", 25); bump(w.player, "moral", 12); bump(w.player, "maneviyat", 6); return "Anahtarlığı anahtarlarının arasına taktın. Her kapı açışında görüyorsun."; } return "\"Perşembe görüşürüz\" dedi. Görüşeceksiniz."; },
        next: (w) => (dep(w.player) < 15 ? "hasan4" : "hasan3"), after: 7 * DAY },
    ],
  },
  {
    id: "hasan4", who: "hasan", hook: "📖 Hasan abi bankta yalnız oturuyor.", when: evening,
    say: () => "Hasan abi selvilerin altındaki bankta, telefonu elinde. \"Bugün oğlumun yıl dönümü. On bir yıldır bu akşam kimseyi aramadım; dişimi sıktım, geçti. Bu akşam seni arayacaktım. Sen geldin.\"",
    choices: [
      { id: "otur", label: "Yanına oturayım abi; sabaha kadar.",
        run: (w) => { const p = w.player; p.energy = Math.max(0, p.energy - 30); rel(w, "hasan", 20); train(w, "irade", 10); bump(p, "maneviyat", 6); return "Gece boyunca oğlunu anlattı: futbol oynarmış, solakmış, kötü şarkı söylermiş. Sabah ezanında Hasan abi kalktı. \"Gece üçte telefonu açan biri lazımmış. Bu sefer sen açtın.\""; },
        next: () => null, end: () => "dost" },
      { id: "cay", label: "Gel abi, kıraathaneye gidelim; çay benden.",
        run: (w) => { rel(w, "hasan", 12); bump(w.player, "moral", 4); return "Kıraathanenin köşesinde iki çay, bir tavla. Hasan abi iki el kazandı, üçüncüyü sana bıraktı. Kalkarken \"Bu akşamı da geçirdik\" dedi."; },
        next: () => null, end: () => "dost" },
      { id: "yok", label: "Abi benim de yarın işim var…",
        run: (w) => { rel(w, "hasan", -15); return "\"Tabii evlat, tabii\" dedi Hasan abi. Telefonunu cebine koydu; sen uzaklaşırken bankta tek başına kaldı."; },
        next: () => null, end: () => "otuz" },
    ],
  },
  // DENİZ — the new neighbour upstairs in Martı, who notices things
  {
    id: "deniz1", who: "deniz", hook: "📖 Merdivenlerde karşılaşıyoruz galiba.",
    say: () => "Deniz elindeki çizim defterini kapattı. \"Üst kattayım, yeni taşındım. Sen de mi Martı'dasın? Akşam rıhtımda çay içelim, kimseyi tanımıyorum daha.\"",
    choices: [
      { id: "cay", label: "Olur, akşam rıhtımda.", check: { attr: "karizma", diff: 4 },
        run: (w, ok) => { rel(w, "deniz", ok ? 14 : 6); bump(w.player, "moral", 4); return ok ? "Akşam rıhtımda iki saat konuştunuz. Deniz defterine bir martı çizdi, sayfayı yırtıp sana verdi." : "Akşam çay içtiniz; biraz suskun geçti ama Deniz giderken \"Yine yaparız\" dedi."; },
        next: () => "deniz15", after: 2 * DAY },
      { id: "sonra", label: "Bu akşam işim var, başka zaman.",
        run: (w) => { rel(w, "deniz", 2); return "\"Tamam, merdivenler bir yere gitmiyor\" dedi gülerek."; },
        next: () => "deniz15", after: 4 * DAY },
    ],
  },
  {
    id: "deniz15", who: "deniz", hook: "📖 Deniz: \"Bana mahalleyi gezdirir misin?\"",
    say: () => "Deniz defterini açtı; sayfalar yarım kalmış sokaklarla dolu. \"Yeni kitap bir mahalleyi anlatıyor. Vapurdan inip çizmeye çalışıyorum ama dışarıdan bakan biri gibi çiziyorum. Bana buranın içini göster.\"",
    choices: [
      { id: "gezdir", label: "Gel, sana Daramcık'ın arka yüzünü göstereyim.", check: { attr: "sokak", diff: 3 },
        run: (w, ok, t) => { rel(w, "deniz", ok ? 12 : 6); bump(w.player, "moral", 3); t.f.walk = 1; return ok ? "Çay ocağının arka penceresini, Müzeyyen Teyze'nin kedilere mama bıraktığı basamağı, bekçinin gece ıslık çaldığı köşeyi gösterdin. Deniz hiç konuşmadan altı sayfa doldurdu." : "İki kez aynı sokağa çıktınız; \"Burası da güzelmiş\" dedi Deniz gülerek. Yine de üç sayfa çizdi."; },
        next: () => "deniz2", after: 3 * DAY },
      { id: "anlat", label: "Çizdiklerine bakayım; eksik olanı söylerim.", check: { attr: "zihin", diff: 4 },
        run: (w, ok, t) => { rel(w, "deniz", ok ? 10 : 3); t.f.walk = 1; return ok ? "\"İnsan yok\" dedin. \"Dükkânlar var, tabelalar var; kapının önünde oturan yok.\" Deniz bir süre sustu, sonra ilk sayfaya bir tabure, tabureye bir ihtiyar çizdi." : "Bir şeyler söyledin; perspektif, ışık. Deniz kibarca dinledi. \"Bunları okulda da söylemişlerdi\" dedi."; },
        next: () => "deniz2", after: 3 * DAY },
      { id: "yok", label: "Şu sıra kafam dolu, kusura bakma.",
        run: (w) => { rel(w, "deniz", -2); return "\"Olsun\" dedi Deniz. Defteri kapatırken sayfanın köşesi kıvrıldı; düzeltmedi."; },
        next: () => "deniz2", after: 5 * DAY },
    ],
  },
  {
    id: "deniz2", who: "deniz", hook: "📖 Deniz: \"Seninle konuşmamız lazım.\"",
    say: (w) => (dep(w.player) >= 25 || w.player.law.charges.length || (w.player.story.cemo?.f.crew ?? 0) ? "Deniz kapının önünde bekliyor; yüzü ciddi. \"Gece seslerini duyuyorum. Gözlerin… Bir şey var. Bana doğruyu söyle.\"" : "Deniz merdivende oturmuş, yanında iki bardak çay. \"Seninle konuşmak iyi geliyor. Bunu söylemek istedim, o kadar.\""),
    choices: [
      { id: "dogru", label: "Doğruyu söylerim.",
        run: (w, ok, t) => { const trouble = dep(w.player) >= 25 || w.player.law.charges.length > 0 || (w.player.story.cemo?.f.crew ?? 0) > 0; rel(w, "deniz", trouble ? 6 : 12); t.f.truth = 1; t.f.trouble = trouble ? 1 : 0; return trouble ? "Anlattın. Deniz uzun süre bir şey demedi. Sonra elini tuttu: \"Bilmek, bilmemekten iyi. Gitmiyorum. Ama bekleyeceğimi de bil.\"" : "\"Bana da iyi geliyor\" dedin. Çaylar soğuyana kadar merdivende oturdunuz."; },
        next: () => "deniz3", after: 5 * DAY },
      { id: "yalan", label: "Bir şey yok, yorgunum sadece.", check: { attr: "maske", diff: 5 },
        run: (w, ok, t) => { if (ok && (t.f.lies ?? 0) < 2) { t.f.lies = (t.f.lies ?? 0) + 1; return "Deniz sana inandı. Ya da inanmak istedi. İkisinin farkı zamanla anlaşılır."; } rel(w, "deniz", -40); return "Deniz gözlerinin içine baktı. \"Yalan söylüyorsun. Bunu bir kez yaptın.\" Ertesi hafta eşyalarını topladı; anahtarı posta kutuna bıraktı."; },
        next: (w, ok, t) => (ok && (t.f.lies ?? 0) <= 2 && rel0(w, "deniz") > 0 ? "deniz2" : null), after: 10 * DAY, end: () => "gitti" },
    ],
  },
  {
    id: "deniz3", who: "deniz", hook: "📖 Kapında bir paket var: Deniz'den.",
    say: (w, t) => `İnce bir kitap: "Daramcık Defteri". Son sayfada merdivende oturan iki kişi; birinin elinde çay. Deniz kapıda bekliyor. "Yarın akşam iskeledeki kitapçıda imza günü var. Gelir misin?"${t.f.trouble ? " Bir an durdu. \"Bir şartla: o akşam ayık gel.\"" : ""}`,
    choices: [
      { id: "gel", label: "Gelirim; en öne otururum.", show: (t) => !t.f.trouble,
        run: (w) => { rel(w, "deniz", 10); bump(w.player, "moral", 10); bump(w.player, "sosyallik", 2); return "İskeledeki kitapçı tıklım tıklım. Deniz bir sayfayı yüksek sesle okudu: Müzeyyen Teyze'nin kedileri, Rıza Usta'nın semaveri, merdivende iki çay. Gözü sana kaydı; salondakiler dönüp baktı."; },
        next: () => null, end: () => "kitap" },
      { id: "soz", label: "Söz; ayık gelirim.", check: { attr: "irade", diff: 4 }, show: (t) => !!t.f.trouble,
        run: (w, ok) => { if (ok) { rel(w, "deniz", 14); bump(w.player, "moral", 10); train(w, "irade", 6); return "Gün boyu dişini sıktın. Akşam en öndeydin, gözlerin açık. Deniz imza sırasının sonunda kitabını imzaladı: \"Sözünü tutana.\""; } rel(w, "deniz", -12); return "Akşam kitapçının camının önüne kadar geldin, içeri giremedin. Deniz seni gördü; sırayı bırakıp gelmedi."; },
        next: () => null, end: (w, ok) => (ok ? "kitap" : "yakın") },
      { id: "oku", label: "Kalabalık bana göre değil; ama kitabı baştan sona okudum.",
        run: (w) => { rel(w, "deniz", 5); return "\"Okuduysan yeter\" dedi Deniz. \"Aslında senin için yazdım; imza günü bahane.\""; },
        next: () => null, end: () => "yakın" },
    ],
  },
  // SEDAT REİS — the old man of the kıraathane, who remembers when a word was a bond
  {
    id: "sedat1", who: "sedat", hook: "📖 Sedat Reis seni masasına çağırıyor.", when: (w) => w.player.law.racon >= 8 || w.player.rpg.attr.sokak >= 4,
    say: () => "Sedat Reis okey taşlarını dizdi, sana bakmadan konuştu. \"Adını duydum delikanlı. Söyle bakalım: bir adam sözünü tutmazsa ne olur?\"",
    choices: [
      { id: "racon", label: "Sözü tutmayanın sözü dinlenmez, Reis.", check: { attr: "sokak", diff: 4 },
        run: (w, ok) => { if (ok) { w.player.law.racon = Math.min(100, w.player.law.racon + 5); rel(w, "sedat", 12); return "Sedat Reis ilk kez yüzüne baktı. \"Otur\" dedi. Çayını kendi eliyle koydu."; } rel(w, "sedat", 2); return "\"Ezber\" dedi Sedat Reis. \"Ama ezber de bir başlangıç.\""; },
        next: () => "sedat15", after: 2 * DAY },
      { id: "sus", label: "(Sus, taşlarına bak.)", check: { attr: "irade", diff: 5 },
        run: (w, ok) => { if (ok) { w.player.law.racon = Math.min(100, w.player.law.racon + 7); rel(w, "sedat", 15); return "Bir el boyunca sustun. Sedat Reis gülümsedi: \"Susmasını bilen, konuşmasını da bilir.\""; } return "Dayanamadın, bir şey söyledin. Sedat Reis elini salladı."; },
        next: () => "sedat15", after: 2 * DAY },
    ],
  },
  {
    id: "sedat15", who: "sedat", hook: "📖 Sedat Reis: \"Dördüncümüz eksik, otur.\"",
    say: () => "Okey masası, elin ₺50. Karşında Kasap Ziya'nın kayınbiraderi Tayfun. Istakanın altından bir taş çektiğini gördün. Sedat Reis görmedi; ya da görmemiş gibi yapıyor.",
    choices: [
      { id: "soyle", label: "Tayfun, o taşı geri koy.", check: { attr: "karizma", diff: 4 },
        run: (w, ok, t) => { t.f.honest = 1; if (ok) { w.player.law.racon = Math.min(100, w.player.law.racon + 4); rel(w, "sedat", 10); pay(w.player, -50); return "Masa sustu. Tayfun taşı geri koydu, kızardı. Eli sen kazandın; Sedat Reis tespihini bir kez çekti: \"Gözün açık.\""; } rel(w, "sedat", 5); return "Tayfun ayağa kalktı, sandalye devrildi; masa dağıldı. Sedat Reis taşları toplarken \"Doğru söyleyeni dokuz köyden kovarlar\" dedi. \"Onuncu köy burası.\""; },
        next: () => "sedat2", after: 2 * DAY },
      { id: "sus", label: "(Bir şey deme, oyna.)",
        run: (w) => { pay(w.player, 50); rel(w, "sedat", -2); return "El bitti; ₺50 Tayfun'un cebine girdi. Sedat Reis kalkarken sana uzun uzun baktı."; },
        next: () => "sedat2", after: 2 * DAY },
      { id: "cek", label: "(Sen de bir taş çek.)", check: { attr: "sokak", diff: 5 },
        run: (w, ok, t) => { if (ok) { t.f.cheat = 1; pay(w.player, -100); rel(w, "sedat", -4); return "Elin çabuktu; Tayfun'un çektiği taşı bir el sonra sen çektin. ₺100 kazandın. Sedat Reis bir şey demedi; tespihi durdu, o kadar."; } w.player.law.racon = Math.max(0, w.player.law.racon - 6); rel(w, "sedat", -25); return "Sedat Reis bileğini tuttu, taşı avucundan aldı. \"Benim masamda mı?\" Kıraathane sustu. Kalkıp gitmen istendi."; },
        next: (w, ok) => (ok ? "sedat2" : null), after: 2 * DAY, end: () => "kovdu" },
    ],
  },
  {
    id: "sedat2", who: "sedat", hook: "📖 Sedat Reis bir iyilik istiyor.",
    say: (w) => ((w.player.story.cemo?.f.crew ?? 0) ? h("Sedat Reis taşları topladı. \"Torbacıyla iş tuttuğunu duydum. Benim masama bir daha oturma.\"", "Sedat Reis taşları topladı. \"Torbacıyla iş tuttuğunu duydum. Benim masama bir daha oturma, siktir git.\"") : `${w.player.story.sedat?.f.cheat ? "\"Masamda taş çekenden hoşlanmam; sana bir şans daha veriyorum.\" " : ""}"Kasap Ziya'nın, rahmetli bir dostumun dul karısına borcu var. Bir yıldır ödemiyor. Git, konuş. Ama Daramcık'ın adını kirletme."`),
    choices: [
      { id: "konus", label: "Konuşurum Reis, el kalkmadan.", check: { attr: "karizma", diff: 5 }, can: (w) => ((w.player.story.cemo?.f.crew ?? 0) ? "Reis seninle konuşmuyor" : null),
        run: (w, ok, t) => { t.f.clean = ok ? 1 : 0; if (ok) { w.player.law.racon = Math.min(100, w.player.law.racon + 8); bump(w.player, "itibar", 6); return "Ziya'yla dükkânında bir saat oturdun. Ertesi gün borç ödendi; Ziya da kapıya kadar geçirdi seni."; } return "Ziya seni dinledi, kapıyı gösterdi."; },
        next: () => "sedat3", after: 2 * DAY },
      { id: "zor", label: "Ben hallederim Reis.", check: { attr: "beden", diff: 5 }, can: (w) => ((w.player.story.cemo?.f.crew ?? 0) ? "Reis seninle konuşmuyor" : null),
        run: (w, ok, t) => { record(w, "harac", 0.45, 12); if (ok) { w.player.law.racon = Math.min(100, w.player.law.racon + 10); t.f.hard = 1; return "Borç aynı gün ödendi. Ziya'nın gözündeki korkuyu bir süre unutamadın."; } bump(w.player, "saglik", -15); return "Ziya'nın çırakları seni dükkândan attı; kaldırımda doğruldun."; },
        next: () => "sedat3", after: 2 * DAY },
      { id: "git", label: "(Kalk, git.)",
        run: () => "Kalktın. Arkandan kimse bir şey demedi; kıraathanede taşların sesi devam etti.",
        next: () => null, end: () => "kovdu" },
    ],
  },
  {
    id: "sedat3", who: "sedat", hook: "📖 Sedat Reis'in masası boş, seni bekliyor.",
    say: (w, t) => ((t.f.clean ?? 0) ? "\"Ziya'yı bir saatte yola getirmişsin, el kaldırmadan. Ben bunu kırk yılda öğrendim.\" Sedat Reis tespihini masaya bıraktı. \"Bu mahallede sözün geçsin istiyorum, ama benim gibi değil. Benden iyi.\"" : (t.f.hard ?? 0) ? "\"İşi bitirmişsin. Ama nasıl bitirdiğini de duydum.\" Sedat Reis tespihini çekti. \"Korkutarak alınan söz, korku bitince biter.\"" : "\"Olmadı. Olmayınca da olmaz, evlat; yeter ki yüzün kara olmasın.\""),
    choices: [
      { id: "tesbih", label: "Sağ ol Reis.",
        run: (w, ok, t) => { if (t.f.clean ?? 0) { bump(w.player, "itibar", 10); bump(w.player, "nufuz", 6); w.player.law.racon = Math.min(100, w.player.law.racon + 10); return "Ertesi gün kıraathanede herkes sana yer açtı. Sedat Reis'in tespihi artık senin cebinde."; } if (t.f.hard ?? 0) { w.player.law.racon = Math.min(100, w.player.law.racon + 6); return "Sedat Reis bir daha seni masasına çağırmadı ama selamını da kesmedi."; } return "Bir çay daha içtiniz. Bu da bir şeydi."; },
        next: () => null, end: (w, ok, t) => ((t.f.clean ?? 0) ? "varis" : (t.f.hard ?? 0) ? "sert" : "ders") },
    ],
  },
];
const FIRST: Record<string, string> = { nuri: "nuri1", kaan: "kaan1", cemo: "cemo1", hasan: "hasan1", deniz: "deniz1", sedat: "sedat1", ...MORE_FIRST };
export const STORY_PEOPLE = Object.keys(FIRST);
const sceneOf = (id: string): Scene | undefined => SCENES.find((s) => s.id === id) ?? MORE_SCENES.find((s) => s.id === id) ?? semtSahnesi(id);
/** What a story is called, and how it ended, wherever it was told. */
export const storyName = (id: string): string => STORY_NAMES[id] ?? HIKAYELER[id]?.ad ?? id;
const ending = (id: string, end: string): string | undefined => (ENDINGS[id] ?? HIKAYELER[id]?.sonlar)?.[end];
/** Everybody who has a story and lives where one is or has been: those of the quarter one is in come first. */
export const tellers = (w: World): string[] => {
  const far = Object.keys(HIKAYELER).filter((id) => w.npcs.some((n) => n.id === id)),
    here = far.filter((id) => w.npcs.find((n) => n.id === id)!.area === w.place);
  return [...here, ...STORY_PEOPLE, ...far.filter((id) => !here.includes(id))];
};
export const STORY_NAMES: Record<string, string> = { nuri: "Nuri Amca ve kırk birinci yıl", kaan: "Kaan", cemo: "Cemo'nun işleri", hasan: "Perşembe akşamları", deniz: "Üst kattaki Deniz", sedat: "Sedat Reis'in masası", ...MORE_NAMES };
/** How each story can end, in a line for the journal and the epilogue. */
export const ENDINGS: Record<string, Record<string, string>> = {
  nuri: { cirak: "Haftada üç sabah Çarşı Bakkalı'nın kepengini sen kaldırıyorsun. Nuri amca dokuzda gelir, ilk çayı sen koyarsın.", terazi: "Çarşı Bakkalı'nın yerinde turuncu bir tabela. Nuri amcanın pirinç terazisi senin pencerenin önünde.", kurtuldu: "Çarşı Bakkalı ayakta. Vitrinde el yazısıyla: \"Kırk birinci yılımız.\" Nuri amca her sabah sana bir simit ayırıyor.", kapandi: "Çarşı Bakkalı'nın yerinde zincir marketin turuncu tabelası. Nuri amcayı camide görüyorsun; seni tanıyor, el sallıyor." },
  kaan: { nalbur: "Kaan Hasan abinin nalburunda. Önlüğü boyalı, elleri titremiyor; perşembeleri yan yana oturuyorsunuz.", temiz: "Kaan temiz. Perşembe akşamları yan yana oturuyorsunuz.", hastane: "Kaan o gece hastaneden çıktı. Bir süre yavaşladı; sonra yine eski Kaan.", oldu: "Kaan'ın mezarı Değirmenaltı'nda, selvilerin altında. Bir kez gittin; karanfil bıraktın.", kopuk: "Kaan artık aramıyor. Arada bir motorunun sesini duyuyorsun." },
  cemo: { uzak: "Cemo'yla yollarınız ayrıldı. Gece sokakta karşılaşınca ikiniz de başka yöne bakıyorsunuz.", iceride: "Cemo'nun dosyası kabardı; polis peşinde. Gece artık sokağa az çıkıyor, çıkınca da sana bakmıyor.", adami: "Cemo'nun adamlarındansın. Para düzenli; gece de düzenli korkuyorsun.", dovdu: "Cemo'nun adamları seni bir gece sokakta buldu. Yara izi kaşının üstünde kaldı.", yendi: "Cemo bir daha bu sokağa girmedi. Herkes nedenini biliyor.", vefa: "Cemo'nun yükünü sen taşıdın. Dosyan kabarık; ama gece sokağında adın kimsenin ağzından düşmüyor." },
  hasan: { otuz: "Hasan abinin verdiği \"30\" anahtarlığı anahtarlarının arasında.", dost: "\"30\" anahtarlığı anahtarlarının arasında. Hasan abinin telefonunda adın: \"(gece de)\"." },
  deniz: { kitap: "\"Daramcık Defteri\" iskeledeki kitapçının vitrininde. Son sayfadaki merdivende iki kişi; biri sensin.", yakın: "Deniz merdivenlerde. Bazı akşamlar rıhtımda birlikte çizim yapıyorsunuz.", gitti: "Deniz gitti. Anahtarı posta kutusuna bıraktı; üst kattaki saksılar kurudu." },
  sedat: { varis: "Sedat Reis'in tespihi senin cebinde; kıraathanede sana yer açılıyor.", sert: "Sedat Reis selamını kesmedi; ama masasına da çağırmıyor.", ders: "Sedat Reis'le arada bir çay içiyorsunuz. O da bir şey.", kovdu: "Sedat Reis'in masasından bir kez kalktın; bir daha çağrılmadın." },
  ...MORE_ENDINGS,
};

// ---- the journal: where a story stands and where to look next ------------------------------------

/** Where each of the six is usually found. */
const WHERE: Record<string, string> = {
  nuri: "Gündüzleri bakkalın oralarda olur.",
  kaan: "Akşam olunca motoruyla mahallede dolaşır.",
  cemo: "Gece çıkar; Tepe tarafında oturuyor.",
  hasan: "Gündüz Değirmen Nalburiye'de, akşam Selvi tarafında.",
  deniz: "Senin apartmanda oturuyor; sabah akşam kapıda rastlarsın.",
  sedat: "Günü Değirmen Kıraathanesi'nin oralarda geçer.",
  ...MORE_WHERE,
};
/** What a scene is waiting for, when it is not simply time. */
const WAITS: Record<string, string> = {
  kaan1: "Kaan'a akşam rastlarsın.",
  kaan3: "Gece olunca Kaan'ı bul.",
  cemo1: "Cemo gece ortaya çıkar.",
  cemo2: "Cemo gece yine gelecek.",
  cemo15: "Cemo gece ortaya çıkar.",
  cemo3: "Cemo gece yine gelecek.",
  kaan4: "Kaan'a akşam rastlarsın.",
  hasan4: "Hasan abiyi bir akşam selvilerin altında bul.",
  hasan1: "Hasan abi derdi olana kapısını açar: başın derde girince ya da birini ona yollayınca.",
  hasan2: "Önce bir perşembe toplantısına git: 20:00, muhtarlığın alt katı.",
  sedat1: "Sedat Reis adı duyulmuş birini masasına çağırır. Racon ya da Sokak gerek.",
  ...MORE_WAITS,
};
/** One line for the journal: how far a story has come and what would move it on. */
export function storyLine(w: World, id: string): { head: string; text: string } {
  const p = w.player,
    t = peek(p, id),
    n = w.npcs.find((q) => q.id === id),
    began = !!p.story[id] && (t.at !== first(id) || !!t.end);
  if (t.end === "gitti") return { head: "Yarım kaldı.", text: "Anlatacağı vardı. Kapıyı bir sabah başkası açtı." };
  if (t.end) return { head: "Bitti.", text: ending(id, t.end) ?? "" };
  if (!n) return { head: "Bitti.", text: "" };
  if (dueScene(w, n)) return { head: "Seni bekliyor.", text: `${n.title} ile konuş. ${WHERE[id] ?? HIKAYELER[id]?.nerede}` };
  const s = sceneOf(t.at);
  if (minuteOf(w) < t.wait) {
    const days = Math.max(1, Math.ceil((t.wait - minuteOf(w)) / 1440));
    return { head: "Sürüyor.", text: days <= 1 ? "Yarın yeniden uğra." : `${days} gün kadar sonra yeniden uğra.` };
  }
  return { head: began ? "Sürüyor." : "Başlamadı.", text: (s && (WAITS[s.id] ?? semtBekler(s.id))) || (WHERE[id] ?? HIKAYELER[id]?.nerede ?? "") };
}

// ---- talking: a scene offered in a conversation, opened, decided -----------------------------------

/** The scene this person has waiting for the player, if any. */
export function dueScene(w: World, n: Npc): Scene | null {
  if (!first(n.id)) return null;
  const t = peek(w.player, n.id);
  if (!t.at || minuteOf(w) < t.wait) return null;
  const s = sceneOf(t.at);
  return s && (!s.when || s.when(w)) ? s : null;
}
/** The options a story adds to a conversation: its scene, and one roll a day to win somebody over. */
export function storyOptions(w: World, n: Npc): ConvoOpt[] {
  const out: ConvoOpt[] = [],
    s = dueScene(w, n),
    p = w.player,
    day = dayOf(minuteOf(w));
  if (s) out.push({ id: `story:${s.id}`, label: s.hook });
  if ((p.met[n.id]?.n ?? 0) > 1 && (p.dice[n.id] ?? -1) !== day) out.push({ id: "dice:gonul", label: `Gönlünü kazanmaya çalış  ${checkLabel(p, { attr: "karizma", diff: diceDiff(n) })}` });
  return out;
}
/** Older and wary people are harder to win over; friends are easier. */
const diceDiff = (n: Npc): number => Math.max(2, Math.min(8, 5 + (n.age >= 60 ? 1 : 0) - Math.floor((n.rel.player ?? 0) / 25)));

/** Handle a story option in a conversation. Returns false if the option was not a story's. */
export function storyChoose(w: World, optId: string): boolean {
  const c = w.convo;
  if (!c) return false;
  const n = w.npcs.find((q) => q.id === c.npc)!,
    p = w.player;
  if (optId === "dice:gonul") {
    const check = { attr: "karizma" as Attr, diff: diceDiff(n) },
      ok = roll(w, check);
    p.dice[n.id] = dayOf(minuteOf(w));
    rel(w, n.id, ok ? 8 : -3);
    c.text = `${ok ? "🎲 Tuttu." : "🎲 Tutmadı."} ${sozAt(w, minuteOf(w), n, [ok ? "{t} gülümsedi; aranızda bir şey ısındı." : "{t} kibar ama mesafeli bir cevap verdi."], ok ? "ISINDI" : "SOGUDU").replaceAll("{t}", n.title)}`;
    c.opts = c.opts.filter((o) => o.id !== "dice:gonul");
    c.turns++;
    return true;
  }
  if (optId.startsWith("story:")) {
    const s = dueScene(w, n);
    if (!s || s.id !== optId.slice(6)) return true;
    const t = tale(p, n.id);
    c.text = priced(s.say(w, t));
    c.opts = s.choices.filter((ch) => !ch.show || ch.show(t)).map((ch) => {
      const why = ch.can?.(w);
      return { id: `pick:${s.id}:${ch.id}`, label: `${priced(ch.label)}${ch.check ? `  ${checkLabel(p, ch.check)}` : ""}${why ? `  (${why})` : ""}` };
    });
    c.turns++;
    return true;
  }
  if (optId.startsWith("pick:")) {
    const [, sid, cid] = optId.split(":"),
      s = dueScene(w, n),
      ch = s?.choices.find((x) => x.id === cid);
    if (!s || s.id !== sid || !ch || (ch.show && !ch.show(tale(p, n.id)))) return true;
    if (ch.can?.(w)) {
      c.text = ch.can(w)!;
      return true;
    }
    const t = tale(p, n.id),
      ok = ch.check ? roll(w, ch.check) : true;
    const said = priced(ch.run(w, ok, t)),
      next = ch.next ? ch.next(w, ok, t) : null;
    const dice = ch.check ? `🎲 ${ATTR_LABELS[ch.check.attr][0]}: ${ok ? "tuttu" : "tutmadı"}. ` : "";
    if (next) {
      t.at = next;
      t.wait = minuteOf(w) + (ch.after ?? DAY);
    } else {
      t.at = "";
      t.end = ch.end ? ch.end(w, ok, t) : "bitti";
      w.feed.push({ m: minuteOf(w), text: `${storyName(n.id)}: ${ending(n.id, t.end) ?? "hikâye bitti."}` });
      train(w, "karizma", 4);
    }
    c.text = dice + said;
    c.opts = [{ id: "bye", label: "Görüşürüz." }];
    c.turns++;
    return true;
  }
  return false;
}

// ---- the meeting: Thursday evenings, the muhtarlık's lower floor ----------------------------------

export const MEETING = { dow: 3, from: hm(20), to: hm(21, 30) };
export const meetingOpen = (m: number): boolean => dowOf(m) === MEETING.dow && todOf(m) >= MEETING.from && todOf(m) < MEETING.to;
/** Sit in on the meeting: cravings ease, the will grows, and Hasan abi notices. */
export function attendMeeting(w: World): string {
  const p = w.player,
    m = minuteOf(w),
    t = tale(p, "hasan");
  if (!meetingOpen(m)) return "Toplantı perşembe akşamları 20:00'de, muhtarlığın alt katında.";
  if (t.f.lastMeet === dayOf(m)) return "Bu akşamki toplantıdasın zaten.";
  t.f.lastMeet = dayOf(m);
  t.f.meets = (t.f.meets ?? 0) + 1;
  for (const k in p.body.dep) p.body.dep[k] = Math.max(0, p.body.dep[k] - 6);
  bump(p, "moral", 4);
  bump(p, "sosyallik", 1);
  train(w, "irade", 8);
  rel(w, "hasan", 4);
  if (p.story.kaan?.f.hasan) rel(w, "kaan", 3);
  afterRing(w);
  return t.f.meets === 1 ? "Halka olmuş on iki sandalye, bir termos çay. Sıra sana geldiğinde sadece adını söyledin. Yetti." : `${t.f.meets}. toplantın. "Merhaba, ben ${calledBy(p.name)}." Herkes bir ağızdan: "Merhaba ${calledBy(p.name)}."`;
}

/** Story endings told at the end of a life, one line a person the player knew. */
export function epilogue(p: Player): [string, string][] {
  const out: [string, string][] = [];
  for (const id of [...STORY_PEOPLE, ...Object.keys(HIKAYELER)]) {
    const t = p.story[id],
      line = t?.end && ending(id, t.end);
    if (line) out.push([storyName(id), line]);
  }
  return out;
}

/** Once a minute: someone whose story ended in death leaves the neighbourhood, when nobody is talking to them. */
export function storyMinute(w: World): void {
  if (w.player.story.kaan?.end === "oldu" && w.convo?.npc !== "kaan" && w.npcs.some((q) => q.id === "kaan")) w.npcs = w.npcs.filter((q) => q.id !== "kaan");
}
// (the longer half of the stories is only read from here, so that both travel in one parcel)
export { talesMinute } from "./tales.ts";
