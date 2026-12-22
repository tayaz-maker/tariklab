// Battles. plan() gives the exact odds and losses the screen shows; fight()
// rolls against the very same numbers, so a shown 70% is a real 70%.
import { PLACES, DIFFICULTY, WAR_WEARY, RAID_SURPRISE } from "./rules.js";
import {
  PLAYER, rand, chance, clamp, land, ilsOf, person, skill, champion, holds, isCapital, garrison, defenceFactor, helpFor, levyFrom, traditions, traitProduct,
  bond, setBond, addScore, news, chronicle, gainPrestige, gainGold, gainMen, shiftLoyalty, livingHouses, ilGold, vassalsOf,
} from "./state.js";
import { kill } from "./people.js";

export const winChance = (ratio) => {
  const k = Math.pow(ratio, 5);
  return k / (1 + k);
};

/** Soldiers who can answer an attack: whoever marched this year is only half back. */
export const homeMen = (s, h) => s.houses[h].men - (s.houses[h].tired === s.year ? Math.min(s.houses[h].men, s.houses[h].spent || 0) * 0.55 : 0);

/** What waits in a province: guards, soldiers at home, sent help, and the strength ground, walls and command make of them. */
export function standAt(s, il, by = null) {
  const owner = il.owner,
    guard = garrison(s, il),
    pool = owner ? Math.round(homeMen(s, owner) * (isCapital(s, il) ? 0.75 : 0.5)) : 0,
    help = owner ? helpFor(s, owner, by) : 0,
    marshal = owner ? champion(s, owner) : null,
    strength = (guard + pool + help) * (1 + 0.05 * skill(s, marshal, "war")) * defenceFactor(s, il) * (owner && owner !== PLAYER ? DIFFICULTY[s.difficulty].foe : 1);
  return { guard, pool, help, marshal, strength };
}

/** Everything known about a march before it starts. */
export function planWar(s, { by, who, to, men, raid = false }) {
  const il = s.ils[to],
    owner = il.owner,
    leader = person(s, who),
    foe = by === PLAYER ? 1 : DIFFICULTY[s.difficulty].foe,
    levy = levyFrom(s, by, owner);
  const attack = (men + levy) * (1 + 0.05 * skill(s, leader, "war")) * (1 + (holds(s, by, "damar") ? PLACES.damar.attack : 0) + (by === PLAYER ? traditions(s, "attack") : 0)) * foe;
  const { guard, pool, help, marshal, strength } = standAt(s, il, by),
    defence = Math.max(12, strength * (raid ? RAID_SURPRISE : 1));
  const ratio = attack / defence,
    odds = clamp(winChance(ratio), 0.02, 0.98);
  const scale = raid ? 0.6 : 1,
    lossWin = clamp(0.5 / ratio, 0.08, 0.6) * scale,
    lossLose = clamp(0.34 + 0.2 / Math.max(0.4, ratio), 0.38, 0.7) * scale;
  const risk = traitProduct(leader, "risk");
  return {
    to, owner, by, who, men, raid, levy, attack: Math.round(attack), defence: Math.round(defence), guard, pool, help, marshal: marshal?.id || null, ratio, chance: odds,
    command: attack / (men + levy) - 1, ground: strength / (guard + pool + help) - 1,
    lossWin: Math.round(men * lossWin), lossLose: Math.round(men * lossLose),
    danger: clamp((0.012 * odds + 0.07 * (1 - odds)) * risk * scale, 0.002, 0.3),
  };
}

function leaderFate(s, leader, won, foeName, raid, capturable) {
  if (!leader) return null;
  const risk = traitProduct(leader, "risk") * (raid ? 0.6 : 1),
    roll = rand(s);
  const death = (won ? 0.012 : 0.07) * risk,
    capture = !won && capturable ? 0.11 : 0,
    wound = (won ? 0.05 : 0.15) * risk;
  if (roll < death) return "dead";
  if (roll < death + capture) return "captive";
  if (roll < death + capture + wound) return "wounded";
  return null;
}
function wounded(p) {
  if (!p.traits.includes("yarali")) p.traits.push("yarali");
}

/** Hand a province over; the loser's seat moves or the house ends. */
export function transfer(s, il, to, { order = 40, wreck = true } = {}) {
  const from = il.owner;
  il.owner = to;
  il.order = order;
  il.taken = s.year;
  il.guard = to ? 0 : 60 + Math.round(rand(s) * 30);
  if (wreck) il.fort = Math.max(0, il.fort - 1);
  if (!from) return null;
  const house = s.houses[from];
  if (house.capital === il.id) {
    const left = ilsOf(s, from).sort((a, b) => b.fort - a.fort || b.market - a.market || a.id - b.id);
    if (left.length) {
      house.capital = left[0].id;
      house.men = Math.round(house.men * 0.8);
      if (from !== PLAYER) news(s, "seatMoved", { house: house.name, il: land(s)[left[0].id].name }, { house: from });
    } else endHouse(s, from, to);
  }
  return from;
}

function endHouse(s, id, by) {
  const house = s.houses[id];
  if (!house.alive) return;
  house.alive = false;
  house.fell = s.year;
  house.men = 0;
  house.liege = null;
  house.intent = null;
  for (const o of livingHouses(s)) if (o.liege === id) o.liege = null;
  if (id !== PLAYER) {
    news(s, "houseFell", { house: house.name, by: by ? s.houses[by].name : "" }, { tone: by === PLAYER ? "good" : "plain", house: id, big: true });
    chronicle(s, "houseFell", { house: house.name, by: by ? s.houses[by].name : "" });
    if (by === PLAYER) gainPrestige(s, PLAYER, 15);
    // Whoever was married into, or held by, that house comes home.
    for (const p of Object.values(s.people)) if (!p.died && p.house === PLAYER && (p.at === "captive" || p.at === "away") && p.gone?.house === id) {
      p.at = "home";
      p.gone = null;
      news(s, "cameHome", { who: p.name, house: house.name }, { tone: "good", who: p.id });
    }
  }
}

export function fight(s, plan) {
  const { by, to, raid } = plan,
    il = s.ils[to],
    name = land(s)[to].name,
    owner = il.owner,
    attacker = s.houses[by],
    defender = owner ? s.houses[owner] : null,
    leader = person(s, plan.who);
  const won = rand(s) < plan.chance,
    lost = won ? plan.lossWin : plan.lossLose;
  gainMen(s, by, -lost);
  for (const own of ilsOf(s, by)) own.order = clamp(own.order - (raid ? WAR_WEARY.raid : WAR_WEARY.take), 0, 100);
  // Whoever marched rests until next year.
  attacker.spent = (attacker.tired === s.year ? attacker.spent || 0 : 0) + plan.men - lost;
  attacker.tired = s.year;
  let foeLost = 0;
  if (defender) {
    foeLost = Math.round(plan.pool * (won ? (raid ? 0.22 : 0.42) : clamp(0.3 * plan.ratio, 0.06, 0.34)));
    gainMen(s, owner, -foeLost);
    if (bond(s, by, owner).status !== "war") news(s, "warBegan", { a: attacker.name, b: defender.name }, { tone: owner === PLAYER ? "bad" : "plain", house: by === PLAYER ? owner : by });
    setBond(s, by, owner, { status: "war", until: s.year + 6 });
    addScore(s, by, owner, raid ? -14 : -24);
    // Allies of the attacked side remember who started it.
    for (const o of livingHouses(s)) if (o.id !== by && o.id !== owner && bond(s, owner, o.id).status === "ally") addScore(s, o.id, by, -8);
  } else if (!won) {
    il.guard = Math.round(il.guard * clamp(1 - 0.4 * plan.ratio, 0.55, 0.92));
    foeLost = Math.round(plan.guard - il.guard);
  } else foeLost = Math.round(plan.guard * 0.55);
  const report = { by, owner, to, raid, won, chance: plan.chance, men: plan.men, levy: plan.levy, lost, foe: plan.guard + plan.pool + plan.help, foeLost, who: plan.who, marshal: plan.marshal, gold: 0, fate: null, fell: false, year: s.year };
  if (won && raid) {
    const loot = Math.round(7 + ilGold(s, il) * 1.5 + (defender ? Math.min(14, Math.max(0, defender.gold) * 0.2) : 0));
    report.gold = loot;
    gainGold(s, by, loot);
    if (defender) gainGold(s, owner, -Math.round(loot * 0.6));
    il.order = clamp(il.order - 14, 0, 100);
    il.guard = Math.round(il.guard * 0.8);
  } else if (won) {
    report.fell = true;
    const wasCapital = defender && defender.capital === to;
    transfer(s, il, by, { order: owner ? (wasCapital ? 22 : 28) : 36 });
    if (by === PLAYER) {
      gainPrestige(s, PLAYER, owner ? (wasCapital ? 16 : 9) : 5);
      const ruler = person(s, attacker.ruler);
      if (ruler?.deeds) ruler.deeds.taken = (ruler.deeds.taken || 0) + 1;
      s.stats.taken++;
    }
    if (owner === PLAYER) {
      const ruler = person(s, defender.ruler);
      if (ruler?.deeds) ruler.deeds.lost = (ruler.deeds.lost || 0) + 1;
      gainPrestige(s, PLAYER, -8);
      s.stats.lost++;
    }
    // Growing by the sword frightens the rest.
    if (owner) for (const o of livingHouses(s)) if (o.id !== by && o.id !== owner && !vassalsOf(s, by).includes(o)) addScore(s, by, o.id, -3);
  }
  if (by === PLAYER && leader) {
    if (won) shiftLoyalty(s, leader, 4);
    report.fate = leaderFate(s, leader, won, name, raid, !!defender && leader.id !== attacker.ruler);
    if (report.fate === "dead") kill(s, leader, "battle", { il: name });
    else if (report.fate === "wounded") {
      wounded(leader);
      news(s, "wounded", { who: leader.name, il: name }, { tone: "bad", who: leader.id });
    } else if (report.fate === "captive") {
      leader.at = "captive";
      leader.gone = { house: owner, year: s.year };
      news(s, "captured", { who: leader.name, house: defender.name }, { tone: "bad", who: leader.id, house: owner, big: true });
      chronicle(s, "captured", { who: leader.name, house: defender.name });
    }
  }
  if (owner === PLAYER && plan.marshal) {
    const marshal = person(s, plan.marshal),
      fate = marshal ? leaderFate(s, marshal, !won, name, raid, false) : null;
    if (fate === "dead" && chance(s, 0.6)) kill(s, marshal, "battle", { il: name });
    else if (fate) {
      wounded(marshal);
      news(s, "wounded", { who: marshal.name, il: name }, { tone: "bad", who: marshal.id });
    }
    report.marshalFate = fate;
  }
  // A rival lord can fall too, and leave a shaken house behind.
  if (by !== PLAYER && !won && chance(s, 0.05)) kill(s, person(s, attacker.ruler), "battle", { il: name });
  if (defender && owner !== PLAYER && won && chance(s, 0.06) && defender.alive) kill(s, person(s, defender.ruler), "battle", { il: name });

  if (by === PLAYER || owner === PLAYER) {
    const mine = by === PLAYER,
      good = mine === won,
      key = `battle.${mine ? "ours" : "theirs"}.${raid ? "raid" : "take"}.${won ? "won" : "lost"}`;
    news(s, key, { il: name, house: (mine ? defender?.name : attacker.name) || "", who: leader?.name || "", men: lost, foe: foeLost, gold: report.gold }, { tone: good ? "good" : "bad", il: to, house: mine ? owner : by, big: true });
    if (!raid) chronicle(s, key, { il: name, house: (mine ? defender?.name : attacker.name) || "", who: leader?.name || "" });
    s.battles.unshift(report);
    s.battles.length = Math.min(s.battles.length, 30);
  } else if (won && !raid) news(s, owner ? "rivalTook" : "rivalSettled", { a: attacker.name, b: defender?.name || "", il: name }, { il: to, house: by });
  return report;
}
