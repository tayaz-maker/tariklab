/**
 * The rack: a short, ranked list of moves that make sense right now.
 *
 * Pure presentation logic. It only orders actions the engine already offers and
 * never picks for the player inside a story: choices with alternatives (stories,
 * city events, invitations) stay on their own card.
 */
import { JOBS } from "./content.mjs";

const family = (id) =>
  /^(visit:|district:visit:)/.test(id) ? "visit"
    : /^(talk|call|meet|gift|family|district:meet)/.test(id) ? "people"
      : /^practice:/.test(id) ? "practice"
        : /^life:colleague:/.test(id) ? "colleague"
          : id.split(":")[0];
const social = (id) => /(-park|-cafe|:social)$/.test(id);
const DECISIONS = /^(story|systemic|society|event|calendar:(accept|decline)|deep:(promise|decline)):?/;

/** What presses on the player before anything else. Values match the engine's own limits. */
export function needsOf(state) {
  const p = state.player, money = (state.cash || 0) + (state.bank || 0);
  return { ill: p.health < 45, starving: p.hunger < 30, hungry: p.hunger < 46, spent: p.energy < 25, tired: p.energy < 42, tense: p.stress > 70, uneasy: p.stress > 48, broke: money < 300, money };
}

/** A shift is still due today but the workplace is elsewhere: which move gets you there? */
function workplaceToReach(state, actions, hour, today) {
  if (hour < 6 || hour > 14 || actions.some((a) => /^(work|district:shift)$/.test(a.id) && !a.disabled)) return null;
  const regional = state.expansion?.districts?.job;
  if (regional) {
    if (regional.lastShiftDay === today) return null;
    const here = state.expansion.districts.place?.districtId;
    return here === regional.districtId ? new RegExp(`^(district:)?visit:${regional.districtId}[:-]work$`) : new RegExp(`^(district:)?travel:${regional.districtId}$`);
  }
  const job = state.job && JOBS.find((j) => j.id === state.job.id);
  if (!job || state.location === job.district || state.job.lastWorkDay === today || hour > job.end - 1) return null;
  return new RegExp(`^(district:)?travel:${job.district}$`);
}

export function scoreMoves(state, actions, { hour = 12, recent = [], goal = "", home = "" } = {}) {
  const need = needsOf(state), p = state.player, late = hour >= 23 || hour < 5, day = Math.floor((state.time || 0) / 1440);
  const open = actions.filter((a) => !a.disabled && !DECISIONS.test(a.id)), has = (test) => open.some((a) => test.test(a.id));
  const place = state.expansion?.districts?.place, venue = place?.venueId || state.city?.venue || "";
  const employed = Boolean(state.job || state.expansion?.districts?.job);
  const commute = workplaceToReach(state, actions, hour, day + 1);
  // Beds and stoves are at home: away in the evening, the way back is a move of its own.
  const away = home && home !== (place?.districtId || state.location), wayHome = away ? new RegExp(`^(district:)?travel:${home}$|^world:move:${home.split(":")[0]}$`) : null;
  const larder = state.inventory?.groceries || 0;
  const worn = (id) => recent.slice(-6).filter((r) => family(r) === family(id)).length;
  const rank = (a) => {
    // The next step of the player's own goal is always on the rack, unless the body cries louder.
    const base = usual(a);
    return a.id === goal && !late ? Math.max(base, 87) : base;
  };
  const usual = (a) => {
    const id = a.id, minutes = a.minutes || 0;
    // Body
    if (/^(doctor|medicine|institution:clinic)/.test(id)) return need.ill ? 100 : 0;
    if (id === "cook" || id === "world:meal") return need.starving ? 97 : need.hungry ? 82 : p.hunger < 60 ? 44 : 0;
    if (id === "eat") return need.starving ? 95 : need.hungry ? 78 : 0;
    if (id === "soup") return need.starving ? 94 : need.hungry ? (need.money < 900 ? 84 : 76) : 0;
    if (id === "snack") return need.starving ? 90 : 0;
    if (wayHome?.test(id)) return late || hour >= 21 ? 91 : need.spent ? 89 : need.hungry && larder ? 80 : hour >= 19 ? 56 : 0;
    if (id === "buy:groceries") return p.hunger < 62 && larder < 2 && !late ? 60 : 0;
    if (id === "sleep") return late ? 96 : need.spent ? 88 : hour >= 22 ? 70 : 0;
    if (id === "rest" || id === "world:rest") return need.tense ? 74 : need.tired && hour < 21 ? 46 : need.uneasy ? 36 : 0;
    if (id === "exercise") return need.tense ? 66 : p.energy > 45 && hour >= 7 && hour < 21 ? 27 : 0;
    // Work and money
    if (/^(work|district:shift|world:shift)$/.test(id)) return p.energy >= 15 ? 90 : 0;
    if (/^calendar:attend:/.test(id)) return 92;
    if (/^(district:)?apply(:|$)/.test(id)) return employed ? 0 : 86;
    if (commute && commute.test(id)) return 85;
    if (/^(district:)?visit:/.test(id) && /work$/.test(id)) return !employed && minutes <= 30 && !venue.endsWith("work") ? 72 : 0;
    if (/^(promote|career:promote)/.test(id)) return 73;
    if (id === "career:review") return 42;
    if (id === "career:negotiate") return 41;
    if (/^withdraw:(500|1000)$/.test(id)) return (state.cash || 0) < 150 && (state.bank || 0) >= 1000 ? 58 + (id.endsWith("500") ? 1 : 0) : 0;
    if (id === "repay:1000") return state.debt > 0 && need.money > 7000 ? 33 : 0;
    if (/^business:(serve|run|stock)/.test(id)) return 64;
    // Growth
    if (id === "study") return hour >= 7 && hour < 22 ? 62 : 0;
    if (/^enroll:/.test(id)) return a.cost <= need.money / 3 ? 48 : 0;
    if (/^practice:/.test(id)) return p.energy > 35 && hour >= 7 && hour < 22 ? 34 : 0;
    if (/^life:colleague:/.test(id)) return 31;
    // People and going out; nearby only, so the way home never eats the night.
    if (/^(meet|district:meet):/.test(id)) return 40;
    if (/^(talk|call):/.test(id)) return hour >= 8 && hour < 22 ? 37 : 0;
    if (/^family:support:/.test(id)) return hour >= 9 && hour < 22 ? 30 : 0;
    if (/^(district:)?visit:/.test(id) && social(id)) return !social(venue) && minutes <= 20 && hour >= 9 && hour < 21 ? 26 : 0;
    return 0;
  };
  const rows = [];
  for (const action of open) {
    const base = rank(action);
    if (!base) continue;
    // Repeating the same kind of move all day is not a plan: it loses its place.
    const score = base >= 70 ? base : base - worn(action.id) * (family(action.id) === "visit" ? 30 : 11);
    if (score > 14) rows.push({ action, score, kind: family(action.id) });
  }
  // Same kind, same score (five neighbours to talk to): turn the list with the day.
  return rows.map((r, i) => ({ ...r, i })).sort((a, b) => b.score - a.score || ((a.i + day * 7) % 13) - ((b.i + day * 7) % 13) || a.i - b.i);
}

/** At most `limit` moves, never two of one kind, and never the one the big button already does. */
export function suggestMoves(state, actions, options = {}) {
  const { limit = 3, besides = "" } = options, out = [], seen = new Set();
  for (const row of scoreMoves(state, actions, options)) {
    if (row.action.id === besides) continue;
    const kind = row.kind === "eat" || row.kind === "soup" || row.kind === "snack" || row.kind === "cook" || row.action.id === "world:meal" ? "food" : row.kind;
    if (seen.has(kind)) continue;
    seen.add(kind);
    out.push(row.action);
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * Decisions that stop time. The player should meet them before pressing "advance".
 * Only what can be answered from here counts: city matters of the first three districts
 * offer no choice while the player is elsewhere, and pointing there would be a dead end.
 */
export function openDecisions(state, { emergent, stories = [], society, actions = [] } = {}) {
  const active = (list) => (list || []).filter((e) => ["active", "pending"].includes(e.status));
  const answers = (test) => actions.some((a) => !a.disabled && test(a.id));
  return {
    events: state.pendingEvents?.length || 0,
    city: active(emergent?.events).filter((e) => answers((id) => e.actionIds?.includes(id))).length,
    stories: stories.filter((s) => s.status === "active" && answers((id) => id.startsWith(`story:${s.id}:`))).length,
    offers: (society?.offers || []).filter((o) => ["open", "pending"].includes(o.status)).length,
  };
}

/** The one "time moves on" move for this moment. */
export function advanceMove(actions, hour) {
  const open = (id) => actions.find((a) => a.id === id && !a.disabled);
  if (hour >= 22 || hour < 5) return open("sleep") || open("calendar:next") || open("wait:60");
  return open("calendar:next") || open("wait:60") || open("wait:15") || open("sleep");
}
