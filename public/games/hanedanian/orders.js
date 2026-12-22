// What the player may tell the family to do. check() answers "can I, what does
// it cost, how likely is it" without touching the state; perform() uses the
// same answer. A refused order never changes anything.
import { SKILLS, BUILDINGS, PLACES, CALL_YEARS } from "./rules.js";
import {
  PLAYER, NEEDED_VOTES, rand, chance, clamp, land, ilsOf, person, ageOf, isAdult, skill, bestSkill, holds, menCap, neighboursOf, bond, setBond, addScore, shield, tally, ownVotes,
  traditions, traitSum, news, chronicle, gainPrestige, gainGold, gainMen, shiftLoyalty, gateTo, livingHouses, bound, freshMen, allyLimit, alliesOf, careOrder, placeOf, spouseOf, grip,
  KIN_LOYAL,
} from "./state.js";
import { planWar, fight, transfer } from "./war.js";
import { foundCadet } from "./events.js";
import { matchesFor, canMarry, performWedding, heirOf, heirsInLine, kill } from "./people.js";

const no = (reason, params = {}) => ({ ok: false, reason, params });
const ilAt = (s, id) => (Number.isInteger(id) ? s.ils[id] : undefined);
const PLOTS = { steal: { gold: 3, odds: 0.5 }, discord: { gold: 6, odds: 0.42 }, revolt: { gold: 8, odds: 0.36 }, kill: { gold: 14, odds: 0.12 } };
const SHARES = [0.25, 0.5, 0.75, 1];
/** Bread, horseshoes and pay for a march. A raid lives off the land. */
export const warCost = (men, raid = false) => Math.max(3, Math.round((men / 8.5) * (raid ? 0.55 : 1)));
export const HEIR_COST = 15;
const vassalCost = (s, house) => 28 + ownVotes(s, house) * 6;
const CALL_COST = 60;
const GRANT_COST = 20;
export const GRANT_LANDS = 6;
const GRANT_LIMIT = 3;

/**
 * The provinces a new branch would take: joined to one another, first of all
 * those the house cannot look after once the relative and the spouse are gone.
 */
export function branchLand(s, who) {
  const order = careOrder(s, PLAYER).slice(1).reverse(),
    leaving = [who, spouseOf(s, who)].filter((p) => p && p.at === "home" && p.loyal >= KIN_LOYAL).length,
    want = clamp(Math.max(order.length + 1 - Math.max(1, grip(s, PLAYER) - leaving), Math.ceil((order.length + 1) / 6)), 2, 7),
    loose = new Set(order.slice(0, want).map((il) => il.id)),
    count = (list) => list.filter((il) => loose.has(il.id)).length;
  let best = [];
  for (const start of order.slice(0, want)) {
    const take = [start];
    while (take.length < want) {
      const near = order.filter((il) => !take.includes(il) && take.some((t) => land(s)[t.id].neighbors.includes(il.id)));
      const next = near.find((il) => loose.has(il.id)) || near.find((il) => !placeOf(s, il).votes);
      if (!next) break;
      take.push(next);
    }
    if (count(take) > count(best) || (count(take) === count(best) && take.length > best.length)) best = take;
  }
  return best.map((il) => il.id);
}

/** Free family member who can be sent, or the reason they cannot. */
export function readiness(s, p) {
  if (!p || p.house !== PLAYER || p.died) return "gone";
  if (p.at !== "home") return p.at;
  if (!isAdult(s, p)) return "child";
  if (p.busy === s.year) return "busy";
  return null;
}
export const free = (s) => Object.values(s.people).filter((p) => p.house === PLAYER && !readiness(s, p));

export function buildCost(s, il, what, who) {
  const level = il[what],
    base = BUILDINGS[what].cost[level];
  if (base === undefined) return null;
  return Math.max(4, Math.round(base * (1 - 0.03 * skill(s, who, "mind")) * (holds(s, PLAYER, "sedir") ? 1 - PLACES.sedir.build : 1)));
}

/** Odds of a talk with another house, with the reasons behind them. */
function talkOdds(s, who, house, what) {
  const other = s.houses[house],
    link = bond(s, PLAYER, house),
    tongue = skill(s, who, "tongue"),
    mine = s.houses[PLAYER],
    power = (mine.men + 40) / (other.men + 40),
    extra = traditions(s, "talk"),
    lands = ownVotes(s, PLAYER) / Math.max(1, ownVotes(s, house));
  const lord = person(s, other.ruler);
  let odds = 0;
  if (what === "peace") odds = 0.24 + tongue * 0.05 + (link.score + 40) / 260 + clamp((power - 0.8) * 0.28, -0.2, 0.3);
  if (what === "ally") odds = 0.1 + tongue * 0.045 + (link.score - 20) / 130 + clamp((power - 0.9) * 0.12, -0.08, 0.14) + (sharedFoe(s, house) ? 0.16 : 0);
  if (what === "vassal") odds = -0.54 + tongue * 0.04 + clamp((power - 1.5) * 0.15, -0.3, 0.4) + clamp((lands - 2) * 0.1, -0.2, 0.35) + link.score / 220 - (lord?.traits.includes("hirsli") ? 0.15 : 0);
  if (what === "pledge") odds = 0.12 + tongue * 0.05 + link.score / 160 + clamp((ownVotes(s, PLAYER) / NEEDED_VOTES - 0.4) * 0.5, -0.1, 0.3);
  return clamp(odds + extra, 0.03, 0.96);
}
function sharedFoe(s, house) {
  return livingHouses(s).find((o) => o.id !== PLAYER && o.id !== house && bond(s, house, o.id).status === "war" && (bond(s, PLAYER, o.id).status === "war" || bond(s, PLAYER, o.id).score < -10)) || null;
}

function plotOdds(s, who, house, what) {
  const guard = Math.max(skill(s, person(s, s.houses[house].ruler), "shadow"), 2),
    base = PLOTS[what].odds;
  return clamp(base + skill(s, who, "shadow") * 0.055 - guard * 0.03 + traditions(s, "plot"), 0.04, 0.95);
}

const pledgePrice = (s, house) => 18 + ownVotes(s, house) * 7;

export function check(s, a) {
  if (!a || typeof a !== "object") return no("unknown");
  if (s.result && a.type !== "settle") return no("over");
  const mine = s.houses[PLAYER];
  if (a.type === "choose") return s.pending.length ? { ok: true } : no("nothing");
  if (s.pending.length && a.type !== "choose") return no("pending");
  const who = person(s, a.who);
  if (["war", "build", "calm", "woo", "envoy", "plot", "teach"].includes(a.type)) {
    const busy = readiness(s, who);
    if (busy) return no(`who.${busy}`, { who: who?.name || "" });
  }
  if (a.type === "war") {
    const il = ilAt(s, a.to);
    if (!il) return no("place");
    if (il.owner === PLAYER) return no("ownLand");
    if (gateTo(s, PLAYER, il.id) === null) return no("far", { il: land(s)[il.id].name });
    const cover = shield(s, PLAYER, il.owner);
    if (cover) return no(`shield.${cover}`, { house: s.houses[il.owner].name, until: bond(s, PLAYER, il.owner).until });
    if (!SHARES.includes(a.share)) return no("share");
    const men = Math.round(freshMen(s) * a.share);
    if (men < 20) return no(freshMen(s) < mine.men * 0.5 ? "tired" : "fewMen");
    const gold = warCost(men, a.raid);
    if (mine.gold < gold) return no("gold", { need: gold });
    return { ok: true, gold, men, plan: planWar(s, { by: PLAYER, who: who.id, to: il.id, men, raid: !!a.raid }) };
  }
  if (a.type === "build") {
    const il = ilAt(s, a.il);
    if (!il || il.owner !== PLAYER || !Object.hasOwn(BUILDINGS, a.what)) return no("place");
    const gold = buildCost(s, il, a.what, who);
    if (gold === null) return no("maxed");
    if (mine.gold < gold) return no("gold", { need: gold });
    return { ok: true, gold };
  }
  if (a.type === "calm") {
    const il = ilAt(s, a.il);
    if (!il || il.owner !== PLAYER) return no("place");
    if (il.order >= 92) return no("calmAlready");
    if (mine.gold < 4) return no("gold", { need: 4 });
    return { ok: true, gold: 4, order: 14 + skill(s, who, "tongue") * 2 };
  }
  if (a.type === "woo") {
    // A free province may join without a fight, if the words and the gifts are right.
    const il = ilAt(s, a.il);
    if (!il || il.owner) return no("place");
    if (gateTo(s, PLAYER, il.id) === null) return no("far", { il: land(s)[il.id].name });
    if (il.wooed === s.year) return no("wooed", { il: land(s)[il.id].name });
    const otag = land(s)[il.id].special === "otag",
      gold = 12 + Math.round(il.guard / 14) + (otag ? 40 : 0);
    if (mine.gold < gold) return no("gold", { need: gold });
    return { ok: true, gold, chance: clamp(0.04 + skill(s, who, "tongue") * 0.045 + mine.prestige / 520 - il.guard / 900 - (otag ? 0.25 : 0) + traditions(s, "talk"), 0.03, 0.9) };
  }
  if (a.type === "envoy") {
    const other = s.houses[a.house];
    if (!other?.alive || a.house === PLAYER) return no("place");
    const link = bond(s, PLAYER, a.house);
    if (a.what === "gift") {
      const gold = 10 + Math.round(ownVotes(s, a.house) * 0.8);
      if (link.score >= 100) return no("bestFriends");
      return mine.gold < gold ? no("gold", { need: gold }) : { ok: true, gold, score: 10 + Math.round(skill(s, who, "tongue") * 1.4) };
    }
    if (a.what === "peace") {
      if (link.status !== "war") return no("noWar");
      return { ok: true, gold: 0, chance: talkOdds(s, who, a.house, "peace") };
    }
    if (a.what === "ally") {
      if (bound(s, PLAYER, a.house) || link.status === "ally") return no("alreadyBound");
      if (link.status === "war") return no("atWar");
      if (alliesOf(s).length >= allyLimit(s)) return no("allyLimit", { n: allyLimit(s) });
      if (link.score < 15) return no("coldHeart", { need: 15, now: link.score });
      return { ok: true, gold: 0, chance: talkOdds(s, who, a.house, "ally") };
    }
    if (a.what === "vassal") {
      if (other.liege === PLAYER) return no("alreadyBound");
      if (other.liege) return no("hasLiege", { house: s.houses[other.liege]?.name });
      if (ownVotes(s, PLAYER) < ownVotes(s, a.house) * 1.8) return no("tooSmall");
      if (!neighboursOf(s, PLAYER).includes(a.house) && link.score < 30) return no("notNear");
      const cost = vassalCost(s, a.house);
      if (mine.prestige < cost) return no("prestige", { need: cost });
      return { ok: true, gold: 0, prestige: cost, chance: talkOdds(s, who, a.house, "vassal") };
    }
    if (a.what === "pledge") {
      if (tally(s).choices[a.house]?.end === PLAYER) return no("alreadyVotes");
      if (other.liege) return no("hasLiege", { house: s.houses[other.liege]?.name });
      if (link.status === "war") return no("atWar");
      if (link.score < 0) return no("coldHeart", { need: 0, now: link.score });
      const gold = pledgePrice(s, a.house);
      return mine.gold < gold ? no("gold", { need: gold }) : { ok: true, gold, chance: talkOdds(s, who, a.house, "pledge") };
    }
    if (a.what === "break") {
      if (link.status !== "ally" && !(link.status === "truce" && link.until >= s.year)) return no("noPact");
      return { ok: true, gold: 0, prestige: 15 };
    }
    return no("unknown");
  }
  if (a.type === "plot") {
    const other = s.houses[a.house];
    if (!other?.alive || a.house === PLAYER) return no("place");
    if (bound(s, PLAYER, a.house) && a.what !== "steal") return no("shield.vassal", { house: other.name });
    if (!Object.hasOwn(PLOTS, a.what)) return no("unknown");
    const { gold } = PLOTS[a.what];
    if (a.what === "revolt" && ilAt(s, a.il)?.owner !== a.house) return no("place");
    if (a.what === "discord" && !friendOf(s, a.house)) return no("noFriend", { house: other.name });
    if (mine.gold < gold) return no("gold", { need: gold });
    return { ok: true, gold, chance: plotOdds(s, who, a.house, a.what), friend: a.what === "discord" ? friendOf(s, a.house) : null };
  }
  if (a.type === "teach") {
    const child = person(s, a.child),
      key = bestSkill(s, who);
    if (!child || child.house !== PLAYER || child.died || child.at !== "home" || isAdult(s, child) || ageOf(s, child) < 5) return no("noPupil");
    if (child.taught === s.year) return no("taught", { who: child.name });
    if ((child.learn[key] || 0) >= 3) return no("fullPupil", { who: child.name, skill: key });
    if (skill(s, who, key) < 4) return no("poorTeacher", { who: who.name });
    return { ok: true, gold: 0, skill: key, gain: 1 };
  }
  if (a.type === "marry") {
    if (!canMarry(s, who)) return no("cannotMarry", { who: who?.name || "" });
    const match = matchesFor(s, who).find((m) => m.key === a.match);
    if (!match) return no("noMatch");
    if (a.leave) {
      if (!match.house) return no("noMatch");
      if (who.id === mine.ruler || who.id === heirOf(s)?.id) return no("stays", { who: who.name });
      return { ok: true, gold: -(match.gold + 10), match };
    }
    const gold = match.house ? 12 : 6;
    return mine.gold < gold ? no("gold", { need: gold }) : { ok: true, gold, match };
  }
  if (a.type === "heir") {
    const next = person(s, a.who);
    if (!next || !next.blood || next.died || next.at !== "home" || next.id === mine.ruler) return no("notHeir");
    if (mine.heir === next.id) return no("alreadyHeir", { who: next.name });
    const cost = heirsInLine(s)[0]?.id === next.id ? 5 : HEIR_COST;
    return mine.prestige < cost ? no("prestige", { need: cost }) : { ok: true, prestige: cost };
  }
  if (a.type === "grant") {
    // A grown relative lights a hearth under our banner. Free of a year's work, but the relative is gone for good.
    if (!who || who.house !== PLAYER || who.died || who.at !== "home" || !who.blood || !isAdult(s, who)) return no("grantWho");
    if ([mine.ruler, mine.regent, heirOf(s)?.id].includes(who.id)) return no("stays", { who: who.name });
    if (ilsOf(s, PLAYER).length < GRANT_LANDS) return no("grantFew", { need: GRANT_LANDS });
    if (livingHouses(s).filter((h) => h.cadet && h.liege === PLAYER).length >= GRANT_LIMIT) return no("grantLimit", { n: GRANT_LIMIT });
    if (mine.prestige < GRANT_COST) return no("prestige", { need: GRANT_COST });
    return { ok: true, prestige: GRANT_COST, ils: branchLand(s, who) };
  }
  if (a.type === "hire") {
    if (mine.hired === s.year) return no("hired");
    const men = 40 + Math.round(menCap(s, PLAYER) * 0.12),
      gold = Math.round(men / 3.4);
    if (mine.men + men > menCap(s, PLAYER) * 1.6) return no("tooMany");
    return mine.gold < gold ? no("gold", { need: gold }) : { ok: true, gold, men };
  }
  if (a.type === "call") {
    if (s.call) return no("called");
    if (s.year + 1 < (s.callBan || 0)) return no("callBan", { until: s.callBan });
    const votes = tally(s).totals[PLAYER] || 0;
    if (votes < NEEDED_VOTES) return no("votes", { need: NEEDED_VOTES, now: votes });
    if (mine.prestige < CALL_COST) return no("prestige", { need: CALL_COST });
    return { ok: true, prestige: CALL_COST, years: CALL_YEARS };
  }
  if (a.type === "ransom") {
    const p = person(s, a.who);
    if (!p || p.at !== "captive") return no("who.gone");
    const gold = 16 + skill(s, p, bestSkill(s, p)) * 3;
    return mine.gold < gold ? no("gold", { need: gold }) : { ok: true, gold };
  }
  return no("unknown");
}

function friendOf(s, house) {
  const friends = livingHouses(s).filter((o) => o.id !== house && o.id !== PLAYER && (bond(s, house, o.id).status === "ally" || bond(s, house, o.id).score > 25 || o.liege === house));
  return friends.sort((a, b) => ownVotes(s, b.id) - ownVotes(s, a.id))[0]?.id || null;
}

const deed = (s, key) => {
  const ruler = person(s, s.houses[PLAYER].ruler);
  if (ruler) (ruler.deeds ||= {})[key] = (ruler.deeds[key] || 0) + 1;
};
function occupy(s, who) {
  who.busy = s.year;
  who.idle = 0;
  shiftLoyalty(s, who, who.id === s.houses[PLAYER].ruler ? 0 : 1);
  s.stats.orders++;
}

/** Carries out an order that check() accepted. Returns what the screen should say. */
export function perform(s, a) {
  const c = check(s, a);
  if (!c.ok) return c;
  const mine = s.houses[PLAYER],
    who = person(s, a.who);
  if (c.gold && a.type !== "marry") gainGold(s, PLAYER, -c.gold);
  if (c.prestige) gainPrestige(s, PLAYER, -c.prestige);
  if (a.type === "war") {
    occupy(s, who);
    const report = fight(s, c.plan);
    return { ok: true, kind: "battle", report };
  }
  if (a.type === "build") {
    occupy(s, who);
    const il = s.ils[a.il];
    il[a.what]++;
    il.order = clamp(il.order + 3, 0, 100);
    deed(s, "built");
    s.stats.built++;
    return { ok: true, kind: "say", key: `did.build.${a.what}`, params: { il: land(s)[a.il].name, level: il[a.what], who: who.name }, tone: "good" };
  }
  if (a.type === "calm") {
    occupy(s, who);
    s.ils[a.il].order = clamp(s.ils[a.il].order + c.order, 0, 100);
    return { ok: true, kind: "say", key: "did.calm", params: { il: land(s)[a.il].name, who: who.name, n: c.order }, tone: "good" };
  }
  if (a.type === "woo") {
    occupy(s, who);
    const il = s.ils[a.il],
      params = { il: land(s)[a.il].name, who: who.name },
      won = chance(s, c.chance);
    il.wooed = s.year;
    if (!won) return { ok: true, kind: "say", key: "did.woo.no", params, tone: "bad" };
    transfer(s, il, PLAYER, { order: 62, wreck: false });
    gainPrestige(s, PLAYER, 5);
    deed(s, "pacts");
    s.stats.taken++;
    chronicle(s, "joined", params);
    return { ok: true, kind: "say", key: "did.woo.yes", params, tone: "good", il: a.il };
  }
  if (a.type === "envoy") {
    occupy(s, who);
    const other = s.houses[a.house],
      params = { house: other.name, who: who.name };
    if (a.what === "gift") {
      addScore(s, PLAYER, a.house, c.score);
      return { ok: true, kind: "say", key: "did.gift", params: { ...params, n: c.score }, tone: "good" };
    }
    if (a.what === "break") {
      setBond(s, PLAYER, a.house, { status: null, until: 0 });
      addScore(s, PLAYER, a.house, -30);
      for (const o of livingHouses(s)) if (o.id !== PLAYER && o.id !== a.house) addScore(s, PLAYER, o.id, -6);
      chronicle(s, "pactBroken", { house: other.name });
      return { ok: true, kind: "say", key: "did.break", params, tone: "bad" };
    }
    const won = chance(s, c.chance);
    if (a.what === "peace") {
      if (won) {
        setBond(s, PLAYER, a.house, { status: "truce", until: s.year + 8 });
        addScore(s, PLAYER, a.house, 12);
        if (other.intent && s.ils[other.intent.to]?.owner === PLAYER) other.intent = null;
        deed(s, "pacts");
        chronicle(s, "peace", { house: other.name });
      } else addScore(s, PLAYER, a.house, 3);
    }
    if (a.what === "ally") {
      if (won) {
        setBond(s, PLAYER, a.house, { status: "ally", until: 0 });
        addScore(s, PLAYER, a.house, 14);
        if (other.intent && s.ils[other.intent.to]?.owner === PLAYER) other.intent = null;
        deed(s, "pacts");
        chronicle(s, "allied", { house: other.name });
      } else addScore(s, PLAYER, a.house, 2);
    }
    if (a.what === "vassal") {
      if (won) {
        other.liege = PLAYER;
        other.intent = null;
        setBond(s, PLAYER, a.house, { status: null, until: 0 });
        addScore(s, PLAYER, a.house, 10);
        gainPrestige(s, PLAYER, 12);
        deed(s, "pacts");
        chronicle(s, "vassal", { house: other.name });
      } else addScore(s, PLAYER, a.house, -12);
    }
    if (a.what === "pledge") {
      if (won) {
        other.pledge = { to: PLAYER, until: s.year + 10 };
        addScore(s, PLAYER, a.house, 8);
        chronicle(s, "pledged", { house: other.name });
      } else gainGold(s, PLAYER, Math.round(c.gold * 0.6));
    }
    return { ok: true, kind: "say", key: `did.${a.what}.${won ? "yes" : "no"}`, params: { ...params, until: s.year + (a.what === "pledge" ? 10 : 8) }, tone: won ? "good" : "bad" };
  }
  if (a.type === "plot") {
    occupy(s, who);
    const other = s.houses[a.house],
      params = { house: other.name, who: who.name },
      won = chance(s, c.chance);
    if (!won) {
      addScore(s, PLAYER, a.house, -22);
      const roll = rand(s);
      if (roll < 0.08) {
        kill(s, who, "caught", { house: other.name });
        return { ok: true, kind: "say", key: "did.plot.dead", params, tone: "bad" };
      }
      if (roll < 0.3 && who.id !== mine.ruler) {
        who.at = "captive";
        who.gone = { house: a.house, year: s.year };
        chronicle(s, "captured", { who: who.name, house: other.name });
        return { ok: true, kind: "say", key: "did.plot.captive", params, tone: "bad" };
      }
      return { ok: true, kind: "say", key: "did.plot.fail", params, tone: "bad" };
    }
    if (a.what === "steal") {
      const gold = Math.round(12 + skill(s, who, "shadow") * 1.6 + Math.max(0, other.gold) * 0.15);
      gainGold(s, a.house, -gold);
      gainGold(s, PLAYER, gold);
      return { ok: true, kind: "say", key: "did.steal", params: { ...params, n: gold }, tone: "good" };
    }
    if (a.what === "discord") {
      const friend = s.houses[c.friend];
      if (friend.liege === a.house) friend.liege = null;
      setBond(s, a.house, c.friend, { status: null, until: 0 });
      addScore(s, a.house, c.friend, -55);
      return { ok: true, kind: "say", key: "did.discord", params: { ...params, other: friend.name }, tone: "good" };
    }
    if (a.what === "revolt") {
      const il = s.ils[a.il],
        name = land(s)[a.il].name;
      il.order = clamp(il.order - 34, 0, 100);
      if (il.order < 34 && chance(s, 0.62) && ilsOf(s, a.house).length > 1) {
        transfer(s, il, null, { order: 50 });
        chronicle(s, "revoltMade", { il: name, house: other.name, who: who.name });
        return { ok: true, kind: "say", key: "did.revolt.free", params: { ...params, il: name }, tone: "good" };
      }
      return { ok: true, kind: "say", key: "did.revolt.weak", params: { ...params, il: name }, tone: "good" };
    }
    const lord = person(s, other.ruler);
    kill(s, lord, "murder", {});
    addScore(s, PLAYER, a.house, chance(s, 0.35) ? -30 : 0);
    chronicle(s, "murder", { who: lord.name, house: other.name });
    return { ok: true, kind: "say", key: "did.kill", params: { ...params, lord: lord.name }, tone: "good" };
  }
  if (a.type === "teach") {
    occupy(s, who);
    const child = person(s, a.child);
    child.learn[c.skill] = (child.learn[c.skill] || 0) + c.gain;
    child.taught = s.year;
    shiftLoyalty(s, child, 6 + traditions(s, "teach") * 4);
    if (traitSum(who, "teach") + traditions(s, "teach") > 0) {
      const other = SKILLS.filter((k) => k !== c.skill).sort((x, y) => skill(s, who, y) - skill(s, who, x))[0];
      if ((child.learn[other] || 0) < 2 && chance(s, 0.5)) child.learn[other] = (child.learn[other] || 0) + 1;
    }
    return { ok: true, kind: "say", key: "did.teach", params: { who: who.name, child: child.name, skill: c.skill }, tone: "good" };
  }
  if (a.type === "marry") {
    if (c.gold > 0) gainGold(s, PLAYER, -c.gold);
    performWedding(s, who, c.match, !!a.leave);
    return { ok: true, kind: "wedding", key: a.leave ? "did.wedAway" : c.match.house ? "did.wedHouse" : "did.wedLocal", params: { who: who.name, mate: c.match.name, house: s.houses[c.match.house]?.name || "" }, tone: "good" };
  }
  if (a.type === "heir") {
    const before = heirOf(s);
    mine.heir = who.id;
    shiftLoyalty(s, who, 14);
    if (before && before.id !== who.id && isAdult(s, before)) shiftLoyalty(s, before, -20);
    chronicle(s, "heirNamed", { who: who.name });
    return { ok: true, kind: "say", key: "did.heir", params: { who: who.name }, tone: "plain" };
  }
  if (a.type === "hire") {
    mine.hired = s.year;
    gainMen(s, PLAYER, c.men);
    return { ok: true, kind: "say", key: "did.hire", params: { n: c.men }, tone: "good" };
  }
  if (a.type === "grant") {
    const id = foundCadet(s, who, c.ils.length, false, c.ils);
    deed(s, "pacts");
    return { ok: true, kind: "say", key: "did.grant", params: { who: who.name, house: s.houses[id].name, n: c.ils.length }, tone: "good" };
  }
  if (a.type === "ransom") {
    who.at = "home";
    who.gone = null;
    shiftLoyalty(s, who, 15);
    news(s, "ransomed", { who: who.name }, { tone: "good", who: who.id });
    return { ok: true, kind: "say", key: "did.ransom", params: { who: who.name }, tone: "good" };
  }
  if (a.type === "call") {
    s.call = { by: PLAYER, ends: s.year + CALL_YEARS };
    for (const o of livingHouses(s)) if (o.id !== PLAYER && tally(s).choices[o.id]?.end !== PLAYER) addScore(s, PLAYER, o.id, -14);
    chronicle(s, "called", { house: mine.name });
    return { ok: true, kind: "say", key: "did.call", params: { n: CALL_YEARS }, tone: "good" };
  }
  return no("unknown");
}
