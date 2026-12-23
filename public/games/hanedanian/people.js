// Births, marriages, tempers, deaths and the throne.
import { stream } from "./world.js";
import { randomGenes, childGenes } from "./portrait.js";
import { SKILLS, TRAITS, BIRTH_TRAITS, OPPOSITES, TRADITIONS, MALE, FEMALE, ADULT, mortality } from "./rules.js";
import {
  PLAYER, rand, chance, int, pick, shuffled, clamp, person, ageOf, isAdult, householdOf, adultsOf, kin, skill, traitSum, traitProduct, traditions, headOf, spouseOf, rivals, ilsOf, bond,
  setBond, addScore, shield, news, chronicle, gainPrestige, gainGold, shiftLoyalty, vassalsOf,
} from "./state.js";

const compatible = (traits, t) => !traits.includes(t) && !OPPOSITES.some((pair) => pair.includes(t) && pair.some((o) => o !== t && traits.includes(o)));

function freshName(s, sex, house) {
  const used = new Set(Object.values(s.people).filter((p) => p.house === house || (!p.died && p.house === PLAYER)).map((p) => p.name)),
    pool = (sex === "f" ? FEMALE : MALE).filter((n) => !used.has(n));
  if (pool.length) return pick(s, pool);
  const alive = new Set(Object.values(s.people).filter((p) => !p.died).map((p) => p.name));
  const again = (sex === "f" ? FEMALE : MALE).filter((n) => !alive.has(n));
  return pick(s, again.length ? again : sex === "f" ? FEMALE : MALE);
}

export function addPerson(s, data) {
  const id = `k${s.nextId++}`,
    sex = data.sex || (rand(s) < 0.5 ? "f" : "m"),
    house = data.house || PLAYER;
  s.people[id] = {
    id,
    name: data.name || freshName(s, sex, house),
    sex,
    house,
    born: data.born ?? s.year,
    died: 0,
    cause: null,
    father: data.father || null,
    mother: data.mother || null,
    spouse: null,
    blood: data.blood !== false,
    genes: data.genes || randomGenes(() => rand(s)),
    pot: data.pot || Object.fromEntries(SKILLS.map((k) => [k, int(s, 2, 6)])),
    learn: {},
    traits: data.traits || [],
    loyal: data.loyal ?? 62,
    at: "home",
    busy: 0,
    idle: 0,
    from: data.from || null,
  };
  return s.people[id];
}

/** A believable age for somebody's child: the parent was at least seventeen. Null when there cannot be one. */
export function childYears(s, parent, low, high) {
  const most = Math.min(high, ageOf(s, parent) - 17);
  return most < low ? null : int(s, low, most);
}

export function wed(s, a, b) {
  a.spouse = b.id;
  b.spouse = a.id;
}

/** How close someone is to the head of the house: 1 child, 2 sibling or parent, 4 cousin. */
export function closeness(s, p) {
  const head = person(s, s.houses[PLAYER].ruler);
  if (!head || p.id === head.id) return 0;
  if (p.id === head.spouse) return 1;
  const near = (q) => {
    if (!q) return 9;
    if (q.father === head.id || q.mother === head.id) return 1;
    if (head.father === q.id || head.mother === q.id) return 2;
    if ((q.father && q.father === head.father) || (q.mother && q.mother === head.mother)) return 2;
    for (const up of [q.father, q.mother]) {
      const parent = person(s, up);
      if (!parent) continue;
      if (parent.father === head.id || parent.mother === head.id) return 2;
      if ((parent.father && parent.father === head.father) || (parent.mother && parent.mother === head.mother)) return 3;
    }
    return 4;
  };
  return p.blood ? near(p) : Math.min(9, near(person(s, p.spouse)) + 0.5);
}

/** Blood members who could follow the head, best claim first. */
export function heirsInLine(s) {
  const head = s.houses[PLAYER].ruler;
  return kin(s)
    .filter((p) => p.blood && p.id !== head && p.at === "home")
    .sort((a, b) => closeness(s, a) - closeness(s, b) || a.born - b.born || a.id.localeCompare(b.id));
}
export function heirOf(s) {
  const named = person(s, s.houses[PLAYER].heir);
  if (named && !named.died && named.at === "home" && named.blood && named.id !== s.houses[PLAYER].ruler) return named;
  return heirsInLine(s)[0] || null;
}

/* ---- matches ---- */
export const canMarry = (s, p) => !!p && !p.died && p.at === "home" && isAdult(s, p) && !spouseOf(s, p) && ageOf(s, p) < 60;

/** This year's candidates for one person. Reading them never moves the saved random stream. */
export function matchesFor(s, p) {
  if (!canMarry(s, p)) return [];
  const random = stream(`${s.seed}:${s.year}:${p.id}:match`),
    age = ageOf(s, p),
    out = [];
  const roll = (a, b) => a + Math.floor(random() * (b - a + 1));
  const used = new Set(Object.values(s.people).filter((q) => q.house === PLAYER).map((q) => q.name));
  const build = (key, house, strong) => {
    const sex = p.sex === "f" ? "m" : "f",
      names = (sex === "f" ? FEMALE : MALE).filter((n) => !used.has(n) && !out.some((o) => o.name === n));
    const pot = Object.fromEntries(SKILLS.map((k) => [k, roll(1, 5)])),
      star = SKILLS[Math.floor(random() * 4)];
    pot[star] = strong ? roll(6, 8) : roll(4, 7);
    const traits = [];
    for (let i = 0; i < 2; i++) {
      const t = BIRTH_TRAITS[Math.floor(random() * BIRTH_TRAITS.length)];
      if (compatible(traits, t) && (i === 0 || random() < 0.5)) traits.push(t);
    }
    const lord = house ? person(s, s.houses[house].ruler) : null;
    const genes = lord ? childGenes(lord.genes, randomGenes(random), random) : randomGenes(random);
    out.push({
      key,
      house,
      sex,
      name: names.length ? names[Math.floor(random() * names.length)] : sex === "f" ? "Aypare" : "Kutluk",
      age: clamp(age + roll(-4, 4), ADULT, 48),
      pot,
      traits,
      genes,
      gold: house ? roll(8, 22) : 0,
    });
  };
  for (const h of rivals(s)) {
    const link = bond(s, PLAYER, h.id);
    if (link.status === "war" || link.score < -30 || random() > (link.score > 20 ? 0.9 : 0.62)) continue;
    build(h.id, h.id, false);
  }
  const houses = out.sort((a, b) => ilsOf(s, b.house).length - ilsOf(s, a.house).length).slice(0, 4);
  out.length = 0;
  out.push(...houses);
  build("oba1", null, true);
  build("oba2", null, true);
  return out;
}

export function performWedding(s, p, match, leave) {
  const other = match.house ? s.houses[match.house] : null;
  if (leave) {
    p.at = "away";
    p.house = PLAYER;
    p.gone = { house: match.house, year: s.year };
    gainPrestige(s, PLAYER, 8);
    gainGold(s, PLAYER, match.gold + 10);
    addScore(s, PLAYER, match.house, 38);
    if (bond(s, PLAYER, match.house).score >= 0) setBond(s, PLAYER, match.house, { status: "ally", until: 0 });
    if (s.houses[PLAYER].heir === p.id) s.houses[PLAYER].heir = null;
    news(s, "wedAway", { who: p.name, house: other.name }, { tone: "good", who: p.id, house: match.house });
    chronicle(s, "wedAway", { who: p.name, house: other.name });
    return;
  }
  const mate = addPerson(s, {
    name: match.name, sex: match.sex, born: s.year - match.age, genes: match.genes, pot: match.pot, traits: [...match.traits], blood: false, loyal: 64 + (match.house ? 0 : 6), from: match.house,
  });
  wed(s, p, mate);
  shiftLoyalty(s, p, 10);
  if (other) {
    addScore(s, PLAYER, match.house, 22);
    gainGold(s, PLAYER, match.gold);
    if (bond(s, PLAYER, match.house).score >= 20) setBond(s, PLAYER, match.house, { status: "ally", until: 0 });
    gainPrestige(s, PLAYER, 5);
  }
  news(s, other ? "wedHouse" : "wedLocal", { who: p.name, mate: mate.name, house: other?.name }, { tone: "good", who: mate.id });
  chronicle(s, other ? "wedHouse" : "wedLocal", { who: p.name, mate: mate.name, house: other?.name });
}

/* ---- death and the throne ---- */
function epithetOf(s, ruler) {
  const d = ruler.deeds || {},
    years = (ruler.died || s.year) - (ruler.crowned || ruler.born);
  if (ruler.traits.includes("kardes_katili")) return "katil";
  if ((d.taken || 0) >= 7) return "fatih";
  if ((d.built || 0) >= 9) return "imarci";
  if ((d.pacts || 0) >= 5) return "sulh";
  if ((d.taken || 0) >= 4) return "yigit";
  if (years <= 5) return "kisa";
  if (years >= 32) return "ulu";
  if (ruler.traits.includes("zalim")) return "zalim";
  if (ruler.traits.includes("adil")) return "adil";
  if (ruler.traits.includes("bilge") || ruler.traits.includes("zeki")) return "bilge";
  if ((d.lost || 0) >= 3) return "bahtsiz";
  return "sade";
}

export function kill(s, p, cause, params = {}) {
  if (!p || p.died) return;
  p.died = s.year;
  p.cause = cause;
  const house = s.houses[p.house];
  if (p.house === PLAYER) {
    const age = p.died - p.born,
      tone = p.id === house.ruler || age < 60 ? "bad" : "plain";
    news(s, `died.${cause}`, { who: p.name, age, ...params }, { tone, who: p.id, big: p.id === house.ruler });
    if (p.id !== house.ruler && (age >= 5 || p.blood)) chronicle(s, `died.${cause}`, { who: p.name, age, ...params });
    if (p.id === house.heir) house.heir = null;
    if (p.id === house.regent) house.regent = regentFor(s)?.id || null;
    if (p.id === house.ruler) succeed(s, p);
  } else if (p.id === house?.ruler) rivalSuccession(s, house, p);
  else if (house && p.id === house.heir) house.heir = null;
}

function regentFor(s) {
  const list = adultsOf(s).filter((p) => p.id !== s.houses[PLAYER].ruler);
  if (!list.length) return null;
  const child = person(s, s.houses[PLAYER].ruler);
  const mother = list.find((p) => p.id === child?.mother || p.id === child?.father);
  const wise = list.reduce((a, b) => (skill(s, b, "mind") + skill(s, b, "tongue") > skill(s, a, "mind") + skill(s, a, "tongue") ? b : a));
  return mother && skill(s, mother, "mind") >= 3 ? mother : wise;
}

function succeed(s, old) {
  const house = s.houses[PLAYER],
    next = heirOf(s);
  old.epithet = epithetOf(s, old);
  house.ruler = null;
  if (!next) return; // endCheck names the end of the blood line.
  const wasNamed = house.heir === next.id;
  house.ruler = next.id;
  house.heir = null;
  house.regent = null;
  next.crowned = s.year;
  next.deeds = {};
  next.loyal = 100;
  s.stats.rulers++;
  chronicle(s, "crowned", { who: next.name, old: old.name, epithet: old.epithet, years: s.year - (old.crowned || s.year), age: ageOf(s, next) });
  news(s, "crowned", { who: next.name, old: old.name, age: ageOf(s, next) }, { tone: "plain", who: next.id, big: true });
  if (!isAdult(s, next)) {
    const regent = regentFor(s);
    house.regent = regent?.id || null;
    if (regent) news(s, "regent", { who: regent.name, child: next.name }, { who: regent.id });
  }
  for (const il of ilsOf(s, PLAYER)) il.order = clamp(il.order - 7, 0, 100);
  for (const v of vassalsOf(s, PLAYER)) if (bond(s, PLAYER, v.id).score < 35 && chance(s, 0.4)) {
    v.liege = null;
    news(s, "vassalLeft", { house: v.name }, { tone: "bad", house: v.id });
  }
  // Those who feel passed over or were never loyal may want the seat themselves.
  const elder = heirsInLine(s).filter((p) => isAdult(s, p) && p.id !== next.id);
  for (const p of elder) if (closeness(s, p) <= 2 && p.born < next.born && wasNamed) shiftLoyalty(s, p, -18);
  // An heir the whole house has already sworn to meets fewer rivals.
  const calm = wasNamed ? 12 : 0;
  const claimants = elder.filter((p) => p.loyal < 38 - calm || (p.traits.includes("hirsli") && p.loyal < 52 - calm)).sort((a, b) => skill(s, b, "war") + (100 - b.loyal) / 12 - skill(s, a, "war") - (100 - a.loyal) / 12);
  const queue = [];
  if (claimants.length) queue.push({ id: "taht", ctx: { a: claimants[0].id, b: next.id } });
  queue.push({ id: "tore", ctx: { a: next.id }, options: traditionOffer(s) });
  s.pending.unshift(...queue);
}

function traditionOffer(s) {
  return shuffled(s, Object.keys(TRADITIONS).filter((t) => !s.traditions.includes(t))).slice(0, 3);
}

/** The next in line of a rival house: a child of the lord, or a small brother or sister of a very young one. */
function rivalHeir(s, house, lord, oldest) {
  const age = childYears(s, lord, 0, oldest);
  return addPerson(s, { house: house.id, born: s.year - (age ?? int(s, 1, Math.max(1, ageOf(s, lord) - 1))), genes: childGenes(lord.genes, randomGenes(() => rand(s)), () => rand(s)), father: age === null ? null : lord.id, traits: [pick(s, BIRTH_TRAITS)] });
}

function rivalSuccession(s, house, old) {
  let next = person(s, house.heir);
  if (!next || next.died) {
    // A grown child if there can be one, otherwise a younger relative of the dead lord.
    const age = childYears(s, old, 18, 34);
    next = addPerson(s, { house: house.id, born: s.year - (age ?? int(s, 18, 30)), genes: childGenes(old.genes, randomGenes(() => rand(s)), () => rand(s)), father: age === null ? null : old.id, traits: [pick(s, BIRTH_TRAITS)] });
  }
  house.ruler = next.id;
  next.crowned = s.year;
  house.heir = rivalHeir(s, house, next, 14).id;
  if (house.liege && chance(s, 0.3)) house.liege = null;
  const quarrel = chance(s, 0.28);
  if (quarrel) {
    house.men = Math.round(house.men * 0.62);
    for (const il of ilsOf(s, house.id)) il.order = clamp(il.order - 16, 5, 100);
  }
  if (bond(s, PLAYER, house.id).status !== null || shield(s, PLAYER, house.id) === null)
    news(s, quarrel ? "rivalQuarrel" : "rivalCrowned", { house: house.name, old: old.name, who: next.name }, { house: house.id, tone: quarrel ? "good" : "plain" });
}

/* ---- the yearly round for people ---- */
export function healthRisk(s, p) {
  return mortality(ageOf(s, p)) * traitProduct(p, "health");
}

function tempers(s, p) {
  const age = ageOf(s, p),
    parents = [person(s, p.father), person(s, p.mother)].filter(Boolean);
  const inherit = shuffled(s, parents.flatMap((q) => q.traits).filter((t) => BIRTH_TRAITS.includes(t)));
  let t = inherit.length && chance(s, 0.42) ? inherit[0] : pick(s, BIRTH_TRAITS);
  if (!compatible(p.traits, t)) t = shuffled(s, BIRTH_TRAITS).find((k) => compatible(p.traits, k));
  if (!t) return;
  p.traits.push(t);
  if (TRAITS[t].loyal) shiftLoyalty(s, p, TRAITS[t].loyal);
  news(s, age < 12 ? "temperChild" : "temperGrown", { who: p.name, trait: t }, { who: p.id });
}

export function peopleYear(s) {
  const house = s.houses[PLAYER];
  // Rival heads grow old as well.
  for (const h of rivals(s)) {
    const lord = person(s, h.ruler);
    if (lord && chance(s, mortality(ageOf(s, lord)) * 1.05)) kill(s, lord, "age");
    const heir = person(s, h.heir);
    if (heir && !heir.died && chance(s, mortality(ageOf(s, heir)))) {
      heir.died = s.year;
      h.heir = null;
    }
    if (!h.heir) h.heir = rivalHeir(s, h, person(s, h.ruler), 10).id;
  }
  // So does everybody who left with a new branch or outlived a fallen house.
  const leading = new Set(rivals(s).flatMap((h) => [h.ruler, h.heir]));
  for (const p of Object.values(s.people)) if (!p.died && p.house !== PLAYER && !leading.has(p.id) && chance(s, mortality(ageOf(s, p)))) Object.assign(p, { died: s.year, cause: "age" });
  for (const p of kin(s)) {
    if (p.died) continue;
    const age = ageOf(s, p);
    if (p.at === "away") {
      if (chance(s, healthRisk(s, p))) {
        p.died = s.year;
        p.cause = "age";
        news(s, "diedAway", { who: p.name, house: s.houses[p.gone?.house]?.name || "" }, { who: p.id });
      }
      continue;
    }
    if (age === 7 || (age === ADULT && chance(s, 0.62))) tempers(s, p);
    if (age === ADULT) news(s, "grown", { who: p.name }, { tone: "good", who: p.id });
    if (age === 52 && !p.traits.includes("bilge") && skill(s, p, "mind") + skill(s, p, "tongue") >= 9) {
      p.traits.push("bilge");
      news(s, "temperGrown", { who: p.name, trait: "bilge" }, { who: p.id });
    }
    if (p.traits.includes("yarali") && chance(s, 0.34)) {
      p.traits = p.traits.filter((t) => t !== "yarali");
      if (!p.traits.includes("yarali_iz")) p.traits.push("yarali_iz");
      news(s, "healed", { who: p.name }, { tone: "good", who: p.id });
    }
    if (chance(s, healthRisk(s, p))) kill(s, p, age < 14 ? "fever" : age < 55 ? pick(s, ["fever", "fall", "heart"]) : "age");
  }
  loyaltyYear(s);
  births(s);
  // A regent steps down when the child comes of age.
  const ruler = person(s, house.ruler);
  if (house.regent && ruler && isAdult(s, ruler)) {
    news(s, "regencyOver", { who: ruler.name, regent: person(s, house.regent)?.name }, { tone: "good", who: ruler.id });
    house.regent = null;
  }
  branchOff(s);
}

function loyaltyYear(s) {
  const head = headOf(s),
    heir = heirOf(s),
    warmth = traitSum(head, "kin") + traditions(s, "kin");
  for (const p of adultsOf(s)) {
    if (p.id === s.houses[PLAYER].ruler) continue;
    p.idle = p.busy === s.year - 1 ? 0 : (p.idle || 0) + 1;
    const elderPassed = heir && p.blood && p.id !== heir.id && s.houses[PLAYER].heir === heir.id && closeness(s, p) <= 1 && p.born < heir.born;
    const goal = clamp(
      60 + p.traits.reduce((n, t) => n + (TRAITS[t]?.loyal || 0), 0) + warmth + (heir?.id === p.id ? 26 : 0) + (spouseOf(s, p) ? 5 : ageOf(s, p) > 24 ? -6 : 0) - (elderPassed ? 26 : 0) - (p.idle >= 3 ? 9 : 0) - (p.grudge && p.grudge >= s.year ? 18 : 0) + (p.id === person(s, s.houses[PLAYER].ruler)?.spouse ? 18 : 0),
      2,
      98,
    );
    shiftLoyalty(s, p, clamp((goal - p.loyal) * 0.24, -9, 9) || Math.sign(goal - p.loyal));
  }
}

export function birthChance(s, woman) {
  const man = spouseOf(s, woman),
    age = ageOf(s, woman);
  if (!man || man.at !== "home" || age < 17 || age > 43 || ageOf(s, man) > 68) return 0;
  const children = Object.values(s.people).filter((p) => p.mother === woman.id && !p.died).length,
    near = Math.min(closeness(s, woman), closeness(s, man));
  let p = [0.36, 0.27, 0.19, 0.1, 0.05][Math.min(4, children)];
  if (age > 34) p *= 0.6;
  // The main line grows; side branches stay small.
  if (woman.id !== s.houses[PLAYER].ruler && man.id !== s.houses[PLAYER].ruler) p *= near >= 3 ? 0.18 : near >= 2 ? 0.34 : 0.6;
  return p * traitProduct(woman, "birth") * traitProduct(man, "birth") * (s.traditions.includes("bereket") ? TRADITIONS.bereket.birth : 1);
}

export function newborn(s, mother, father) {
  const pot = Object.fromEntries(SKILLS.map((k) => [k, clamp(Math.round((mother.pot[k] + father.pot[k]) / 2 + (rand(s) - 0.44) * 5.4), 1, 9)]));
  return addPerson(s, { born: s.year, mother: mother.id, father: father.id, genes: childGenes(mother.genes, father.genes, () => rand(s)), pot, loyal: 66, blood: true });
}

function births(s) {
  for (const woman of householdOf(s).filter((p) => p.sex === "f")) {
    if (!chance(s, birthChance(s, woman))) continue;
    const man = spouseOf(s, woman),
      twins = chance(s, 0.03),
      first = newborn(s, woman, man);
    if (twins) {
      const second = newborn(s, woman, man);
      news(s, "twins", { mother: woman.name, father: man.name, who: first.name, other: second.name }, { tone: "good", who: first.id });
      chronicle(s, "twins", { mother: woman.name, father: man.name, who: first.name, other: second.name });
    } else {
      news(s, "born", { mother: woman.name, father: man.name, who: first.name, sex: first.sex }, { tone: "good", who: first.id });
      chronicle(s, "born", { mother: woman.name, father: man.name, who: first.name, sex: first.sex });
    }
    s.stats.births++;
  }
}

/** More than eight grown people under one roof: the farthest branch lights a hearth of its own. */
export const HOUSE_LIMIT = 8;
function branchOff(s) {
  if (adultsOf(s).length <= HOUSE_LIMIT) return;
  const heir = heirOf(s)?.id,
    crowd = adultsOf(s)
      .filter((p) => p.blood && p.id !== heir && p.id !== s.houses[PLAYER].regent && closeness(s, p) >= 2 && ageOf(s, p) >= 20)
      .sort((a, b) => closeness(s, b) - closeness(s, a) || (spouseOf(s, b) ? 1 : 0) - (spouseOf(s, a) ? 1 : 0) || a.loyal - b.loyal);
  if (!crowd.length) return;
  const p = crowd[0],
    mate = spouseOf(s, p);
  const leave = [p, ...(mate ? [mate] : []), ...Object.values(s.people).filter((q) => !q.died && q.at === "home" && !isAdult(s, q) && (q.father === p.id || q.mother === p.id))];
  for (const q of leave) {
    q.at = "branch";
    q.gone = { house: null, year: s.year };
  }
  news(s, "branch", { who: p.name }, { who: p.id });
  chronicle(s, "branch", { who: p.name });
}
