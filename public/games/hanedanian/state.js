// Shared readings of the campaign state: who owns what, who stands with whom,
// what a province yields and how the votes fall. Nothing here changes the state
// except the small writers at the end (random stream, news, chronicle, bonds).
import { generateWorld, hopsFrom, IL_COUNT } from "./world.js";
import { SKILLS, LAND, PLACES, TRAITS, TRADITIONS, DIFFICULTY, MARKET_GOLD, YARD_MEN, FORT_GARRISON, OTAG_VOTES, PLACE_VOTES, VOTE_ORDER, VOTE_LOVE, ADULT } from "./rules.js";

export const PLAYER = "h0";
export const TOTAL_VOTES = IL_COUNT - 9 + 8 * PLACE_VOTES + OTAG_VOTES;
export const NEEDED_VOTES = Math.floor(TOTAL_VOTES / 2) + 1;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---- random: one saved stream, so a reload replays the same year ---- */
export function rand(s) {
  s.rng = (s.rng + 0x6d2b79f5) >>> 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const chance = (s, p) => rand(s) < p;
export const int = (s, a, b) => a + Math.floor(rand(s) * (b - a + 1));
export const pick = (s, list) => list[Math.floor(rand(s) * list.length)];
export function shuffled(s, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand(s) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ---- land ---- */
export const land = (s) => generateWorld(s.seed).ils;
export const ilsOf = (s, h) => s.ils.filter((il) => il.owner === h);
export const placeOf = (s, il) => PLACES[land(s)[il.id].special] || {};
export const holds = (s, h, special) => s.ils.some((il) => il.owner === h && land(s)[il.id].special === special);
export const isCapital = (s, il) => !!il.owner && s.houses[il.owner].capital === il.id;
export const livingHouses = (s) => Object.values(s.houses).filter((h) => h.alive);
export const rivals = (s) => livingHouses(s).filter((h) => h.id !== PLAYER);
export const neighboursOf = (s, h) => {
  const out = new Set();
  for (const il of ilsOf(s, h)) for (const n of land(s)[il.id].neighbors) if (s.ils[n].owner && s.ils[n].owner !== h) out.add(s.ils[n].owner);
  return [...out];
};
/** Own province an army would leave from to reach a target, or null. */
export function gateTo(s, h, target) {
  const doors = land(s)[target].neighbors.filter((n) => s.ils[n].owner === h);
  if (!doors.length) return null;
  const capital = s.houses[h].capital;
  return doors.includes(capital) ? capital : doors.sort((a, b) => s.ils[b].order - s.ils[a].order || a - b)[0];
}

/* ---- the yearly record: one letter per province, the houses in the order they were founded, a dot for free land ---- */
const MARKS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function landRow(s) {
  const ids = Object.keys(s.houses);
  return s.ils.map((il) => (il.owner && MARKS[ids.indexOf(il.owner)]) || ".").join("");
}
/** The owners of one such row, province by province. */
export function ownersIn(s, row) {
  const ids = Object.keys(s.houses);
  return [...row].map((mark) => ids[MARKS.indexOf(mark)] || null);
}

/* ---- people ---- */
export const person = (s, id) => (id ? s.people[id] || null : null);
export const ageOf = (s, p) => (p.died || s.year) - p.born;
export const isAdult = (s, p) => ageOf(s, p) >= ADULT;
export const householdOf = (s, h = PLAYER) => Object.values(s.people).filter((p) => p.house === h && !p.died && p.at === "home");
export const adultsOf = (s, h = PLAYER) => householdOf(s, h).filter((p) => isAdult(s, p));
export const kin = (s) => Object.values(s.people).filter((p) => p.house === PLAYER && !p.died);
export const traditions = (s, key) => (s.traditions || []).reduce((sum, t) => sum + (TRADITIONS[t]?.[key] || 0), 0);

export function skill(s, p, key) {
  if (!p) return 0;
  const age = ageOf(s, p);
  let value = age < ADULT ? Math.floor((p.pot[key] * age) / ADULT) : p.pot[key];
  value += p.learn?.[key] || 0;
  for (const t of p.traits) value += TRAITS[t]?.[key] || 0;
  if (age > 66) value -= key === "war" ? Math.floor((age - 60) / 6) : Math.floor((age - 66) / 9);
  return clamp(value, 0, 12);
}
export const bestSkill = (s, p) => SKILLS.reduce((a, b) => (skill(s, p, b) > skill(s, p, a) ? b : a));
export const traitSum = (p, key) => (p ? p.traits.reduce((sum, t) => sum + (TRAITS[t]?.[key] || 0), 0) : 0);
export const traitProduct = (p, key) => (p ? p.traits.reduce((all, t) => all * (TRAITS[t]?.[key] || 1), 1) : 1);
/** Whoever really rules: the head, or the regent while the head is a child. */
export function headOf(s, h = PLAYER) {
  const house = s.houses[h],
    ruler = person(s, house.ruler);
  if (ruler && isAdult(s, ruler)) return ruler;
  return person(s, house.regent) || ruler;
}
export const spouseOf = (s, p) => {
  const other = person(s, p?.spouse);
  return other && !other.died ? other : null;
};
export function champion(s, h, key = "war", { free = false } = {}) {
  const list = adultsOf(s, h).filter((p) => !free || p.busy !== s.year);
  return list.length ? list.reduce((a, b) => (skill(s, b, key) > skill(s, a, key) ? b : a)) : null;
}

/* ---- order, income, soldiers ---- */
const yieldOf = (il) => 0.4 + (0.6 * il.order) / 100;
/** From this loyalty on a grown relative helps to govern. */
export const KIN_LOYAL = 45;
/** How many provinces a house can keep in hand: a wise head, a wise spouse, loyal grown kin. */
export function gripRows(s, h = PLAYER) {
  const head = headOf(s, h),
    base = 4,
    mind = skill(s, head, "mind");
  if (h !== PLAYER) return { base, mind, spouse: 0, kin: Math.min(6, 2 + Math.floor(s.year / 14)), custom: 0 };
  const mate = spouseOf(s, person(s, s.houses[h].ruler));
  return {
    base,
    mind,
    spouse: mate && mate.at === "home" && mate.id !== head?.id ? Math.floor(skill(s, mate, "mind") / 2) : 0,
    kin: adultsOf(s, h).filter((p) => p.id !== head?.id && p.id !== mate?.id && p.loyal >= KIN_LOYAL).length,
    custom: traditions(s, "grip"),
  };
}
export const grip = (s, h = PLAYER) => Object.values(gripRows(s, h)).reduce((a, b) => a + b, 0);
/** The provinces of a house in the order it looks after them: the seat, the named places, then whatever is nearest. */
export function careOrder(s, h) {
  const seat = s.houses[h].capital,
    steps = hopsFrom(generateWorld(s.seed), seat),
    worth = (il) => placeOf(s, il).votes || 0;
  return ilsOf(s, h).sort((a, b) => (b.id === seat) - (a.id === seat) || worth(b) - worth(a) || steps[a.id] - steps[b.id] || a.id - b.id);
}
/** Provinces beyond the reach of the house. They keep their own counsel: little order, no vote, revolt in the end. */
export const looseIls = (s, h) => careOrder(s, h).slice(Math.max(1, grip(s, h)));
/** Where the order of every province of a house is heading. */
export function orderGoals(s, h) {
  const steps = hopsFrom(generateWorld(s.seed), s.houses[h].capital),
    base = 78 + traitSum(headOf(s, h), "order") + (h === PLAYER ? traditions(s, "order") + DIFFICULTY[s.difficulty].order : 0),
    reach = Math.max(1, grip(s, h));
  return new Map(
    careOrder(s, h).map((il, rank) => {
      const calm = base - Math.min(7, steps[il.id]) * 3;
      return [il.id, clamp(rank < reach ? calm : Math.min(calm, 40) - (rank - reach) * 2.5, 8, 95)];
    }),
  );
}
export const orderGoal = (s, h, il) => orderGoals(s, h).get(il.id);
export function ilGold(s, il) {
  return (LAND[land(s)[il.id].terrain].gold + il.market * MARKET_GOLD + (placeOf(s, il).gold || 0)) * yieldOf(il) + (isCapital(s, il) ? 4 : 0);
}
export function ilMen(s, il) {
  return (LAND[land(s)[il.id].terrain].men + il.yard * YARD_MEN + (placeOf(s, il).men || 0)) * yieldOf(il) + (isCapital(s, il) ? 78 : 0);
}
export const menCap = (s, h) => Math.round(ilsOf(s, h).reduce((n, il) => n + ilMen(s, il), 0) * (1 + (h === PLAYER ? traditions(s, "men") : 0)));
export const menGrowth = (s, h) => {
  const house = s.houses[h],
    cap = menCap(s, h);
  return house.men > cap ? -Math.ceil((house.men - cap) * 0.15) : Math.min(cap - house.men, Math.round(cap * 0.07 + 6));
};
export const vassalsOf = (s, h) => livingHouses(s).filter((o) => o.liege === h);
/** Yearly gold, line by line, so the screen can show where it comes from. */
export function ledger(s, h = PLAYER) {
  const house = s.houses[h],
    head = headOf(s, h),
    gross = ilsOf(s, h).reduce((n, il) => n + ilGold(s, il), 0),
    trade = gross * (h === PLAYER ? traditions(s, "gold") : 0),
    tribute = vassalsOf(s, h).reduce((n, v) => n + ilsOf(s, v.id).reduce((k, il) => k + ilGold(s, il), 0) * 0.18, 0) - (house.liege ? gross * 0.18 : 0),
    army = -house.men / 42,
    crowd = h === PLAYER ? -Math.max(0, adultsOf(s, h).length - 4) * 1.5 : 0,
    habit = traitSum(head, "gold") * 2;
  const rows = { land: gross * (h === PLAYER ? 1 : DIFFICULTY[s.difficulty].foeGold), trade, tribute, army, crowd, habit };
  return { ...rows, total: Math.round(Object.values(rows).reduce((a, b) => a + b, 0)) };
}
export const prestigeGain = (s) => {
  const head = headOf(s);
  return 1 + traitSum(head, "prestige") + traditions(s, "prestige") + ilsOf(s, PLAYER).reduce((n, il) => n + (placeOf(s, il).prestige || 0), 0);
};

/* ---- defence ---- */
export function garrison(s, il) {
  if (!il.owner) return Math.round(il.guard);
  return Math.round(26 + il.fort * FORT_GARRISON + il.order * 0.22 + (isCapital(s, il) ? 44 : 0));
}
export function defenceFactor(s, il) {
  const place = placeOf(s, il),
    level = il.fort + (place.fort || 0);
  return LAND[land(s)[il.id].terrain].def * (1 + level * 0.13 + (place.def || 0) + (il.owner === PLAYER ? traditions(s, "def") : 0));
}

/* ---- bonds between houses ---- */
const pair = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
export const bond = (s, a, b) => s.bonds[pair(a, b)] || { score: 0, status: null, until: 0 };
export function setBond(s, a, b, change) {
  const key = pair(a, b);
  s.bonds[key] = { score: 0, status: null, until: 0, ...s.bonds[key], ...change };
  s.bonds[key].score = clamp(Math.round(s.bonds[key].score), -100, 100);
}
export const addScore = (s, a, b, d) => setBond(s, a, b, { score: bond(s, a, b).score + d });
export const bound = (s, a, b) => s.houses[a]?.liege === b || s.houses[b]?.liege === a;
/** null when a may attack b, otherwise the reason it may not. */
export function shield(s, a, b) {
  if (!b) return null;
  if (a === b) return "own";
  if (bound(s, a, b)) return "vassal";
  const link = bond(s, a, b);
  if (link.status === "ally") return "ally";
  if (link.status === "truce" && link.until >= s.year) return "truce";
  return null;
}
/** Men a house would send to help another defend itself. */
export function helpFor(s, h, against) {
  let men = 0;
  for (const other of livingHouses(s)) {
    if (other.id === h || other.id === against) continue;
    if (bound(s, other.id, h)) men += other.men * 0.16;
    else if (bond(s, h, other.id).status === "ally" && bond(s, h, other.id).score >= 30 && !shield(s, other.id, against)) men += other.men * 0.12;
  }
  return Math.round(men);
}
/** Men who march along: vassals always, allies when they fight the same foe or fear the same giant. */
export function levyFrom(s, h, against = null) {
  let men = vassalsOf(s, h).reduce((n, v) => n + v.men * 0.14, 0);
  if (!against) return Math.round(men);
  const giant = standing(s, against) >= NEEDED_VOTES * 0.42;
  const friends = alliesOf(s, h).filter((o) => o.id !== against && o.id !== PLAYER && !shield(s, o.id, against) && (bond(s, o.id, against).status === "war" || (giant && bond(s, o.id, against).score < 0)));
  for (const o of friends.sort((a, b) => b.men - a.men).slice(0, 3)) men += o.men * (giant ? 0.3 : 0.15);
  return Math.round(men);
}

/* ---- votes ---- */
export const votesOf = (s, il) => (il.owner && il.order >= VOTE_ORDER ? placeOf(s, il).votes || 1 : 0);
export const ownVotes = (s, h) => ilsOf(s, h).reduce((n, il) => n + votesOf(s, il), 0);
/** How heavy a house stands in others' eyes: its votes, and the player's prestige. */
const standing = (s, h) => ownVotes(s, h) + (h === PLAYER ? s.houses[h].prestige / 22 : 0);
export const allyLimit = (s) => 2 + Math.floor(skill(s, headOf(s), "tongue") / 3) + (traditions(s, "talk") ? 1 : 0);
export const alliesOf = (s, h = PLAYER) => livingHouses(s).filter((o) => o.id !== h && bond(s, h, o.id).status === "ally");
/** Soldiers who have not marched yet this year. */
export const freshMen = (s, h = PLAYER) => Math.max(0, s.houses[h].men - (s.houses[h].tired === s.year ? s.houses[h].spent || 0 : 0));
/** Whom a house would name at the Kurultay, before following chains. */
export function choiceOf(s, h) {
  const house = s.houses[h];
  if (house.liege && s.houses[house.liege]?.alive) return { to: house.liege, why: "liege" };
  if (house.pledge && house.pledge.until >= s.year && s.houses[house.pledge.to]?.alive) return { to: house.pledge.to, why: "pledge" };
  if (h === PLAYER) return { to: h, why: "self" };
  const mine = ownVotes(s, h);
  let best = null;
  for (const other of livingHouses(s)) {
    if (other.id === h) continue;
    const link = bond(s, h, other.id);
    if (link.status === "ally" && link.score >= VOTE_LOVE && standing(s, other.id) > mine && (!best || standing(s, other.id) > standing(s, best))) best = other.id;
  }
  return best ? { to: best, why: "ally" } : { to: h, why: "self" };
}
export function tally(s) {
  const totals = {},
    choices = {};
  for (const house of livingHouses(s)) {
    totals[house.id] = 0;
    choices[house.id] = choiceOf(s, house.id);
  }
  for (const house of livingHouses(s)) {
    let to = house.id;
    for (let i = 0; i < 4; i++) {
      const next = choices[to]?.to;
      if (!next || next === to || next === house.id) break;
      to = next;
    }
    choices[house.id].end = to;
    totals[to] += ownVotes(s, house.id);
  }
  return { totals, choices };
}
export function standings(s) {
  const { totals } = tally(s);
  return Object.entries(totals).sort((a, b) => b[1] - a[1] || (a[0] === PLAYER ? -1 : b[0] === PLAYER ? 1 : a[0].localeCompare(b[0])));
}

/** The shadow founder and the watchtower see every house's plans and chests. */
export const sight = (s) => s.founder === "golge" || holds(s, PLAYER, "kule");

/* ---- writers ---- */
export function news(s, key, params = {}, { tone = "plain", il = null, house = null, who = null, big = false } = {}) {
  s.news.push({ key, params, tone, il, house, who, big });
  if (s.news.length > 60) s.news.shift();
}
export function chronicle(s, key, params = {}) {
  s.saga.push({ year: s.year, key, params });
  if (s.saga.length > 260) s.saga.splice(1, 1);
}
export function gainPrestige(s, h, amount) {
  s.houses[h].prestige = clamp(Math.round(s.houses[h].prestige + amount), 0, 999);
}
export function gainGold(s, h, amount) {
  s.houses[h].gold = clamp(Math.round(s.houses[h].gold + amount), -999, 9999);
}
export function gainMen(s, h, amount) {
  s.houses[h].men = clamp(Math.round(s.houses[h].men + amount), 0, 20000);
}
export function shiftLoyalty(s, p, amount) {
  if (p) p.loyal = clamp(Math.round(p.loyal + amount), 0, 100);
}
