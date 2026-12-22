// The other houses. They pay the same costs and fight by the same odds as the
// player, and they decide a year ahead: what they mean to do is on the map
// before they do it.
import { ARCHETYPES, BUILDINGS, CALL_YEARS, DIFFICULTY, LAND } from "./rules.js";
import {
  PLAYER, NEEDED_VOTES, rand, chance, clamp, land, ilsOf, rivals, livingHouses, shield, gateTo, champion, menCap, bond, setBond, addScore, tally, standings, ownVotes, placeOf,
  neighboursOf, gainGold, gainMen, news, chronicle, shuffled, bound, garrison, person,
} from "./state.js";
import { planWar, fight } from "./war.js";
import { warCost } from "./orders.js";

/** A raid rides out with half the men. */
const RAID_SHARE = 0.5;
const shareFor = (type) => (type === "kalebeyi" || type === "tuccar" ? 0.7 : 0.85);

/** Provinces a house could march on next year, with its odds. */
export function targetsFor(s, h, share) {
  const house = s.houses[h],
    leader = champion(s, h),
    out = new Map();
  if (!leader) return [];
  const men = Math.round(house.men * share);
  for (const il of ilsOf(s, h))
    for (const n of land(s)[il.id].neighbors) {
      const target = s.ils[n];
      if (target.owner === h || out.has(n) || shield(s, h, target.owner)) continue;
      out.set(n, planWar(s, { by: h, who: leader.id, to: n, men }));
    }
  return [...out.values()];
}

export function intend(s, house) {
  const type = ARCHETYPES[house.type],
    share = shareFor(house.type),
    { totals } = tally(s),
    top = standings(s)[0],
    anger = DIFFICULTY[s.difficulty].anger;
  house.intent = null;
  if (house.men < 45 || house.gold + 8 < warCost(house.men * share)) return;
  const calling = s.call?.by;
  const urgent = calling && calling !== house.id && !bound(s, calling, house.id) && !shield(s, house.id, calling);
  const full = house.men / Math.max(1, menCap(s, house.id));
  let will = type.march * clamp(0.35 + full * 0.8, 0.4, 1.15);
  if (ilsOf(s, house.id).some((il) => land(s)[il.id].neighbors.some((n) => !s.ils[n].owner))) will += 0.1;
  if (urgent) will = 0.92;
  if (!chance(s, will)) return;
  let best = null;
  for (let plan of targetsFor(s, house.id, share)) {
    const il = s.ils[plan.to],
      owner = il.owner;
    let sure = type.sure,
      raid = false;
    if (urgent && owner === calling) sure = 0.44;
    if (owner === PLAYER) sure += (1 - anger) * 0.12;
    // Whoever nears the majority is attacked even at poor odds: waiting only makes it worse.
    if (owner && top && owner === top[0]) sure -= clamp((top[1] / NEEDED_VOTES - 0.35) * 0.4, 0, 0.2) * (owner === PLAYER ? anger : 1);
    if (plan.chance < sure) {
      // Too strong to take, but its herds can still be driven off.
      if (!owner || !chance(s, type.raid * 1.3)) continue;
      plan = planWar(s, { by: house.id, who: plan.who, to: plan.to, men: Math.round(house.men * RAID_SHARE), raid: true });
      if (plan.chance < sure) continue;
      raid = true;
    }
    let score = plan.chance * 9 + (raid ? 0.5 : placeOf(s, il).votes || 1) * 2 + LAND[land(s)[il.id].terrain].gold * 0.5 + il.market + rand(s) * 4;
    if (!owner) score += 2.4;
    else {
      score -= bond(s, house.id, owner).score / 14;
      if (owner === PLAYER) score += (anger - 1) * 5 + (totals[PLAYER] > NEEDED_VOTES * 0.55 ? 3 : 0);
      if (top && owner === top[0] && top[1] > NEEDED_VOTES * 0.45) score += 3.5;
      if (urgent && owner === calling) score += 14;
      // Kicking a house that is already down brings little glory.
      if (ilsOf(s, owner).length <= 1) score -= 3;
    }
    if (!best || score > best.score) best = { score, plan, raid };
  }
  if (!best) return;
  const owner = s.ils[best.plan.to].owner;
  house.intent = {
    to: best.plan.to,
    from: gateTo(s, house.id, best.plan.to),
    share: best.raid ? RAID_SHARE : share,
    raid: best.raid || (!!owner && chance(s, type.raid * 0.6) && !(urgent && owner === calling)),
    owner,
  };
}

function act(s, house) {
  const it = house.intent;
  house.intent = null;
  if (!it) return;
  const il = s.ils[it.to];
  if (il.owner === house.id || il.owner !== it.owner || shield(s, house.id, il.owner) || gateTo(s, house.id, it.to) === null) return;
  const leader = champion(s, house.id),
    men = Math.round(house.men * it.share),
    gold = warCost(men, it.raid);
  if (!leader || men < 30 || house.gold < gold) return;
  const plan = planWar(s, { by: house.id, who: leader.id, to: it.to, men, raid: it.raid });
  const nerve = ARCHETYPES[house.type].sure - (s.call?.by === il.owner ? 0.28 : 0.2);
  if (plan.chance < nerve) {
    if (il.owner === PLAYER) news(s, "backedOff", { house: house.name, il: land(s)[it.to].name }, { tone: "good", house: house.id, il: it.to });
    return;
  }
  gainGold(s, house.id, -gold);
  fight(s, plan);
}

function develop(s, house) {
  const type = ARCHETYPES[house.type],
    mine = ilsOf(s, house.id);
  if (!mine.length) return;
  const threatened = mine.filter((il) => land(s)[il.id].neighbors.some((n) => s.ils[n].owner && s.ils[n].owner !== house.id && !shield(s, house.id, s.ils[n].owner)));
  const reserve = 4 + warCost(house.men * 0.6);
  if (house.gold > reserve + 10) {
    const what = chance(s, 0.55) ? type.build : ["market", "yard", "fort"][Math.floor(rand(s) * 3)];
    const pool = (what === "fort" && threatened.length ? threatened : mine).filter((il) => il[what] < BUILDINGS[what].max).sort((a, b) => a[what] - b[what] || b.order - a.order || a.id - b.id);
    const il = pool[0];
    if (il) {
      const gold = BUILDINGS[what].cost[il[what]];
      if (house.gold >= gold + reserve * 0.5) {
        gainGold(s, house.id, -gold);
        il[what]++;
      }
    }
  }
  // Full chests hire swords, at the price the player pays.
  if (house.gold > 58 && house.men < menCap(s, house.id) * 1.35) {
    const men = 40 + Math.round(menCap(s, house.id) * 0.12);
    gainGold(s, house.id, -Math.round(men / 3.4));
    gainMen(s, house.id, men);
  }
  // A restless province gets attention before anything is lost.
  const restless = mine.filter((il) => il.order < 34).sort((a, b) => a.order - b.order)[0];
  if (restless && chance(s, 0.6)) restless.order = clamp(restless.order + 14, 0, 100);
}

function talk(s, house) {
  const type = ARCHETYPES[house.type];
  if (house.liege || !chance(s, type.talk * 0.5)) return;
  const near = neighboursOf(s, house.id),
    top = standings(s)[0];
  const others = rivals(s).filter((o) => o.id !== house.id && !bound(s, house.id, o.id));
  const wars = others.filter((o) => bond(s, house.id, o.id).status === "war");
  // Two wars at once are one too many.
  if (wars.length > 1) {
    const o = wars.sort((a, b) => b.men - a.men)[0];
    if (chance(s, 0.55)) {
      setBond(s, house.id, o.id, { status: "truce", until: s.year + 6 });
      addScore(s, house.id, o.id, 10);
    }
    return;
  }
  const danger = top && top[0] !== house.id && top[1] > NEEDED_VOTES * 0.42 ? top[0] : null;
  const friend = others
    .filter((o) => bond(s, house.id, o.id).status === null && o.id !== danger && bond(s, house.id, o.id).score > (danger ? -12 : 8))
    .sort((a, b) => bond(s, house.id, b.id).score - bond(s, house.id, a.id).score || a.id.localeCompare(b.id))[0];
  if (friend && chance(s, danger ? 0.7 : 0.35)) {
    setBond(s, house.id, friend.id, { status: "ally", until: 0 });
    addScore(s, house.id, friend.id, 24);
    news(s, "rivalsAllied", { a: house.name, b: friend.name }, { house: house.id });
  } else if (near.length && chance(s, 0.4)) {
    const o = others.filter((k) => near.includes(k.id) && bond(s, house.id, k.id).status !== "war")[0];
    if (o) addScore(s, house.id, o.id, 7);
  }
}

/** One year of every other house, in random order. */
export function rivalsYear(s) {
  for (const house of shuffled(s, rivals(s))) {
    if (!house.alive) continue;
    act(s, house);
    if (!house.alive) continue;
    develop(s, house);
    talk(s, house);
  }
}

export function rivalsPlan(s) {
  for (const house of rivals(s)) intend(s, house);
}

/** A house that holds the majority calls the Kurultay itself. */
export function rivalCall(s) {
  if (s.call) return;
  const lead = standings(s).find(([id, votes]) => id !== PLAYER && votes >= NEEDED_VOTES);
  if (!lead) return;
  s.call = { by: lead[0], ends: s.year + CALL_YEARS };
  const house = s.houses[lead[0]];
  news(s, "rivalCall", { house: house.name, n: CALL_YEARS }, { tone: "bad", house: house.id, big: true });
  chronicle(s, "called", { house: house.name });
  for (const o of livingHouses(s)) if (o.id !== house.id && !bound(s, o.id, house.id)) addScore(s, o.id, house.id, -16);
}

/** Marches on the player's land that are already decided, most dangerous first. */
export function threats(s) {
  return rivals(s)
    .filter((h) => h.intent && s.ils[h.intent.to]?.owner === PLAYER && gateTo(s, h.id, h.intent.to) !== null)
    .map((h) => {
      const leader = champion(s, h.id),
        plan = leader ? planWar(s, { by: h.id, who: leader.id, to: h.intent.to, men: Math.round(h.men * h.intent.share), raid: h.intent.raid }) : null;
      return { house: h.id, from: gateTo(s, h.id, h.intent.to), to: h.intent.to, raid: h.intent.raid, chance: plan?.chance || 0, men: plan?.men || 0, guard: garrison(s, s.ils[h.intent.to]) };
    })
    .sort((a, b) => b.chance - a.chance);
}

export const strength = (s, h) => s.houses[h].men * (1 + 0.05 * (champion(s, h) ? 5 : 0)) + ownVotes(s, h) * 12;
export { person };
