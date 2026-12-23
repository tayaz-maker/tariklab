// HANEDANIAN campaign: set-up, the turn of the year, advice and save checks.
// One seeded stream drives everything; the same seed and orders give the same story.
import { generateWorld, hashSeed, stream, IL_COUNT, WORLD_VERSION } from "./world.js";
import { randomGenes, childGenes, GENE_KEYS } from "./portrait.js";
import { HOUSE_COLORS, TAMGAS } from "./tamga.js";
import { SCHEMA_VERSION, LAST_YEAR, SKILLS, RIVALS, FOUNDERS, DIFFICULTY, BIRTH_TRAITS, TRAITS, BUILDINGS, TRADITIONS, ARCHETYPES, CALL_YEARS, RANKS } from "./rules.js";
import {
  PLAYER, NEEDED_VOTES, TOTAL_VOTES, rand, chance, int, pick, clamp, land, ilsOf, person, ageOf, isAdult, householdOf, skill, bestSkill, livingHouses, rivals, neighboursOf, orderGoals, looseIls, ledger,
  prestigeGain, menGrowth, menCap, bond, setBond, addScore, bound, tally, standings, ownVotes, news, chronicle, gainGold, gainMen, gainPrestige, shield, placeOf, landRow,
} from "./state.js";
import { addPerson, childYears, wed, peopleYear, heirOf, heirsInLine, canMarry, matchesFor, closeness } from "./people.js";
import { transfer } from "./war.js";
import { check, perform, free, readiness, buildCost } from "./orders.js";
import { rivalsYear, rivalsPlan, rivalCall, threats } from "./rivals.js";
import { drawEvents, stillStands, choose, optionsOf, EVENTS } from "./events.js";

export { PLAYER, NEEDED_VOTES, TOTAL_VOTES, LAST_YEAR, CALL_YEARS, check, free, readiness, threats, optionsOf, tally, standings, heirOf, heirsInLine, matchesFor, canMarry };

export function createGame({ seed = "TL-YAZHISAR", name = "Yazhan", founder = "akinci", founderName = "Aybars", sex = "m", tamga = "ocak", color = HOUSE_COLORS[0], difficulty = "normal", genes = null } = {}) {
  seed = String(seed).trim().slice(0, 48) || "TL";
  const world = generateWorld(seed),
    start = FOUNDERS[founder] || FOUNDERS.akinci,
    level = DIFFICULTY[difficulty] ? difficulty : "normal",
    clean = (v, fallback, max = 24) => String(v || "").replace(/[<>&"'`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, max) || fallback;
  const s = {
    schemaVersion: SCHEMA_VERSION, world: WORLD_VERSION, seed, rng: hashSeed(`${seed}:${founder}:${level}`), year: 1, difficulty: level, founder: FOUNDERS[founder] ? founder : "akinci",
    ils: [], houses: {}, people: {}, bonds: {}, traditions: [], pending: [], news: [], saga: [], battles: [], history: [], seen: {}, call: null, callBan: 0, result: null, nextId: 1, free: false, rank: 0,
    stats: { orders: 0, taken: 0, lost: 0, built: 0, births: 0, rulers: 1, events: 0 },
    quests: {},
  };
  const own = clean(name, "Yazhan");
  const palette = HOUSE_COLORS.includes(color) ? color : HOUSE_COLORS[0],
    mark = TAMGAS[tamga] ? tamga : "ocak";
  const random = stream(`${seed}:rivals`);
  const foes = RIVALS.filter((r) => HOUSE_COLORS[r.hue] !== palette && r.tamga !== mark && r.name !== own)
    .map((r) => [random(), r])
    .sort((a, b) => a[0] - b[0])
    .slice(0, world.capitals.length - 1)
    .map((x) => x[1]);
  const house = (id, data) => (s.houses[id] = { id, alive: true, gold: 26, men: 150, prestige: 0, ruler: null, heir: null, regent: null, capital: 0, liege: null, intent: null, pledge: null, ...data });
  house(PLAYER, { name: own, color: palette, tamga: mark, type: "player", capital: world.capitals[0], gold: 34 + (start.gold || 0) + DIFFICULTY[level].gold, men: 150 + (start.men || 0) + DIFFICULTY[level].men, prestige: 10 + (start.prestige || 0) });
  foes.forEach((r, i) => house(`h${i + 1}`, { name: r.name, color: HOUSE_COLORS[r.hue], tamga: r.tamga, type: r.type, capital: world.capitals[i + 1], men: 146 + int(s, 0, 24) }));
  for (const il of world.ils) {
    const index = world.capitals.indexOf(il.id) >= 0 ? world.capitals.indexOf(il.id) : world.second.indexOf(il.id);
    s.ils.push({ id: il.id, owner: index >= 0 ? `h${index}` : null, order: index >= 0 ? 72 : 60, market: 0, yard: 0, fort: world.capitals.includes(il.id) ? 1 : 0, guard: index >= 0 ? 0 : il.special === "otag" ? 440 : 124 + int(s, 0, 52), taken: 0 });
  }
  const ids = Object.keys(s.houses);
  for (const a of ids) for (const b of ids) if (a < b) setBond(s, a, b, { score: a === PLAYER ? (start.relation || 0) + int(s, -6, 8) : int(s, -10, 10) });

  // The founder's household: a father already buried, a restless sibling, small children.
  const roll = () => rand(s);
  const elder = addPerson(s, { name: own, sex: "m", born: -76, blood: true });
  elder.died = -2;
  elder.cause = "age";
  elder.at = "dead";
  const mother = randomGenes(roll),
    chosen = genes && GENE_KEYS.every((k) => typeof genes[k] === "number" && genes[k] >= 0 && genes[k] <= 1) ? Object.fromEntries(GENE_KEYS.map((k) => [k, genes[k]])) : null;
  // The face picked on the first screen; the late father is drawn to match it.
  if (chosen) elder.genes = childGenes(chosen, elder.genes, roll);
  const chief = addPerson(s, { name: clean(founderName, "Aybars", 18), sex: sex === "f" ? "f" : "m", born: 1 - int(s, 44, 47), father: elder.id, genes: chosen || childGenes(elder.genes, mother, roll), pot: { ...start.skills }, traits: [...start.traits], loyal: 100 });
  chief.crowned = -1;
  chief.deeds = {};
  const mate = addPerson(s, { sex: sex === "f" ? "m" : "f", born: 1 - int(s, 38, 40), blood: false, loyal: 80, pot: Object.fromEntries(SKILLS.map((k) => [k, int(s, 3, 6)])), traits: [pick(s, ["zeki", "hatip", "vefali", "adil", "comert", "bereketli"])] });
  wed(s, chief, mate);
  const sibling = addPerson(s, { born: 1 - int(s, 30, 34), father: elder.id, genes: childGenes(elder.genes, mother, roll), pot: Object.fromEntries(SKILLS.map((k) => [k, int(s, 3, 7)])), traits: [pick(s, ["yigit", "hirsli", "kurnaz", "dikbasli", "vefali", "ozan"])], loyal: 58 });
  sibling.loyal = clamp(sibling.loyal + (TRAITS[sibling.traits[0]].loyal || 0) / 2, 20, 90);
  const [ma, pa] = mate.sex === "f" ? [mate, chief] : [chief, mate];
  for (const age of [int(s, 17, 19), int(s, 11, 13), int(s, 6, 8)]) {
    const pot = Object.fromEntries(SKILLS.map((k) => [k, clamp(Math.round((ma.pot[k] + pa.pot[k]) / 2 + (rand(s) - 0.4) * 5), 1, 9)]));
    const child = addPerson(s, { born: 1 - age, mother: ma.id, father: pa.id, genes: childGenes(ma.genes, pa.genes, roll), pot, loyal: 70 });
    if (age >= 9) child.bent = "none";
    if (age >= 7) child.traits.push(pick(s, BIRTH_TRAITS.filter((t) => t !== "hastalikli")));
  }
  s.houses[PLAYER].ruler = chief.id;
  for (const h of rivals(s)) {
    const lord = addPerson(s, { house: h.id, born: 1 - int(s, 26, 50), traits: [pick(s, BIRTH_TRAITS)] });
    lord.pot[pick(s, SKILLS)] = int(s, 6, 8);
    lord.crowned = -int(s, 0, 9);
    h.ruler = lord.id;
    h.heir = addPerson(s, { house: h.id, born: 1 - childYears(s, lord, 3, 17), father: lord.id, genes: childGenes(lord.genes, randomGenes(roll), roll), traits: [pick(s, BIRTH_TRAITS)] }).id;
  }
  chronicle(s, "founded", { who: chief.name, house: own, il: world.ils[world.capitals[0]].name });
  rivalsPlan(s);
  for (const h of rivals(s)) if (h.intent && s.ils[h.intent.to].owner === PLAYER) h.intent = null;
  remember(s);
  return s;
}

function remember(s) {
  const { totals } = tally(s);
  // v: votes, o: who owns which province, r: who rules our house. Saves from before December 23 have rows with votes only.
  s.history.push({ y: s.year, v: totals, o: landRow(s), r: s.houses[PLAYER].ruler });
}

/* ---- the turn of the year ---- */
function economy(s) {
  const mine = s.houses[PLAYER],
    book = ledger(s);
  s.book = { ...book, before: mine.gold, men: menGrowth(s, PLAYER), prestige: prestigeGain(s) };
  for (const h of livingHouses(s)) {
    const row = h.id === PLAYER ? book : ledger(s, h.id);
    gainGold(s, h.id, row.total);
    gainMen(s, h.id, menGrowth(s, h.id));
    if (h.gold < 0) {
      if (h.id === PLAYER) {
        news(s, "broke", { n: Math.round(h.men * 0.12) }, { tone: "bad", big: true });
        for (const il of ilsOf(s, PLAYER)) il.order = clamp(il.order - 4, 0, 100);
      }
      gainMen(s, h.id, -h.men * 0.12);
      h.gold = 0;
    }
  }
  gainPrestige(s, PLAYER, s.book.prestige);
}

function orderYear(s) {
  const goals = Object.fromEntries(livingHouses(s).map((h) => [h.id, orderGoals(s, h.id)]));
  for (const il of s.ils) {
    if (!il.owner) {
      il.guard = Math.min(land(s)[il.id].special === "otag" ? 760 : 300, il.guard + (land(s)[il.id].special === "otag" ? 5 : 2.4));
      continue;
    }
    const goal = goals[il.owner].get(il.id) ?? 60;
    il.order = clamp(il.order + clamp(goal - il.order, -4, il.order < 45 ? 6 : 4), 0, 100);
    if (il.order >= 25 || il.id === s.houses[il.owner].capital || !chance(s, (27 - il.order) * 0.016)) continue;
    if (il.owner === PLAYER) {
      if (!s.pending.some((e) => e.id === "isyan")) s.pending.push({ id: "isyan", ctx: { il: il.id } });
    } else {
      news(s, "rivalRevolt", { il: land(s)[il.id].name, house: s.houses[il.owner].name }, { il: il.id, house: il.owner });
      transfer(s, il, null, { order: 55 });
    }
  }
}

function bondsYear(s) {
  const houses = livingHouses(s),
    votes = tally(s).totals;
  for (let i = 0; i < houses.length; i++)
    for (let j = i + 1; j < houses.length; j++) {
      const a = houses[i],
        b = houses[j],
        link = bond(s, a.id, b.id),
        player = a.id === PLAYER || b.id === PLAYER,
        other = a.id === PLAYER ? b : a;
      if (link.status === "war" && link.until < s.year) setBond(s, a.id, b.id, { status: null, until: 0 });
      if (link.status === "truce" && link.until < s.year) {
        setBond(s, a.id, b.id, { status: null, until: 0 });
        if (player) news(s, "truceOver", { house: other.name }, { house: other.id });
      }
      const rest = link.status === "ally" ? 48 : bound(s, a.id, b.id) ? 30 : 0;
      let d = Math.sign(rest - link.score) * Math.min(2, Math.abs(rest - link.score));
      if (!link.status && !bound(s, a.id, b.id) && neighboursOf(s, a.id).includes(b.id)) d -= 1;
      // Size frightens: whoever nears the majority loses friends.
      const big = Math.max(votes[a.id] || 0, votes[b.id] || 0) - 11;
      if (big > 0 && !bound(s, a.id, b.id)) d -= Math.min(4, big / 4) * (link.status === "ally" ? 0.7 : 1);
      addScore(s, a.id, b.id, Math.round(d));
      if (link.status === "ally" && bond(s, a.id, b.id).score < 8) {
        setBond(s, a.id, b.id, { status: null, until: 0 });
        if (player) news(s, "allyLeft", { house: other.name }, { tone: "bad", house: other.id, big: true });
      }
    }
  for (const v of livingHouses(s)) {
    if (!v.liege) continue;
    const lord = s.houses[v.liege];
    if (lord?.alive && !(bond(s, v.id, lord.id).score < -5 && chance(s, 0.3)) && !(v.men > lord.men * 1.1 && chance(s, 0.12))) continue;
    v.liege = null;
    if (lord?.id === PLAYER) news(s, "vassalLeft", { house: v.name }, { tone: "bad", house: v.id, big: true });
  }
}

/** A greater name for a house with more votes behind it than ever before. */
function rankYear(s) {
  const votes = tally(s).totals[PLAYER] || 0;
  let reached = 0;
  for (let i = 1; i < RANKS.length; i++) if (votes >= RANKS[i]) reached = i;
  if (reached <= s.rank) return;
  s.rank = reached;
  gainPrestige(s, PLAYER, 5);
  news(s, `rank.${reached}`, { house: s.houses[PLAYER].name, votes }, { tone: "good", house: PLAYER, big: true });
  chronicle(s, `rank.${reached}`, { house: s.houses[PLAYER].name, votes });
}

function callYear(s) {
  if (!s.call) return;
  const by = s.houses[s.call.by],
    votes = tally(s).totals[s.call.by] || 0;
  if (by?.alive && votes >= NEEDED_VOTES && s.year < s.call.ends) {
    news(s, "callGoes", { house: by.name, n: s.call.ends - s.year, votes }, { tone: by.id === PLAYER ? "good" : "bad", house: by.id, big: true });
    return;
  }
  if (by?.alive && votes >= NEEDED_VOTES) return; // endCheck crowns the caller.
  const mine = s.call.by === PLAYER;
  news(s, "callBroke", { house: by?.name || "" }, { tone: mine ? "bad" : "good", house: s.call.by, big: true });
  chronicle(s, "callBroke", { house: by?.name || "" });
  if (mine) {
    gainPrestige(s, PLAYER, -10);
    s.callBan = s.year + 5;
  }
  s.call = null;
}

function finish(s, type, how, extra = {}) {
  const votes = tally(s).totals;
  s.result = { type, how, year: Math.min(s.year, LAST_YEAR), votes: votes[PLAYER] || 0, best: standings(s)[0] || null, ...extra };
  s.pending = [];
  const ruler = person(s, s.houses[PLAYER].ruler);
  chronicle(s, `end.${type}.${how}`, { house: s.houses[PLAYER].name, who: ruler?.name || "", other: extra.house ? s.houses[extra.house].name : "" });
}

function endCheck(s) {
  if (s.result) return;
  const house = s.houses[PLAYER];
  if (!house.ruler || !person(s, house.ruler) || person(s, house.ruler).died) return finish(s, "loss", "blood");
  if (!ilsOf(s, PLAYER).length) return finish(s, "loss", "land");
  if (s.free) return;
  if (s.call && s.year >= s.call.ends && (tally(s).totals[s.call.by] || 0) >= NEEDED_VOTES)
    return s.call.by === PLAYER ? finish(s, "win", "kurultay") : finish(s, "loss", "rival", { house: s.call.by });
  if (!rivals(s).length) return finish(s, "win", "last");
  if (s.year > LAST_YEAR) {
    const top = standings(s)[0];
    return top[0] === PLAYER ? finish(s, "win", "century") : finish(s, "loss", "century", { house: top[0] });
  }
}

function endYear(s) {
  if (s.result) return { ok: false, reason: "over", params: {} };
  if (s.pending.length) return { ok: false, reason: "pending", params: {} };
  s.news = [];
  rivalsYear(s);
  if (ilsOf(s, PLAYER).length) {
    economy(s);
    orderYear(s);
  }
  s.year++;
  if (person(s, s.houses[PLAYER].ruler)) peopleYear(s);
  bondsYear(s);
  rankYear(s);
  callYear(s);
  endCheck(s);
  if (!s.result) {
    rivalCall(s);
    s.pending = s.pending.filter((e) => stillStands(s, e));
    drawEvents(s);
    rivalsPlan(s);
    // The first years belong to the settlers.
    if (s.year < (s.difficulty === "easy" ? 7 : 4)) for (const h of rivals(s)) if (h.intent && s.ils[h.intent.to].owner === PLAYER) h.intent = null;
  }
  remember(s);
  return { ok: true, kind: "year", year: s.year };
}

/** Single door for every player command. */
export function dispatch(s, action) {
  if (!action || typeof action.type !== "string") return { ok: false, reason: "unknown", params: {} };
  if (action.type === "endYear") return endYear(s);
  if (action.type === "choose") {
    const out = choose(s, action.option);
    if (out.ok) {
      s.pending = s.pending.filter((e) => stillStands(s, e));
      endCheck(s);
    }
    return out;
  }
  if (action.type === "stay") {
    // The story is over but the player wants to keep ruling.
    if (s.result?.type !== "win" || s.free) return { ok: false, reason: "unknown", params: {} };
    s.free = true;
    s.won = s.result;
    s.result = null;
    s.call = null;
    return { ok: true, kind: "say", key: "did.stay", params: {}, tone: "good" };
  }
  const out = perform(s, action);
  if (out.ok) {
    s.quests[action.type] ||= s.year;
    endCheck(s);
  }
  return out;
}

/** The next piece of quiet work for someone idle, or null when nothing useful is left. */
export function nextChore(s) {
  const team = free(s);
  if (!team.length || s.result || s.pending.length) return null;
  const by = (key) => team.reduce((a, b) => (skill(s, b, key) > skill(s, a, key) ? b : a));
  const mine = ilsOf(s, PLAYER),
    gold = s.houses[PLAYER].gold;
  const tries = [];
  const restless = [...mine].sort((a, b) => a.order - b.order || a.id - b.id)[0];
  if (restless && restless.order < 50) tries.push({ type: "calm", who: by("tongue").id, il: restless.id });
  for (const child of householdOf(s).filter((k) => !isAdult(s, k) && ageOf(s, k) >= 5 && k.taught !== s.year).sort((a, b) => a.born - b.born)) {
    const tutor = team.filter((p) => skill(s, p, bestSkill(s, p)) >= 4 && (child.learn[bestSkill(s, p)] || 0) < 3).sort((a, b) => skill(s, b, bestSkill(s, b)) - skill(s, a, bestSkill(s, a)))[0];
    if (tutor) tries.push({ type: "teach", who: tutor.id, child: child.id });
  }
  const mason = by("mind"),
    spots = [];
  for (const il of mine) for (const what of ["market", "yard", "fort"]) {
    const cost = buildCost(s, il, what, mason);
    if (cost !== null && gold >= cost + 12) spots.push({ cost: cost + (what === "fort" ? 9 : what === "yard" ? 3 : 0), il: il.id, what });
  }
  spots.sort((a, b) => a.cost - b.cost || a.il - b.il);
  if (spots[0]) tries.push({ type: "build", who: mason.id, il: spots[0].il, what: spots[0].what });
  if (restless && restless.order < 78) tries.push({ type: "calm", who: by("tongue").id, il: restless.id });
  return tries.find((a) => check(s, a).ok) || null;
}

/* ---- advice: the council's three best ideas, ready to carry out ---- */
/** Grown relatives who could light a hearth of their own, the most loyal first. */
const relativesFor = (s) => householdOf(s).filter((p) => p.blood && isAdult(s, p) && p.loyal >= 40).sort((a, b) => closeness(s, b) - closeness(s, a) || b.loyal - a.loyal);

export function bestMarch(s, { raid = false } = {}) {
  const team = free(s),
    mine = s.houses[PLAYER];
  if (!team.length) return null;
  const leader = team.reduce((a, b) => (skill(s, b, "war") > skill(s, a, "war") ? b : a));
  let best = null;
  const seen = new Set();
  for (const il of ilsOf(s, PLAYER))
    for (const n of land(s)[il.id].neighbors) {
      if (seen.has(n) || s.ils[n].owner === PLAYER || shield(s, PLAYER, s.ils[n].owner)) continue;
      seen.add(n);
      for (const share of [0.5, 0.75, 1]) {
        const c = check(s, { type: "war", who: leader.id, to: n, share, raid });
        if (!c.ok) continue;
        const votes = placeOf(s, s.ils[n]).votes || 1,
          value = c.plan.chance * (votes * 2 + 3 + (land(s)[n].special ? 1 : 0)) - (c.plan.lossWin / Math.max(60, mine.men)) * 3 - (s.ils[n].owner ? 1.4 : 0);
        if (c.plan.chance >= 0.62 && (!best || value > best.value)) best = { value, action: { type: "war", who: leader.id, to: n, share, raid }, plan: c.plan, gold: c.gold };
      }
    }
  return best;
}

export function advise(s, limit = 3) {
  if (s.result || s.pending.length) return [];
  const out = [],
    mine = s.houses[PLAYER],
    team = free(s),
    votes = tally(s).totals[PLAYER] || 0,
    risk = threats(s),
    names = land(s);
  const by = (key) => (team.length ? team.reduce((a, b) => (skill(s, b, key) > skill(s, a, key) ? b : a)) : null);
  const add = (weight, key, params, action) => {
    if (action && !check(s, action).ok) return;
    out.push({ weight, key, params, action });
  };
  if (votes >= NEEDED_VOTES && !s.call) add(100, "call", { n: votes }, { type: "call" });
  if (s.call && s.call.by !== PLAYER) add(96, "breakCall", { house: s.houses[s.call.by].name }, null);
  for (const t of risk.slice(0, 2)) {
    if (t.chance < 0.3) continue;
    const talker = by("tongue"),
      builder = by("mind"),
      il = names[t.to].name,
      house = s.houses[t.house].name,
      n = Math.round(t.chance * 100);
    if (talker && bond(s, PLAYER, t.house).status === "war") add(88 + t.chance * 6, "peace", { house, il, n }, { type: "envoy", who: talker.id, house: t.house, what: "peace" });
    if (builder) add(84 + t.chance * 6, "wall", { house, il, n }, { type: "build", who: builder.id, il: t.to, what: "fort" });
    add(80 + t.chance * 6, "hire", { house, il, n }, { type: "hire" });
  }
  const ruler = person(s, mine.ruler),
    heir = heirOf(s);
  if (!heir) add(90, "noHeir", { who: ruler?.name }, null);
  else if (!mine.heir && ageOf(s, ruler) > 46 && isAdult(s, heir)) add(50, "nameHeir", { who: heir.name }, { type: "heir", who: heir.id });
  for (const p of householdOf(s).filter((k) => canMarry(s, k) && ageOf(s, k) < 42)) {
    const best = matchesFor(s, p).filter((m) => (m.house ? 12 : 6) <= mine.gold).sort((a, b) => (b.house ? 2 : 0) + Math.max(...SKILLS.map((k) => b.pot[k])) - (a.house ? 2 : 0) - Math.max(...SKILLS.map((k) => a.pot[k])))[0];
    if (best) add(p.blood ? 62 - (p.id === heir?.id ? 0 : 6) : 30, "marry", { who: p.name }, { type: "marry", who: p.id, match: best.key, leave: false });
  }
  const loose = looseIls(s, PLAYER).length,
    leader = standings(s).find(([id]) => id !== PLAYER);
  if (loose) {
    // Land nobody looks after is worth nothing to us, but it can be given to somebody of our own blood.
    const cousin = relativesFor(s).find((p) => check(s, { type: "grant", who: p.id }).ok);
    if (cousin && loose > 1) add(63, "grant", { who: cousin.name, n: loose }, { type: "grant", who: cousin.id });
    else add(loose > 1 ? 48 : 30, "loose", { n: loose }, null);
  }
  const march = bestMarch(s);
  // Beyond our reach only a named place is worth a march, or a bite out of the strongest rival.
  const useful = march && (loose < 2 || placeOf(s, s.ils[march.action.to]).votes || (leader && leader[1] > votes && s.ils[march.action.to].owner === leader[0]));
  if (useful && mine.men > menCap(s, PLAYER) * 0.55 && !risk.some((t) => t.chance > 0.55)) add(58 + march.plan.chance * 16, "march", { il: names[march.action.to].name, n: Math.round(march.plan.chance * 100), who: person(s, march.action.who).name }, march.action);
  const restless = ilsOf(s, PLAYER).filter((il) => il.order < 34).sort((a, b) => a.order - b.order)[0];
  if (restless && by("tongue")) add(66 - restless.order * 0.4, "calm", { il: names[restless.id].name, n: Math.round(restless.order) }, { type: "calm", who: by("tongue").id, il: restless.id });
  const mason = by("mind");
  if (mason) {
    const spots = ilsOf(s, PLAYER).filter((il) => il.market < BUILDINGS.market.max).sort((a, b) => a.market - b.market || b.order - a.order);
    if (spots.length && mine.gold > buildCost(s, spots[0], "market", mason) + 8) add(52, "market", { il: names[spots[0].id].name, who: mason.name }, { type: "build", who: mason.id, il: spots[0].id, what: "market" });
    const camps = ilsOf(s, PLAYER).filter((il) => il.yard < BUILDINGS.yard.max).sort((a, b) => a.yard - b.yard || b.order - a.order);
    if (camps.length && mine.gold > buildCost(s, camps[0], "yard", mason) + 22) add(46, "yard", { il: names[camps[0].id].name, who: mason.name }, { type: "build", who: mason.id, il: camps[0].id, what: "yard" });
  }
  const envoy = by("tongue");
  if (envoy) {
    let offer = null;
    for (const il of s.ils) {
      if (il.owner) continue;
      const c = check(s, { type: "woo", who: envoy.id, il: il.id });
      if (c.ok && c.chance >= 0.3 && (!offer || c.chance > offer.chance)) offer = { chance: c.chance, il: il.id };
    }
    if (offer) add(50 + offer.chance * 22, "woo", { il: names[offer.il].name, who: envoy.name, n: Math.round(offer.chance * 100) }, { type: "woo", who: envoy.id, il: offer.il });
    const warm = rivals(s).filter((h) => bond(s, PLAYER, h.id).score >= 15 && !bond(s, PLAYER, h.id).status && !bound(s, PLAYER, h.id)).sort((a, b) => ownVotes(s, b.id) - ownVotes(s, a.id))[0];
    if (warm) add(54, "ally", { house: warm.name, who: envoy.name }, { type: "envoy", who: envoy.id, house: warm.id, what: "ally" });
    const weak = rivals(s).filter((h) => !h.liege && check(s, { type: "envoy", who: envoy.id, house: h.id, what: "vassal" }).chance > 0.38)[0];
    if (weak) add(64, "vassal", { house: weak.name, who: envoy.name, n: ownVotes(s, weak.id) }, { type: "envoy", who: envoy.id, house: weak.id, what: "vassal" });
    const near = neighboursOf(s, PLAYER).map((id) => s.houses[id]).filter((h) => !bound(s, PLAYER, h.id) && bond(s, PLAYER, h.id).status !== "war" && bond(s, PLAYER, h.id).score < 15).sort((a, b) => b.men - a.men)[0];
    if (near && mine.gold > 30) add(36, "gift", { house: near.name, who: envoy.name }, { type: "envoy", who: envoy.id, house: near.id, what: "gift" });
  }
  const pupil = householdOf(s).filter((k) => !isAdult(s, k) && ageOf(s, k) >= 5 && k.taught !== s.year).sort((a, b) => ageOf(s, b) - ageOf(s, a))[0];
  const tutor = team.filter((k) => skill(s, k, bestSkill(s, k)) >= 4).sort((a, b) => skill(s, b, bestSkill(s, b)) - skill(s, a, bestSkill(s, a)))[0];
  if (pupil && tutor) add(34, "teach", { who: tutor.name, child: pupil.name }, { type: "teach", who: tutor.id, child: pupil.id });
  return out.sort((a, b) => b.weight - a.weight).slice(0, limit);
}

/* ---- saves ---- */
export function validateState(s) {
  const errors = [];
  const need = (ok, message) => {
    if (!ok && errors.length < 20) errors.push(message);
  };
  try {
    const num = (v, a, b) => typeof v === "number" && Number.isFinite(v) && v >= a && v <= b;
    const str = (v, max = 60) => typeof v === "string" && v.length > 0 && v.length <= max;
    need(s && s.schemaVersion === SCHEMA_VERSION && s.world === WORLD_VERSION, "version");
    need(str(s.seed, 48) && num(s.rng, 0, 4294967295) && num(s.year, 1, 5000) && Object.hasOwn(DIFFICULTY, s.difficulty), "header");
    need(Array.isArray(s.ils) && s.ils.length === IL_COUNT, "ils");
    const houses = s.houses,
      people = s.people;
    need(houses && houses[PLAYER] && Object.keys(houses).length <= 40, "houses");
    for (const [id, h] of Object.entries(houses)) {
      need(h.id === id && str(h.name) && /^#[0-9a-f]{6}$/i.test(h.color) && Object.hasOwn(TAMGAS, h.tamga) && typeof h.alive === "boolean", `house ${id}`);
      need(num(h.gold, -999, 9999) && num(h.men, 0, 20000) && num(h.prestige, 0, 999) && num(h.capital, 0, IL_COUNT - 1), `house numbers ${id}`);
      need(id === PLAYER || Object.hasOwn(ARCHETYPES, h.type), `house type ${id}`);
      need(h.liege === null || h.liege === undefined || Object.hasOwn(houses, h.liege), `liege ${id}`);
      for (const role of ["ruler", "heir", "regent"]) need(!h[role] || Object.hasOwn(people, h[role]), `${role} ${id}`);
      need(!h.alive || id === PLAYER || !!people[h.ruler], `ruler ${id}`);
      need(!h.intent || (num(h.intent.to, 0, IL_COUNT - 1) && num(h.intent.share, 0.1, 1)), `intent ${id}`);
    }
    s.ils.forEach((il, i) => need(il.id === i && (il.owner === null || houses[il.owner]?.alive) && num(il.order, 0, 100) && num(il.guard, 0, 2000) && ["market", "yard", "fort"].every((k) => Number.isInteger(il[k]) && num(il[k], 0, 3)), `il ${i}`));
    need(Object.keys(people).length <= 3000, "people");
    for (const [id, p] of Object.entries(people)) {
      need(p.id === id && str(p.name) && (p.sex === "f" || p.sex === "m") && num(p.born, -200, s.year) && num(p.died, -200, s.year) && num(p.loyal, 0, 100), `person ${id}`);
      need(SKILLS.every((k) => num(p.pot?.[k], 0, 12)) && p.genes && Object.values(p.genes).every((v) => num(v, 0, 1)), `person body ${id}`);
      need(Array.isArray(p.traits) && p.traits.length <= 12 && p.traits.every((t) => typeof t === "string" && t.length < 24), `traits ${id}`);
      for (const role of ["father", "mother", "spouse"]) need(!p[role] || Object.hasOwn(people, p[role]), `${role} of ${id}`);
    }
    for (const [key, b] of Object.entries(s.bonds)) need(key.split("|").every((h) => Object.hasOwn(houses, h)) && num(b.score, -100, 100) && [null, "ally", "truce", "war"].includes(b.status), `bond ${key}`);
    need(Array.isArray(s.traditions) && s.traditions.every((t) => Object.hasOwn(TRADITIONS, t)), "traditions");
    need(Array.isArray(s.pending) && s.pending.length <= 8 && s.pending.every((e) => Object.hasOwn(EVENTS, e.id) && e.ctx && typeof e.ctx === "object"), "pending");
    for (const list of ["news", "saga", "battles", "history"]) need(Array.isArray(s[list]) && s[list].length <= 5200, list);
    for (const h of s.history) need(num(h.y, 1, s.year) && (h.o === undefined || (typeof h.o === "string" && /^[.0-9a-zA-Z]+$/.test(h.o) && h.o.length === IL_COUNT)) && (!h.r || Object.hasOwn(people, h.r)), "history row");
    for (const row of [...s.news, ...s.saga]) need(str(row.key, 60) && row.params && Object.values(row.params).every((v) => v === undefined || v === null || typeof v === "number" || (typeof v === "string" && v.length <= 60)), "story");
    need(s.call === null || (Object.hasOwn(houses, s.call.by) && num(s.call.ends, 1, 5000)), "call");
    need(s.result === null || ["win", "loss"].includes(s.result.type), "result");
    need(Number.isInteger(s.rank) && num(s.rank, 0, RANKS.length - 1), "rank");
    need(s.quests && Object.values(s.quests).every((v) => num(v, 0, 5000)), "quests");
    need(s.stats && Object.values(s.stats).every((v) => num(v, 0, 1e6)), "stats");
    // A save can come from anybody: no text in it may carry markup into the page.
    need(!/[<>&`]|\\"/.test(JSON.stringify(s)), "text");
  } catch (error) {
    errors.push(String(error?.message || error));
  }
  return { ok: errors.length === 0, errors };
}
