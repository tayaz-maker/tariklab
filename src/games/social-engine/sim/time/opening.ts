import type { ConvoOpt, Npc, Opening, World } from "../../core/types.ts";
import { DAY, dayOf, minuteOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { bump, unwind } from "../stats.ts";
import { train } from "../rpg.ts";
import { checkLabel, roll, type Check } from "../people/story.ts";
import { findPath } from "../path.ts";
import { release, stir, visible, till } from "../people/npc.ts";
import { talkStart } from "../player.ts";
import { SPOTS, isOpen, roomAt } from "../../world/district.ts";
import { plAcilis, plBasla, plKim, plKonus, plSec, plVerdi } from "./acilis.ts";

// The first morning. A new life does not begin with a page to read: the landlady is at the door before the player has
// found their feet, and what she says leads to the tea house, to an offer that is not quite clean, and to the first of
// the neighbourhood's stories. Four short scenes; each one is somebody to talk to and something to decide. Lives begun
// before this was written, and worlds made for tests, simply have no opening.

const LADY = "sukran",
  TEA = "riza",
  RASCAL = "cemo",
  GROCER = "nuri",
  REIS = "sedat";
const BARGAIN: Check = { attr: "karizma", diff: 3 },
  PEEK: Check = { attr: "sokak", diff: 3 },
  CALM: Check = { attr: "maske", diff: 3 };
const who = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!;

/** Take a neighbour off whatever they were doing and stand them somewhere. */
function stage(w: World, id: string, x: number, y: number, until: number, spot?: string): void {
  const n = who(w, id);
  release(w, n);
  Object.assign(n, { hidden: null, tram: null, x, y, path: [], pi: 0, goal: null, fx: 0, fy: 1, act: till(spot ? "work" : "idle", until, spot || undefined) });
  if (spot) w.spots[spot] = id;
}
/** Back to their own day. */
function letGo(w: World, id: string): void {
  const n = who(w, id);
  if (n.act.type === "idle") n.act.until = minuteOf(w) + 1;
}

/** Set the first morning going: everyone it needs is where they are needed before the player has opened a door. */
export function openingStart(w: World): void {
  if (plBasla(w)) return;
  const m = minuteOf(w),
    tea = SPOTS["w.cay"];
  w.player.opening = { at: "kapi", since: m, f: {} };
  w.feed.pop(); // "your first morning": the morning will say so itself
  stage(w, LADY, 11.5, 9.5, m + 4 * 60);
  stage(w, TEA, tea.x, tea.y, m + 9 * 60, tea.id);
  stage(w, GROCER, 22.5, 10.5, m + 6 * 60);
}
function turn(w: World, at: Opening["at"]): void {
  const o = w.player.opening!;
  o.at = at;
  o.since = minuteOf(w);
  if (at === "zarf") stage(w, RASCAL, 17.5, 13.5, o.since + 5 * 60);
}

/** Once a minute: whoever has come looking for the player walks up to them and speaks first. */
export function openingMinute(w: World, m: number): void {
  const p = w.player,
    o = p.opening;
  if (!o) return;
  if (p.errand?.from === RASCAL) patrol(w);
  if (!o.at) return;
  if (m - o.since > DAY) {
    // the morning is long gone: let it be
    for (const id of [LADY, RASCAL, GROCER]) if (!plAcilis(w)) letGo(w, id);
    o.at = "";
    return;
  }
  if (w.convo || w.fight || p.held || p.sleepUntil) return;
  if (o.at === "kapi") {
    if (m - o.since === 1) w.toast = { text: "Tak tak tak! Kapın çalıyor.", tick: w.tick };
    if (m - o.since >= 3) come(w, who(w, plKim(w)?.id ?? LADY));
  } else if (o.at === "zarf") {
    // he leans on a lamp-post by the tea garden, and comes over once the player is near with nothing in hand
    const n = who(w, RASCAL);
    if (!p.errand && Math.hypot(n.x - p.x, n.y - p.y) < 4.5) come(w, n);
  } else if (o.at === "nuri" && p.story.nuri && p.story.nuri.at !== "nuri1") {
    letGo(w, GROCER);
    o.at = "";
  }
}
/** The same for somebody who has left Daramcık that very morning: nobody comes to a door that is no longer theirs. It is over when they live elsewhere,
 *  and a day later in any case; until then it waits for them at home. */
export function openingUzakta(w: World, m: number): void {
  const o = w.player.opening;
  if (!o?.at || plAcilis(w) || !(w.player.home.semt || m - o.since > DAY)) return;
  o.at = "";
}
/** Walk up to the player's side and, once there and the player has stopped, begin the conversation. */
function come(w: World, n: Npc): void {
  const p = w.player,
    cx = Math.floor(p.x),
    cy = Math.floor(p.y);
  let way: number[] | null = null;
  for (const s of [-1, 1]) {
    if (!isOpen(cx + s, cy) || roomAt(cx + s, cy) !== roomAt(cx, cy)) continue;
    const there = Math.floor(n.x) === cx + s && Math.floor(n.y) === cy,
      path = there ? [] : findPath(n.x, n.y, cx + s, cy);
    if ((there || path.length) && (!way || path.length < way.length)) way = path;
  }
  // nowhere to stand beside them: in front will do
  if (!way) way = Math.hypot(n.x - p.x, n.y - p.y) <= 1.6 ? [] : findPath(n.x, n.y, p.x, p.y).slice(0, -2);
  if (!way.length && Math.hypot(n.x - p.x, n.y - p.y) <= 2.4) {
    n.path = [];
    n.pi = 0;
    if (!p.moving) talkStart(w, n.id);
    return;
  }
  n.path = way;
  n.pi = 0;
  stir();
}
/** Carrying Cemo's envelope past a policeman: once, he looks twice. */
function patrol(w: World): void {
  const p = w.player,
    o = p.opening!;
  if (o.f.bakis || w.convo) return;
  const cop = w.npcs.find((n) => (n.job?.route === "devriye" || n.job?.route === "patrol") && visible(n) && Math.hypot(n.x - p.x, n.y - p.y) < 2.6);
  if (!cop) return;
  o.f.bakis = 1;
  if (roll(w, CALM)) {
    w.toast = { text: `🎲 Maske tuttu. ${cop.title} yüzüne baktı, zarfı fark etmedi.`, tick: w.tick };
    return;
  }
  p.errand = null;
  p.law.heat = Math.min(100, p.law.heat + 12);
  like(w, RASCAL, -8);
  o.f.zarf = 3;
  w.toast = { text: `🎲 Maske tutmadı. ${cop.title} zarfı açtırdı: kumar senetleri. Zarf onda kaldı, adın deftere geçti.`, tick: w.tick };
}

const opt = (id: string, label: string): ConvoOpt => ({ id: `acilis:${id}`, label });
const dice = (w: World, label: string, c: Check): string => `${label}  ${checkLabel(w.player, c)}`;

/** Called when any conversation starts: if this person has a scene of the first morning, it is that scene. */
export function openingTalk(w: World, n: Npc): void {
  const o = w.player.opening,
    c = w.convo,
    p = w.player;
  if (!o?.at || !c) return;
  if (plAcilis(w)) return plKonus(w, n);
  if (o.at === "kapi" && n.id === LADY) {
    c.text = `"Günaydın evladım. Ben Şükran, ev sahibin." Elinde kapağı buğulu bir tencere var. "Kira ayın biri akşamı, ${tl(p.home.rent)}. Cebinde ${tl(p.money)} olduğunu da biliyorum; bu mahallede sır durmaz. Elin iş tutar mı?"`;
    c.opts = [opt("tutar", "Tutar. Ne lazım?"), opt("sure", dice(w, "Kira için biraz süre versen?", BARGAIN)), opt("ters", "Sabah sabah kapı mı çalınır?")];
  } else if (o.at === "cay" && n.id === TEA) {
    if (p.errand?.to === TEA) {
      c.text = "\"Şükran Hanım'ın tenceresi mi o? Hay eline sağlık! Bırak şöyle, soluklan.\"";
      c.opts = [{ id: "give", label: "Tencereyi teslim et" }];
    } else tea(w);
  } else if (o.at === "zarf" && n.id === RASCAL) {
    if (p.errand) {
      c.text = "Cemo elindekine baktı, sigarasını söndürdü. \"Önce onu bırak, sonra konuşalım.\"";
      c.opts = [{ id: "bye", label: "Görüşürüz." }];
      return;
    }
    c.text = "\"Yenisin sen. Yürüyüşünden belli.\" Cemo geceden kalma gözlerini kıstı, ceketinden bir zarf çıkardı. \"Şunu Sedat Reis'e bırakacaksın. Açmak yok, sormak yok. ₺60.\"";
    c.opts = [opt("al", "Ver zarfı."), opt("sor", dice(w, "İçinde ne var?", PEEK)), opt("yok", "Beni bu işe karıştırma.")];
  }
}

/** Rıza Usta's first glass, and what he thinks a newcomer should know. */
function tea(w: World): void {
  const c = w.convo!,
    p = w.player;
  p.done.tea = (p.done.tea ?? 0) + 1;
  p.energy = Math.min(100, p.energy + 4);
  p.hunger = Math.max(0, p.hunger - 2);
  bump(p, "moral", 3);
  unwind(p, dayOf(minuteOf(w)));
  c.text = "\"İlk çay müesseseden.\" Rıza Usta ince belli bardağı önüne koydu. \"Burada herkes herkesi tanır. Nuri Amca bu ara dertli; bakkalın önünde durur, bir hâlini sor. Cemo diye biri yanaşırsa da, kolay para der. Kolay para pahalıdır.\"";
  c.opts = [opt("sagol", "Sağ ol usta. İş olursa haberim olsun."), opt("kim", "Cemo kim?")];
}
/** After an ordinary option in a conversation: the pot has been handed over, or the envelope has. */
export function openingAfter(w: World, optId: string): void {
  const o = w.player.opening,
    c = w.convo;
  if (!o || !c || optId !== "give") return;
  if (plAcilis(w)) return plVerdi(w);
  if (o.at === "cay" && c.npc === TEA) tea(w);
  else if (c.npc === REIS && (o.f.zarf === 1 || o.f.zarf === 2)) {
    c.text = o.f.zarf === 2 ? "Sedat Reis senetleri tek tek saydı, tespihini masaya bıraktı. \"Ne taşıdığını bilerek taşımışsın. Aferin. Bir daha taşıma.\"" : "Sedat Reis zarfı açmadan cebine koydu. \"Ne taşıdığını sormadın, değil mi? Bir dahakine sor. Kimin işini gördüğünü bilmeyen, kimin adamı olduğunu da bilmez.\"";
    o.f.zarf = 4;
  }
}

/** The scene's last words, with nothing left to choose but to go. */
const close = (w: World, text: string): boolean => {
  const c = w.convo!;
  c.text = text;
  c.opts = [{ id: "bye", label: "Görüşürüz." }];
  c.turns++;
  return true;
};
function like(w: World, id: string, v: number): void {
  const n = who(w, id);
  n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v));
}

/** Choose in one of the morning's scenes. */
export function openingChoose(w: World, optId: string): boolean {
  const p = w.player,
    o = p.opening,
    m = minuteOf(w),
    pick = optId.slice(7);
  if (!o?.at || !w.convo) return false;
  if (plAcilis(w)) return plSec(w, pick);
  const pot = (pay: number): void => {
      p.errand = { from: LADY, to: TEA, what: "tencereyi", pay, due: m + 4 * 60 };
    },
    door = (text: string): boolean => {
      turn(w, "cay");
      letGo(w, LADY);
      return close(w, text);
    },
    corner = (text: string): boolean => {
      turn(w, "nuri");
      letGo(w, RASCAL);
      return close(w, text);
    };
  // ---- the landlady at the door ----
  if (o.at === "kapi") {
    if (pick === "tutar") {
      pot(15);
      like(w, LADY, 5);
      return door("\"Aferin.\" Tencereyi eline tutuşturdu. \"Çay ocağına, Rıza Usta'ya bırakıver; bulgur soğumasın. ₺15 de harçlığın olsun.\"");
    }
    if (pick === "sure") {
      const ok = roll(w, BARGAIN);
      if (ok) p.rent.due += 7 * DAY;
      pot(10);
      return door(ok ? "🎲 Karizma: tuttu. Şükran Hanım seni süzdü, sonra gülümsedi. \"İlk ay bir hafta geç ver. Ama söz mü, söz.\" Tencereyi uzattı. \"Şunu da Rıza Usta'ya bırak, ödeşelim. ₺10.\"" : "🎲 Karizma: tutmadı. \"Ben de o kirayla geçiniyorum evladım.\" Haklıydı. Yine de tencereyi uzattı. \"Çay ocağına, Rıza Usta'ya bırak; ₺10 benden. Bir yerden başlarsın.\"");
    }
    like(w, LADY, -7);
    bump(p, "itibar", -1);
    return door("Şükran Hanım'ın kaşı kalktı. \"Selam parayla değil evladım.\" Tencereyi geri çekti. \"Çay ocağına uğra bari. Rıza Usta sana insan içine çıkmayı öğretir.\"");
  }
  // ---- Rıza Usta's advice ----
  if (o.at === "cay") {
    turn(w, "zarf");
    if (pick === "kim") {
      train(w, "sokak", 2);
      return close(w, "\"Gece yaşar, sabah borç toplar.\" Rıza Usta tezgâhı sildi. \"Selamını al, sırtını dönme. Bir de ondan borç alma.\"");
    }
    like(w, TEA, 4);
    train(w, "karizma", 2);
    return close(w, "\"Olur, olur. Esnafta emanet eksik olmaz; sor yeter.\" Boş bardağı aldı. \"Hadi bakalım, gün kısa.\"");
  }
  // ---- Cemo's envelope ----
  if (o.at !== "zarf") return false;
  const carry = (what: string, pay: number, kind: number): void => {
    p.errand = { from: RASCAL, to: REIS, what, pay, due: m + 7 * 60 };
    o.f.zarf = kind;
  };
  if (pick === "al") {
    carry("zarfı", 60, 1);
    like(w, RASCAL, 4);
    return corner("Zarf ince ama ağır. \"Polise yakın yürüme\" dedi Cemo, gözünü kırptı. \"Reis öğleye doğru çay bahçesine iner, akşam kıraathanededir.\"");
  }
  if (pick === "sor") {
    const ok = roll(w, PEEK);
    if (ok) carry("senetleri", 75, 2);
    return corner(ok ? "🎲 Sokak: tuttu. Cemo bir an durdu, sonra sırıttı. \"Kumar senetleri. Ağzı sıkı olmak şart. Gözün açıkmış; ₺75 olsun.\" Zarfı cebine koydun. \"Polise yakın yürüme.\"" : "🎲 Sokak: tutmadı. \"Soran adam taşımaz.\" Zarfı ceketine geri soktu. \"Kira günü gelsin, bir daha konuşuruz.\"");
  }
  like(w, RASCAL, -4);
  bump(p, "itibar", 2);
  train(w, "irade", 4);
  return corner("Cemo güldü, zarfı cebine attı. \"Temiz çocuk. Bakalım ayın birinde de böyle temiz kalacak mısın.\" Karşıdan biri sana başını salladı.");
}

/** What the morning is about just now, for the goal card and the marks: a line and whom to look for. */
export function openingLead(w: World): { id: string; text: string } | null {
  const o = w.player.opening;
  if (!o?.at) return null;
  if (plAcilis(w)) return plKim(w);
  if (o.at === "kapi") return { id: LADY, text: "Kapıda biri var" };
  if (o.at === "cay") return { id: TEA, text: w.player.errand?.to === TEA ? "Tencereyi Rıza Usta'ya götür" : "Çay ocağına uğra" };
  if (o.at === "zarf") return { id: RASCAL, text: "Biri seni bekliyor" };
  return { id: GROCER, text: "Nuri Amca'nın hâlini sor" };
}
