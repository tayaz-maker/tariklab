// Plays whole HANEDANIAN campaigns through the same commands a player has and
// reports length, wins and losses. No free resources, no hidden information.
//   SEEDS=20 node scripts/hanedanian-campaign-probe.mjs
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createGame, dispatch, advise, optionsOf, validateState, free, tally, threats, standings, bestMarch, PLAYER, LAST_YEAR } from '../public/games/hanedanian/engine.js';
import { ilsOf, livingHouses, person, rivals, bond, skill, menCap } from '../public/games/hanedanian/state.js';
import { stream } from '../public/games/hanedanian/world.js';

const worth = { gold: 1, men: 0.35, menShare: 60, prestige: 0.9, loyal: 0.3, loyalAll: 1.1, order: 0.5, orderAll: 1.6, score: 0.35, scoreAll: 1.4, skill: 7, trait: -14, die: -45, truce: 1.5, ally: 16, pledge: 26, build: 14, guard: -0.1, wedLocal: 10, wedHouse: 18, wedAway: 6, elope: -22, exile: -12, defect: -26, hostage: -14, captive: -24, free: 26, stranger: 16, foster: 14, loseIl: -40, usurp: -30, cadet: -14, tradition: 20 };
export function valueOf(rows = []) {
  let sum = 0;
  for (const [key, ...rest] of rows) {
    const n = rest.findLast((v) => typeof v === 'number');
    sum += (worth[key] ?? 0) * (['trait', 'die', 'ally', 'elope', 'exile', 'defect', 'hostage', 'captive', 'free', 'stranger', 'foster', 'loseIl', 'usurp', 'wedLocal', 'wedHouse', 'wedAway', 'tradition', 'pledge', 'cadet'].includes(key) ? 1 : n ?? 1);
  }
  return sum;
}
const optionValue = (o) => (o.roll ? o.roll.p * valueOf(o.roll.good) + (1 - o.roll.p) * valueOf(o.roll.bad) : valueOf(o.fx));

export function playYear(s, policy, random, log) {
  const act = (action) => {
    const out = dispatch(s, action);
    if (out.ok) log.orders++;
    else log.refused++;
    log.seen?.(out);
    return out.ok;
  };
  while (s.pending.length && !s.result) {
    const list = optionsOf(s, s.pending[0]).filter((o) => o.ok);
    if (!list.length) throw new Error(`no open choice in ${s.pending[0].id}`);
    const o = policy === 'random' || policy === 'passive' || (policy === 'human' && random() < 0.6) ? list[Math.floor(random() * list.length)] : list.reduce((a, b) => (optionValue(b) > optionValue(a) ? b : a));
    const out = dispatch(s, { type: 'choose', option: o.id });
    if (!out.ok) throw new Error(`choice refused: ${out.reason}`);
    log.choices++;
  }
  if (policy === 'council' || policy === 'dove') {
    for (let i = 0; i < 14 && !s.result && !s.pending.length; i++) {
      const next = advise(s, 12).find((a) => a.action && !(policy === 'dove' && a.action.type === 'war'));
      if (!next || !act(next.action)) break;
    }
  } else if (policy === 'human') {
    // Someone who reads half the advice, forgets things and follows a whim.
    for (let i = 0; i < 4 && !s.result && !s.pending.length; i++) {
      if (random() < 0.2) continue;
      const list = advise(s, 7).filter((a) => a.action);
      if (!list.length || !act(list[Math.floor(random() * random() * list.length)].action)) break;
    }
  } else if (policy === 'sword') {
    for (let i = 0; i < 8 && !s.result && !s.pending.length; i++) {
      const march = bestMarch(s);
      if (march && s.houses[PLAYER].men > menCap(s, PLAYER) * 0.4) { if (!act(march.action)) break; continue; }
      const next = advise(s, 12).find((a) => a.action && ['marry', 'calm', 'yard', 'hire', 'call'].includes(a.key));
      if (!next || !act(next.action)) break;
    }
  } else if (policy === 'random') {
    for (const p of free(s)) {
      const mine = ilsOf(s, PLAYER), any = (l) => l[Math.floor(random() * l.length)];
      const foes = rivals(s);
      const action = any([
        { type: 'war', who: p.id, to: Math.floor(random() * 42), share: any([0.25, 0.5, 0.75, 1]), raid: random() < 0.3 },
        { type: 'build', who: p.id, il: any(mine)?.id, what: any(['market', 'yard', 'fort']) },
        { type: 'calm', who: p.id, il: any(mine)?.id },
        { type: 'envoy', who: p.id, house: any(foes)?.id, what: any(['gift', 'ally', 'peace', 'vassal', 'break']) },
        { type: 'plot', who: p.id, house: any(foes)?.id, what: any(['steal', 'discord', 'kill']) },
      ]);
      act(action);
      if (s.result || s.pending.length) break;
    }
  }
}

export function runCampaign(seed, { policy = 'council', difficulty = 'normal', founder = 'akinci', check = 0 } = {}) {
  const s = createGame({ seed, difficulty, founder }),
    random = stream(`${seed}:${policy}:bot`),
    log = { seed, policy, difficulty, founder, orders: 0, choices: 0, refused: 0, attacked: 0, beaten: 0, lowest: 99, peak: 0, line: [] };
  while (!s.result) {
    playYear(s, policy, random, log);
    if (s.result) break;
    if (s.pending.length) continue;
    const out = dispatch(s, { type: 'endYear' });
    if (!out.ok) throw new Error(`year refused: ${out.reason}`);
    for (const n of s.news) if (n.key.startsWith('battle.theirs.')) { log.attacked++; if (n.key.endsWith('won')) log.beaten++; }
    const mine = tally(s).totals[PLAYER] || 0;
    log.peak = Math.max(log.peak, mine);
    log.lowest = Math.min(log.lowest, ilsOf(s, PLAYER).length);
    if (s.year % 10 === 0) log.line.push(`${s.year}:${mine}/${standings(s).find(([id]) => id !== PLAYER)?.[1] ?? 0}`);
    if (check && s.year % check === 0) {
      const verdict = validateState(s);
      if (!verdict.ok) throw new Error(`${seed} year ${s.year}: ${verdict.errors.join('; ')}`);
    }
    if (s.year > LAST_YEAR + 1) throw new Error('campaign did not end');
  }
  const verdict = validateState(s);
  if (!verdict.ok) throw new Error(`${seed}: ${verdict.errors.join('; ')}`);
  const row = { ...log, result: s.result.type, how: s.result.how, year: s.result.year, votes: s.result.votes, rulers: s.stats.rulers, births: s.stats.births, taken: s.stats.taken, lost: s.stats.lost, events: s.stats.events, houses: livingHouses(s).length };
  // The finished campaign itself, kept out of the written report.
  return Object.defineProperty(row, 'state', { value: s });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const seeds = Number(process.env.SEEDS || 20),
    policies = (process.env.POLICIES || 'council,human,dove,sword,random,passive').split(','),
    level = process.env.LEVEL || 'normal',
    founders = ['akinci', 'imarci', 'hatip', 'golge'],
    rows = [];
  for (const policy of policies)
    for (let i = 0; i < seeds; i++) rows.push(runCampaign(`TL-KURULTAY-${i}`, { policy, difficulty: level, founder: founders[i % 4], check: 10 }));
  const mid = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
  const summary = {};
  for (const policy of policies) {
    const r = rows.filter((x) => x.policy === policy),
      how = {};
    for (const x of r) how[`${x.result}:${x.how}`] = (how[`${x.result}:${x.how}`] || 0) + 1;
    summary[policy] = { runs: r.length, wins: r.filter((x) => x.result === 'win').length, how, year: [Math.min(...r.map((x) => x.year)), mid(r.map((x) => x.year)), Math.max(...r.map((x) => x.year))], orders: mid(r.map((x) => x.orders)), choices: mid(r.map((x) => x.choices)), rulers: mid(r.map((x) => x.rulers)), taken: mid(r.map((x) => x.taken)), lost: mid(r.map((x) => x.lost)), peak: mid(r.map((x) => x.peak)), attacked: mid(r.map((x) => x.attacked)), beaten: mid(r.map((x) => x.beaten)) };
  }
  if (process.env.PROBE_OUTPUT) writeFileSync(process.env.PROBE_OUTPUT, JSON.stringify({ summary, rows }, null, 2));
  if (process.env.VERBOSE) for (const r of rows) console.log(r.policy, r.seed, r.founder, r.result, r.how, r.year, 'oy', r.votes, 'reis', r.rulers, 'emir', r.orders, r.line.join(' '));
  console.log(JSON.stringify(summary, null, 1));
}
export { person, bond, skill, threats };
