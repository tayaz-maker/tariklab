import { ringBitti } from "../play/ring.ts";
import type { Fight, Npc, World } from "../../core/types.ts";
import { dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { rnd, rint } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { kapusonlu, yanimda } from "../people/kopek.ts";
import { geceTehlike } from "../street/meclis.ts";
import { panik } from "../people/sokak.ts";
import { bump } from "../stats.ts";
import { brawn, train } from "../rpg.ts";
import { hold } from "../body/vice.ts";
import { an } from "../body/fate.ts";
import { burglarOver } from "../family/house.ts";
import { crewFightOver } from "./crew.ts";
import { kollanir, yerKavga } from "./yerkose.ts";
import { rnd2, rint2 } from "../../core/rng.ts";
import { rumour } from "../people/gossip.ts";
import { soil } from "../body/wear.ts";
import { T, tileAt, venueAt } from "../../world/district.ts";
import { allHere } from "../../core/late.ts";
import { calinir } from "../body/saat.ts";
import { kavgaLaf, tarzYaz, vazgecti, zirh } from "./ad.ts";

// A fight, round by round. The player picks a move; the other side answers. The body is the
// stake: health is what a blow takes, energy is what a blow costs. A fight can be won, lost,
// talked down or run from, and against a blade it can be the end of the life. Every roll comes
// from the world's own random stream, so a save replays the same fight.

export const MOVES = ["vur", "agir", "savun", "kirli", "silah", "konus", "kac", "ver"] as const;
export type Move = (typeof MOVES)[number];
export const MOVE_LABELS: Record<Move, [string, string]> = {
  vur: ["Yumruk at", "Sağlam, dengeli. Beden'e bakar."],
  agir: ["Bütün gücünle vur", "Tutarsa yıkar, kaçarsa açık kalırsın. Çok yorar."],
  savun: ["Gardını al", "Gelen darbeyi yarıya indirir, nefesini toplarsın."],
  kirli: ["Kirli oyna", "Sokak'a bakar. Tutarsa karşındaki bir tur sersemler; gören olursa dosyan ağırlaşır."],
  silah: ["Silaha davran", "Üstündekini çekersin. Kavga biter; ama artık başka bir suçtan söz ediliyor."],
  konus: ["Yatıştırmayı dene", "Karizma'ya bakar. Tutarsa kimse daha fazla kan dökmez."],
  kac: ["Kaç", "Beden'e ve nefesine bakar. Tutmazsa arkandan bir darbe yersin."],
  ver: ["Parayı ver", "Cebindekinin bir kısmı gider, sen sağ kalırsın."],
};

/** The same four hands between ropes, where nobody is given any money: a towel is thrown there. */
export const moveWords = (f: Fight, mv: Move): [string, string] => (f.why === "ring" && mv === "ver" ? ["Havluyu at", "Bu gecelik tamam dersin; kimse sana bir şey demez."] : MOVE_LABELS[mv]);

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const weapon = (w: World): number => (w.player.inv.tabanca || w.player.inv.ruhsatli ? 3 : w.player.inv.bicak ? 2 : w.player.inv.levye ? 1 : 0);

/** How hard somebody is to fight, from what is known of them: the young and the heavy-set hit harder. */
export function mettle(n: Npc): number {
  const age = n.age < 30 ? 5 : n.age < 45 ? 4 : n.age < 60 ? 3 : 1;
  return clamp(age + (n.look.build >= 2 ? 1 : 0) + (n.job?.route === "patrol" || n.job?.route === "devriye" ? 2 : 0), 1, 8);
}

/** Open a fight. `seen` is whether anyone who matters saw it start. */
export function startFight(w: World, foe: { id?: string; name: string; skill: number; armed?: number; hp?: number }, why: Fight["why"], seen: boolean): void {
  const p = w.player;
  p.mx = p.my = 0;
  w.convo = null;
  const hp = foe.hp ?? 34 + foe.skill * 9;
  w.fight = { foe: foe.id ?? "", name: foe.name, hp, max: hp, skill: foe.skill, armed: foe.armed ?? 0, round: 0, log: [`${foe.name} karşında.${(foe.armed ?? 0) >= 3 ? " Elinde tabanca var. Buna yumruk atılmaz." : (foe.armed ?? 0) >= 2 ? " Elinde bıçak var." : foe.armed ? " Elinde sopa var." : ""}`], why, seen, guard: false, dazed: false, done: "", took: 0 };
  const y = p.nizam?.yan;
  if (y && y.id !== foe.id) w.fight.with = [y.id];
  if ((foe.armed ?? 0) >= 2 && allHere()) panik(w, p.x, p.y, 8, foe.id);
}

/** The moves open to the player this round. */
export function fightMoves(w: World): Move[] {
  const f = w.fight;
  if (!f || f.done) return [];
  if (f.why === "ring") return ["vur", "agir", "savun", "ver"]; // gloves, a bell, and a towel to be thrown
  const out: Move[] = ["vur", "agir", "savun", "kirli"];
  if (weapon(w)) out.push("silah");
  out.push("konus", "kac");
  if (f.why === "soygun" && f.round === 0) out.unshift("ver");
  return out;
}
/** The chance a move lands, for the label beside it; null for moves that are not a roll. */
export function moveChance(w: World, move: Move): number | null {
  const f = w.fight,
    p = w.player;
  if (!f) return null;
  const tired = p.energy < 12 ? 0.15 : 0,
    drunk = p.body.alkol >= 50 ? 0.12 : 0,
    edge = (p.rpg.attr.beden - f.skill) * 0.06 + brawn(p) - tired - drunk + (f.dazed ? 0.2 : 0);
  if (move === "vur") return clamp(0.6 + edge, 0.15, 0.92);
  if (move === "agir") return clamp(0.42 + edge, 0.1, 0.85);
  if (move === "kirli") return clamp(0.45 + (p.rpg.attr.sokak - f.skill) * 0.08, 0.1, 0.9);
  if (move === "konus") return clamp(0.3 + (p.rpg.attr.karizma - 4) * 0.08 - (f.why === "soygun" ? 0.15 : 0) + (f.hp < f.max * 0.5 ? 0.2 : 0) + (allHere() ? kavgaLaf(p) : 0), 0.05, 0.85);
  if (move === "kac") return clamp(0.5 + (p.rpg.attr.beden - f.skill) * 0.07 - tired, 0.1, 0.9);
  return null;
}

/** Play one round. Returns false if the move is not open. */
export function fightAct(w: World, move: Move): boolean {
  const f = w.fight,
    p = w.player;
  if (!f || f.done || !fightMoves(w).includes(move)) return false;
  const say = (s: string) => {
    f.log.push(s);
    if (f.log.length > 6) f.log.shift();
  };
  const chance = moveChance(w, move),
    ok = chance === null ? true : rnd(w) < chance;
  f.guard = false;
  f.round++;
  let foeActs = true;
  if (move === "ver" && f.why === "ring") {
    say("Köşeye baktın, havluyu kendin attın.");
    return end(w, "havlu");
  }
  if (move === "ver") {
    const give = r2(Math.min(p.money, Math.max(20, Math.round(p.money * 0.4))));
    p.money = r2(p.money - give);
    f.took = give;
    say(`Cebindekini uzattın: ${tl(give)}. Karanlığa karıştı.`);
    return end(w, "verdi");
  }
  if (move === "vur" || move === "agir") {
    p.energy = Math.max(0, p.energy - (move === "agir" ? 9 : 4));
    if (ok) {
      const dmg = Math.round((6 + p.rpg.attr.beden * 1.5 + rint(w, 0, 4)) * (move === "agir" ? 1.7 : 1));
      f.hp -= dmg;
      say(move === "agir" ? `Bütün ağırlığınla vurdun; ${f.name} sendeledi.` : `Yumruğun yerini buldu.`);
      train(w, "beden", 2);
    } else say(move === "agir" ? "Boşa savurdun; dengen bozuldu." : "Iskaladın.");
    if (move === "agir" && !ok) f.guard = false;
  } else if (move === "savun") {
    f.guard = true;
    p.energy = Math.min(100, p.energy + 7);
    say("Gardını aldın, nefesini topladın.");
  } else if (move === "kirli") {
    p.energy = Math.max(0, p.energy - 5);
    if (ok) {
      f.hp -= 8 + p.rpg.attr.sokak;
      f.dazed = true;
      foeActs = false;
      say(`Beklemediği yerden vurdun; ${f.name} iki büklüm oldu.`);
      train(w, "sokak", 3);
    } else say("Numaranı yemedi.");
    f.dirty = true;
  } else if (move === "silah") {
    f.weapon = weapon(w);
    if (f.weapon >= 2 && allHere()) panik(w, p.x, p.y, f.weapon >= 3 ? 10 : 7, f.foe);
    say(f.weapon >= 3 ? "Belindekini çektin. Sokak bir anda sustu." : f.weapon === 2 ? "Bıçak avucunda açıldı." : "Levyeyi iki elinle kavradın.");
    if (f.armed >= f.weapon && rnd(w) < 0.5) say(`${f.name} geri adım atmadı.`);
    else return end(w, "korkuttu");
  } else if (move === "konus") {
    if (ok) {
      say(`"Değmez" dedin. ${f.name} yumruğunu indirdi.`);
      train(w, "karizma", 4);
      return end(w, "yatisti");
    }
    say("Dinlemedi.");
  } else if (move === "kac") {
    p.energy = Math.max(0, p.energy - 8);
    if (ok) {
      say("Arkana bakmadan koştun.");
      return end(w, "kacti");
    }
    say("Kolundan yakaladı.");
  }
  // whoever stands with the player gets a blow in now and then
  for (const id of (f.with ?? []).slice(0, 2)) if (f.hp > 0 && rnd2(w) < 0.3) {
    f.hp -= rint2(w, 5, 9);
    say(`${w.npcs.find((q) => q.id === id)?.title ?? "Yanındaki"} yandan girdi.`);
  }
  if (f.hp <= 0) return end(w, "yendi");
  // the other side
  if (foeActs && !f.dazed) {
    const hit = rnd(w) < clamp(0.5 + (f.skill - p.rpg.attr.beden) * 0.05 + (move === "agir" && !ok ? 0.2 : 0), 0.15, 0.9);
    if (hit) {
      const dmg = Math.round((5 + f.skill * 1.5 + f.armed * 4 + rint(w, 0, 3)) * (f.guard ? 0.5 : 1) * (allHere() ? zirh(p, f.armed) : 1));
      bump(p, "saglik", -dmg);
      say(f.armed >= 3 ? `Patladı. ${f.guard ? "Duvardan sıva döküldü, kolun yandı" : "Bacağın çöktü"}.` : f.armed >= 2 ? `Bıçak ${f.guard ? "koluna sürtündü" : "yan tarafını buldu"}.` : f.guard ? "Darbeyi kolunla karşıladın." : "Sert bir yumruk yedin.");
    } else say(`${f.name} ıskaladı.`);
  } else if (f.dazed && foeActs) say(`${f.name} toparlanmaya çalışıyor.`);
  if (foeActs) f.dazed = false;
  if (f.armed >= 2 && p.stats.saglik <= 34 && !f.dendi) {
    f.dendi = true;
    say(f.armed >= 3 ? "Adamın eli titriyor; tetik titremez. Buradan çık." : "Bu beden bir bıçak darbesi daha kaldırmaz. Kaç, konuş, ver; ne varsa.");
  }
  // between ropes somebody looks at one's eyes and says stop
  if (f.why === "ring" && (p.stats.saglik <= 22 || (f.bas ?? 100) - p.stats.saglik >= 34)) return end(w, "yenildi");
  // down at twelve; against a blade, a blow that lands on somebody already badly hurt can be the last
  if (p.stats.saglik <= 12) return end(w, "yenildi");
  return true;
}

/** Close the fight and settle what it leaves behind. */
function end(w: World, how: string): true {
  const f = w.fight!,
    p = w.player,
    m = minuteOf(w),
    l = p.law,
    n = f.foe ? w.npcs.find((q) => q.id === f.foe) : undefined;
  f.done = how;
  if (f.why === "ring") {
    f.log.push(...ringBitti(w, f, how));
    return true;
  }
  const feed = (text: string) => w.feed.push({ m, text });
  if (how === "yendi") {
    l.racon = clamp(l.racon + (f.why === "soygun" ? 5 : f.why === "cemo" ? 10 : f.why === "kose" || f.why === "baskin" || f.why === "yer" ? 6 : 2), 0, 100);
    bump(p, "guc", 0.8);
    p.done.kavga = (p.done.kavga ?? 0) + 1;
    train(w, "beden", 8);
    if (n) n.rel.player = clamp((n.rel.player ?? 0) - 55, -100, 100);
    if (f.why === "darp") bump(p, "itibar", -5);
    if (f.why === "soygun") bump(p, "itibar", 2);
    f.log.push(f.why === "soygun" ? "Soyguncu yerde kaldı; bıçağı kaldırıma düştü." : `${f.name} yerde kaldı.`);
    if (f.why !== "hirsiz") feed(f.why === "soygun" ? `${p.name} gece yolunu kesen soyguncuyu yere sermiş.` : `${p.name}, ${f.name} ile kavga etmiş; ayakta kalan o olmuş.`);
  } else if (how === "yenildi") {
    bump(p, "moral", -8);
    const dead = f.armed >= 2 && p.stats.saglik <= 4 && !f.early;
    if (dead) {
      // it is not over yet: there is still a telephone, and a window (sim/body/fate.ts)
      f.can = f.armed >= 3 ? "silah" : "bicak";
      f.log.push(f.armed >= 3 ? "Bir ses duydun, havai fişek sandın." : "Kaldırım soğuk. Elin karnında.");
      return true;
    }
    if (f.why === "soygun" || f.why === "cemo") {
      const lost = r2(Math.min(p.money, Math.max(0, Math.round(p.money * 0.7))));
      p.money = r2(p.money - lost);
      f.took = lost;
    }
    const wrist = f.took !== undefined && allHere() ? calinir(w) : "";
    f.log.push(`${f.took ? `Yere yığıldın. Cebinden ${tl(f.took)} eksilmiş.` : "Yere yığıldın."}${wrist ? ` ${wrist}` : ""}`);
    feed(`${p.name} ${f.why === "soygun" ? "gece soyulmuş" : f.why === "hirsiz" ? "evine giren hırsızdan dayak yemiş" : "kavgada fena dayak yemiş"}; ambulans gelmiş.`);
    f.hospital = true;
  } else if (how === "kacti") {
    bump(p, "moral", -2);
    if (f.why === "darp") l.racon = clamp(l.racon - 1, 0, 100);
  } else if (how === "yatisti") {
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + 10, -100, 100);
    bump(p, "itibar", 1);
  } else if (how === "korkuttu") {
    l.racon = clamp(l.racon + 3, 0, 100);
    if (n) n.rel.player = clamp((n.rel.player ?? 0) - 40, -100, 100);
    f.log.push(`${f.name} ellerini kaldırıp geri çekildi.`);
  }
  // the file: an attack the player began is an assault from the first blow; a weapon shown is its own charge
  const proof = (f.seen ? 0.8 : 0.45) + (f.dirty ? 0.08 : 0);
  if (f.why === "darp" && !f.charged) charge(w, "darp", proof, f.seen ? 14 : 8);
  // over a corner nobody calls the police; but if one is standing there, that is another matter
  if ((f.why === "kose" || f.why === "yer") && f.seen) charge(w, "darp", 0.5, 9);
  if (f.weapon) charge(w, f.weapon >= 3 && !p.inv.ruhsatli ? "silah" : "darp", f.seen ? 0.85 : 0.5, 16);
  if (allHere()) {
    if (f.weapon) tarzYaz(w, "kanli", f.weapon >= 3 ? 3.2 : 2.2);
    else if (how === "yendi" && f.why !== "soygun" && f.why !== "hirsiz") tarzYaz(w, "sert", 1);
  }
  soil(p, 12);
  if (f.why === "hirsiz") f.log.push(burglarOver(w, how === "yendi" || how === "korkuttu"));
  if (f.why === "soygun" && how === "yendi") rumour(w, "cesur", "sen", `${p.name} gece yolunu kesen soyguncuyu yere sermiş.`, 4, ["cemal", "derya", "cemil", "ismet"]);
  if (f.why === "yer") {
    const said = yerKavga(w, how);
    if (said) f.log.push(said);
  }
  if (f.why === "kose" || f.why === "baskin" || f.why === "hesap") {
    const said = crewFightOver(w, f, how);
    if (said) f.log.push(said);
  }
  // how the stories that led here turn out
  if (f.why === "cemo") {
    const t = (p.story.cemo ??= { at: "", wait: 0, end: "", f: {} });
    t.at = "";
    t.end = how === "yendi" || how === "korkuttu" ? "yendi" : how === "yatisti" || how === "kacti" ? "uzak" : "dovdu";
  }
  return true;
}
function charge(w: World, k: string, proof: number, heat: number): void {
  const l = w.player.law;
  l.charges.push({ k, m: minuteOf(w), proof: clamp(proof, 0.05, 0.97) });
  l.heat = clamp(l.heat + heat, 0, 100);
}

/** Leave the finished fight: the ward, if it ended on the pavement. */
export function fightClose(w: World): void {
  const f = w.fight;
  if (!f || !f.done) return;
  w.fight = null;
  if (f.can) return an(w, f.can);
  if (f.hospital && !w.over) {
    bump(w.player, "saglik", 14);
    hold(w, "hastane", 24 * 60);
  }
}

// ---- the street at night ---------------------------------------------------------------------------

const lateNight = (m: number): boolean => todOf(m) >= hm(23) || todOf(m) < hm(4, 30);
/** Once a minute: on a back street late at night, alone and with money on them, the player may be stopped. */
export function fightMinute(w: World, m: number): void {
  const p = w.player;
  if (w.fight || w.over || w.convo || p.sleepUntil || p.held || p.seat || !lateNight(m)) return;
  if (venueAt(p.x, p.y) || tileAt(Math.floor(p.x), Math.floor(p.y)) !== T.ALLEY) return;
  if (p.money < 150 || (p.done.muggedDay ?? -9) >= dayOf(m) - 2) return;
  // a known name is left alone; a watchman near by keeps the street honest
  if (p.law.racon >= 40 || (p.nizam?.unvan ?? 0) >= 2 || w.npcs.some((n) => (n.job?.route === "patrol" || n.job?.route === "devriye") && n.hidden === null && (n.x - p.x) ** 2 + (n.y - p.y) ** 2 < 100)) return;
  if (rnd(w) >= 0.02) return;
  // a lamp, a whistle: what the council has put up (nothing is drawn where nothing stands)
  if (w.yapi && allHere() && geceTehlike(w) < 1 && rnd2(w) >= geceTehlike(w)) return;
  p.done.muggedDay = dayOf(m);
  if (allHere() && kollanir(w)) {
    w.toast = { text: "Kapüşonlu biri önüne çıktı. Köşeden bir ıslık geldi; kapüşonlu kapüşonunu düzeltip gitti.", tick: w.tick };
    return;
  }
  if (allHere() && yanimda(w)) {
    w.toast = { text: kapusonlu(w), tick: w.tick };
    return;
  }
  if (allHere() && vazgecti(w)) {
    w.toast = { text: "Kapüşonlu biri önüne çıktı, yüzüne baktı, saatini kurdu, yoluna gitti.", tick: w.tick };
    return;
  }
  startFight(w, { name: "Kapüşonlu biri", skill: rint(w, 3, 5), armed: 2 }, "soygun", false);
  if (dayOf(m) < 7) w.fight!.early = true; // nobody's life ends before they have learned which streets are dark
  w.fight!.log.push("Dar sokakta biri önünü kesti. Elinde bir bıçak parlıyor: \"Cüzdan.\"");
}
