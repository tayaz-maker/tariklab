// Things that happen to the house. Each event says when it can come, who it is
// about, and what every choice does, as data: the screen shows the consequences
// from the same list the engine applies. All wording lives in the language files
// under ev.<id>.*.
import { SKILLS, TRADITIONS, HOUSE_EXTRA, LIT } from "./events-data.js";
import {
  PLAYER, NEEDED_VOTES, rand, chance, int, pick, clamp, land, ilsOf, person, ageOf, isAdult, householdOf, adultsOf, skill, bestSkill, headOf, spouseOf, livingHouses, rivals, bond, setBond,
  addScore, bound, shield, neighboursOf, tally, ownVotes, news, chronicle, gainPrestige, gainGold, gainMen, shiftLoyalty, kin,
} from "./state.js";
import { addPerson, kill, heirOf, canMarry, matchesFor, performWedding } from "./people.js";
import { transfer } from "./war.js";
import { randomGenes } from "./portrait.js";
import { BUILDINGS, ADULT, BIRTH_TRAITS } from "./rules.js";

const head = (s) => headOf(s);
const rulerOf = (s) => person(s, s.houses[PLAYER].ruler);
const some = (s, list) => (list.length ? pick(s, list) : null);
const relatives = (s) => adultsOf(s).filter((p) => p.id !== s.houses[PLAYER].ruler && p.blood);
const children = (s, a, b) => householdOf(s).filter((p) => p.blood && ageOf(s, p) >= a && ageOf(s, p) <= b);
const myIls = (s) => ilsOf(s, PLAYER);
const odds = (s, p, key, base, each = 0.05) => clamp(base + skill(s, p, key) * each, 0.05, 0.95);
const friends = (s, min) => rivals(s).filter((h) => bond(s, PLAYER, h.id).score >= min && bond(s, PLAYER, h.id).status !== "war");
const scale = (s) => Math.max(1, Math.round(myIls(s).length / 4));

/* ---- the literary guests (LIT) ---- */
const LIT_KEYS = Object.keys(LIT);
/** The map code turns the order in which they come, without touching the dice. */
const litTurn = (s) => [...String(s.seed)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % LIT_KEYS.length;
/** The year a guest first knocks: one every seven years from the fifth. */
export const litYear = (s, key) => 5 + 7 * ((LIT_KEYS.indexOf(key) + litTurn(s)) % LIT_KEYS.length);
export const litGuest = (s, key) => householdOf(s).find((p) => p.lit === key) || null;
const litWaiting = (s) => s.pending.some((e) => e.id.startsWith("lit_"));
/** One guest matter a year at most, and never more than two guests under the roof. */
const knocks = (key) => (s) => (s.year >= litYear(s, key) && !litWaiting(s) && rulerOf(s) && householdOf(s).filter((p) => p.lit).length < 2 ? { a: s.houses[PLAYER].ruler } : null);
const asks = (key, more) => (s) => {
  const p = litGuest(s, key),
    extra = more ? more(s) : {};
  return p && isAdult(s, p) && s.year - p.came >= 3 && !litWaiting(s) && Object.values(extra).every((v) => v !== undefined && v !== null) ? { a: p.id, ...extra } : null;
};

/**
 * w: weight, cool: years before it may return, when(s): roles or null.
 * option: { id, need: {gold|men|prestige}, fx: [...], roll: { p, good, bad } }
 */
export const EVENTS = {
  /* ---- family ---- */
  merak: {
    now: true, cool: 0,
    when: (s) => { const p = children(s, 7, 9).find((k) => !k.bent); return p && { a: p.id }; },
    options: () => SKILLS.map((k) => ({ id: k, fx: [["skill", "a", k, 2], ["bent", "a", k]] })),
  },
  delikanli: {
    w: 1, cool: 7,
    when: (s) => { const p = some(s, children(s, 14, 18)); return p && { a: p.id }; },
    options: () => [
      { id: "dinle", fx: [["loyal", "a", 14], ["prestige", -2]] },
      { id: "azarla", fx: [["loyal", "a", -12], ["skill", "a", "war", 1]] },
      { id: "gonder", roll: { p: 0.72, good: [["skill", "a", "war", 1], ["loyal", "a", 8], ["prestige", 3]], bad: [["trait", "a", "yarali"], ["loyal", "a", -4]] } },
    ],
  },
  sevda: {
    w: 1.1, cool: 9,
    when: (s) => { const p = some(s, householdOf(s).filter((k) => k.blood && canMarry(s, k) && ageOf(s, k) < 34)); return p && { a: p.id }; },
    options: () => [
      { id: "razi", fx: [["wedLocal", "a"], ["loyal", "a", 22], ["prestige", -4]] },
      { id: "yasak", roll: { p: 0.68, good: [["loyal", "a", -20]], bad: [["elope", "a"]] } },
      { id: "sinav", roll: { p: 0.55, good: [["wedLocal", "a"], ["loyal", "a", 16], ["men", 15]], bad: [["loyal", "a", -8]] } },
    ],
  },
  dusman_sevdasi: {
    w: 0.7, cool: 16,
    when: (s) => {
      const p = some(s, householdOf(s).filter((k) => k.blood && canMarry(s, k) && ageOf(s, k) < 34 && k.id !== s.houses[PLAYER].ruler)),
        h = some(s, rivals(s).filter((o) => bond(s, PLAYER, o.id).status === "war" || bond(s, PLAYER, o.id).score < -15));
      return p && h && { a: p.id, h: h.id };
    },
    options: () => [
      { id: "baris", roll: { p: 0.5, good: [["wedHouse", "a", "h"], ["truce", "h", 10], ["score", "h", 30], ["loyal", "a", 20]], bad: [["score", "h", -8], ["loyal", "a", 4]] } },
      { id: "yasak", fx: [["loyal", "a", -18]] },
      { id: "kullan", roll: { p: 0.46, good: [["gold", 24], ["score", "h", -10], ["loyal", "a", -10]], bad: [["captive", "a", "h"]] } },
    ],
  },
  kiskanclik: {
    w: 1, cool: 9,
    when: (s) => {
      const list = relatives(s).filter((p) => ageOf(s, p) < 45);
      if (list.length < 2) return null;
      const a = pick(s, list),
        b = pick(s, list.filter((p) => p !== a));
      return { a: a.id, b: b.id };
    },
    options: () => [
      { id: "birinci", fx: [["loyal", "a", 14], ["loyal", "b", -14]] },
      { id: "ikinci", fx: [["loyal", "b", 14], ["loyal", "a", -14]] },
      { id: "ikisi", need: { gold: 14 }, fx: [["gold", -14], ["loyal", "a", 7], ["loyal", "b", 7]] },
    ],
  },
  kumar: {
    w: 0.8, cool: 14,
    when: (s) => { const p = some(s, relatives(s).filter((k) => ageOf(s, k) < 40)); return p && { a: p.id }; },
    options: () => [
      { id: "ode", need: { gold: 16 }, fx: [["gold", -16], ["loyal", "a", 14]] },
      { id: "birak", fx: [["loyal", "a", -14], ["prestige", -5]] },
      { id: "calistir", fx: [["loyal", "a", -6], ["skill", "a", "mind", 1]] },
    ],
  },
  av: {
    w: 0.9, cool: 12,
    when: (s) => { const p = some(s, adultsOf(s).filter((k) => ageOf(s, k) < 56 && !k.traits.includes("yarali"))); return p && { a: p.id }; },
    options: () => [
      { id: "kovala", roll: { p: 0.62, good: [["prestige", 8], ["loyal", "a", 6]], bad: [["trait", "a", "yarali"]] } },
      { id: "birak", fx: [["loyal", "a", -3]] },
      { id: "adak", fx: [["prestige", 3], ["orderAll", 2]] },
    ],
  },
  hasta_cocuk: {
    w: 0.8, cool: 9,
    when: (s) => { const p = some(s, children(s, 1, 13)); return p && { a: p.id }; },
    options: () => [
      { id: "hekim", need: { gold: 14 }, roll: { p: 0.92, good: [["gold", -14], ["loyalAll", 3]], bad: [["gold", -14], ["die", "a", "fever"]] } },
      { id: "nine", roll: { p: 0.78, good: [["loyalAll", 2]], bad: [["die", "a", "fever"]] } },
      { id: "dua", roll: { p: 0.68, good: [["prestige", 4]], bad: [["die", "a", "fever"]] } },
    ],
  },
  kayip_kardes: {
    w: 0.55, cool: 30, once: true,
    when: (s) => (s.year > 10 && adultsOf(s).length < 8 ? { a: s.houses[PLAYER].ruler } : null),
    options: (s) => [
      { id: "bagrina_bas", roll: { p: 0.6, good: [["stranger", true]], bad: [["gold", -24], ["prestige", -4]] } },
      { id: "sina", roll: { p: odds(s, head(s), "shadow", 0.42), good: [["stranger", true], ["prestige", 3]], bad: [["prestige", -3]] } },
      { id: "kov", fx: [["prestige", -2]] },
    ],
  },
  veliaht_sinavi: {
    w: 1, cool: 16,
    when: (s) => { const p = heirOf(s); return p && isAdult(s, p) && ageOf(s, p) < 40 && !p.tested ? { a: p.id } : null; },
    options: (s, c) => {
      const p = person(s, c.a);
      return [
        { id: "kilic", roll: { p: odds(s, p, "war", 0.3, 0.07), good: [["tested", "a"], ["prestige", 10], ["men", 30], ["loyal", "a", 10]], bad: [["tested", "a"], ["trait", "a", "yarali"], ["prestige", -3]] } },
        { id: "terazi", roll: { p: odds(s, p, "mind", 0.3, 0.07), good: [["tested", "a"], ["gold", 26], ["orderAll", 4], ["loyal", "a", 10]], bad: [["tested", "a"], ["gold", -12]] } },
        { id: "soz", roll: { p: odds(s, p, "tongue", 0.3, 0.07), good: [["tested", "a"], ["scoreAll", 7], ["prestige", 5], ["loyal", "a", 10]], bad: [["tested", "a"], ["scoreAll", -4]] } },
      ];
    },
  },
  mektup: {
    w: 1, cool: 8,
    when: (s) => { const p = some(s, Object.values(s.people).filter((k) => k.house === PLAYER && !k.died && k.at === "away" && s.houses[k.gone?.house]?.alive)); return p && { a: p.id, h: p.gone.house }; },
    options: () => [
      { id: "hediye", need: { gold: 12 }, fx: [["gold", -12], ["score", "h", 18]] },
      { id: "haber", fx: [["score", "h", 5]] },
      { id: "casus", roll: { p: 0.55, good: [["gold", 18], ["score", "h", -4]], bad: [["score", "h", -24]] } },
    ],
  },
  dargin: {
    w: 1.5, cool: 7,
    when: (s) => { const p = some(s, relatives(s).filter((k) => k.loyal < 30)); return p && { a: p.id }; },
    options: (s) => [
      { id: "konus", roll: { p: odds(s, head(s), "tongue", 0.35), good: [["loyal", "a", 24]], bad: [["loyal", "a", -6]] } },
      { id: "altin", need: { gold: 18 }, fx: [["gold", -18], ["loyal", "a", 20]] },
      { id: "surgun", fx: [["exile", "a"], ["loyalAll", -4]] },
    ],
  },
  kacis: {
    w: 1.4, cool: 10,
    when: (s) => {
      const p = some(s, relatives(s).filter((k) => k.loyal < 16)),
        h = some(s, rivals(s).filter((o) => !bound(s, PLAYER, o.id) && bond(s, PLAYER, o.id).score < 20));
      return p && h && { a: p.id, h: h.id };
    },
    options: (s) => [
      { id: "yakala", roll: { p: odds(s, head(s), "shadow", 0.34), good: [["loyal", "a", 10], ["prestige", 2]], bad: [["defect", "a", "h"]] } },
      { id: "birak", fx: [["defect", "a", "h"], ["loyalAll", 3]] },
    ],
  },
  vasiyet: {
    now: true, cool: 40,
    when: (s) => { const p = rulerOf(s); return p && ageOf(s, p) >= 64 && !p.willed ? { a: p.id } : null; },
    options: (s) => [
      { id: "aile", fx: [["willed", "a"], ["loyalAll", 14]] },
      { id: "toprak", fx: [["willed", "a"], ["orderAll", 10]] },
      { id: "hazine", fx: [["willed", "a"], ["gold", 18 + scale(s) * 8]] },
      { id: "yemin", fx: [["willed", "a"], ["prestige", 14]] },
    ],
  },
  kuma_dedikodusu: {
    w: 0.6, cool: 18,
    when: (s) => { const r = rulerOf(s), m = spouseOf(s, r); return r && m && isAdult(s, r) && ageOf(s, r) < 60 ? { a: r.id, b: m.id } : null; },
    options: (s) => [
      { id: "yalan", roll: { p: odds(s, rulerOf(s), "tongue", 0.4), good: [["loyal", "b", 6]], bad: [["loyal", "b", -20], ["prestige", -4]] } },
      { id: "ozur", need: { gold: 10 }, fx: [["gold", -10], ["loyal", "b", 12]] },
      { id: "dedikoducu", fx: [["orderAll", -2], ["prestige", 2]] },
    ],
  },
  beste: {
    w: 0.7, cool: 18,
    when: (s) => { const r = rulerOf(s); return r && isAdult(s, r) && s.year > 6 ? { a: r.id } : null; },
    options: () => [
      { id: "kahraman", need: { gold: 10 }, fx: [["gold", -10], ["prestige", 13]] },
      { id: "gercek", fx: [["prestige", 5], ["orderAll", 3]] },
      { id: "sustur", fx: [["prestige", -4], ["loyalAll", -2]] },
    ],
  },
  cirit: {
    w: 0.9, cool: 11,
    when: (s) => { const p = adultsOf(s).filter((k) => k.at === "home").sort((a, b) => skill(s, b, "war") - skill(s, a, "war"))[0], h = some(s, rivals(s)); return p && h && { a: p.id, h: h.id }; },
    options: (s, c) => [
      { id: "katil", roll: { p: odds(s, person(s, c.a), "war", 0.18, 0.07), good: [["prestige", 11], ["score", "h", 6], ["loyal", "a", 6]], bad: [["trait", "a", "yarali"], ["prestige", -2]] } },
      { id: "bahis", need: { gold: 12 }, roll: { p: 0.48, good: [["gold", 22]], bad: [["gold", -12]] } },
      { id: "izle", fx: [["score", "h", 6]] },
    ],
  },
  yetim: {
    w: 0.6, cool: 28,
    when: (s) => { const r = rulerOf(s); return r && isAdult(s, r) && householdOf(s).filter((k) => ageOf(s, k) < ADULT).length < 3 ? { a: r.id } : null; },
    options: () => [
      { id: "evlat", need: { gold: 6 }, fx: [["gold", -6], ["foster", true], ["prestige", 4]] },
      { id: "birine_ver", fx: [["orderAll", 2]] },
      { id: "yoluna", fx: [["prestige", -3]] },
    ],
  },
  /* ---- the land ---- */
  kitlik: {
    w: 1, cool: 13,
    when: (s) => ({ il: some(s, myIls(s))?.id }),
    options: (s) => [
      { id: "ambar", need: { gold: 8 + scale(s) * 7 }, fx: [["gold", -(8 + scale(s) * 7)], ["orderAll", 5], ["prestige", 4]] },
      { id: "pay", fx: [["orderAll", -5], ["men", -14 * scale(s)]] },
      { id: "sabir", fx: [["orderAll", -12]] },
    ],
  },
  bereket: {
    w: 1, cool: 12,
    when: (s) => ({ il: some(s, myIls(s))?.id }),
    options: (s) => [
      { id: "solen", fx: [["orderAll", 9], ["loyalAll", 5]] },
      { id: "sat", fx: [["gold", 14 + scale(s) * 8]] },
      { id: "asker", fx: [["men", 30 * scale(s)]] },
    ],
  },
  salgin: {
    w: 0.7, cool: 18,
    when: (s) => { const il = some(s, myIls(s)), p = some(s, householdOf(s).filter((k) => k.id !== s.houses[PLAYER].ruler)); return il && p && { il: il.id, a: p.id }; },
    options: (s) => [
      { id: "kapat", fx: [["gold", -(8 + scale(s) * 5)], ["orderAll", -4]] },
      { id: "hekimler", need: { gold: 16 + scale(s) * 6 }, roll: { p: 0.86, good: [["gold", -(16 + scale(s) * 6)], ["prestige", 8]], bad: [["gold", -(16 + scale(s) * 6)], ["die", "a", "plague"]] } },
      { id: "bekle", roll: { p: 0.52, good: [["orderAll", -5], ["men", -16 * scale(s)]], bad: [["die", "a", "plague"], ["men", -26 * scale(s)], ["orderAll", -8]] } },
    ],
  },
  yangin: {
    w: 0.8, cool: 13,
    when: (s) => { const il = some(s, myIls(s).filter((k) => k.market > 0)); return il && { il: il.id }; },
    options: () => [
      { id: "onar", need: { gold: 16 }, fx: [["gold", -16], ["order", "il", 6]] },
      { id: "kul", fx: [["build", "il", "market", -1], ["order", "il", -8]] },
      { id: "esnaf", roll: { p: 0.5, good: [["order", "il", -4]], bad: [["build", "il", "market", -1], ["order", "il", -16]] } },
    ],
  },
  maden: {
    w: 0.6, cool: 24,
    when: (s) => { const il = some(s, myIls(s).filter((k) => ["dag", "bozkir"].includes(land(s)[k.id].terrain) && k.market < 3)); return il && { il: il.id }; },
    options: () => [
      { id: "islet", need: { gold: 18 }, fx: [["gold", -18], ["build", "il", "market", 1], ["order", "il", 4]] },
      { id: "sat", fx: [["gold", 26]] },
      { id: "kilic", fx: [["men", 40], ["gold", 4]] },
    ],
  },
  gocebeler: {
    w: 0.9, cool: 14,
    when: (s) => { const il = some(s, myIls(s)); return il && { il: il.id }; },
    options: () => [
      { id: "yurt", fx: [["men", 55], ["order", "il", -14]] },
      { id: "vergi", fx: [["gold", 15], ["order", "il", -5]] },
      { id: "kov", fx: [["prestige", -3], ["order", "il", 4]] },
    ],
  },
  dava: {
    w: 0.9, cool: 11,
    when: (s) => { const il = some(s, myIls(s)); return il && { il: il.id }; },
    options: (s) => [
      { id: "fakir", fx: [["orderAll", 5], ["gold", -8]] },
      { id: "zengin", fx: [["gold", 16], ["orderAll", -6]] },
      { id: "ortak", roll: { p: odds(s, head(s), "mind", 0.36, 0.06), good: [["orderAll", 5], ["prestige", 5]], bad: [["orderAll", -4], ["prestige", -4]] } },
    ],
  },
  eskiya: {
    w: 1, cool: 10,
    when: (s) => { const il = some(s, myIls(s).filter((k) => k.order < 75)); return il && { il: il.id }; },
    options: (s) => [
      { id: "temizle", need: { men: 40 }, roll: { p: odds(s, head(s), "war", 0.42), good: [["men", -10], ["order", "il", 18], ["prestige", 3]], bad: [["men", -30], ["order", "il", -8]] } },
      { id: "orduya", fx: [["men", 38], ["order", "il", -14], ["prestige", -3]] },
      { id: "harac", need: { gold: 10 }, fx: [["gold", -10], ["order", "il", 4]] },
    ],
  },
  mimar: {
    w: 0.7, cool: 18,
    when: (s) => { const il = some(s, myIls(s).filter((k) => k.fort < 3)); return il && { il: il.id }; },
    options: () => [
      { id: "kale", need: { gold: 12 }, fx: [["gold", -12], ["build", "il", "fort", 1]] },
      { id: "kopru", need: { gold: 9 }, fx: [["gold", -9], ["orderAll", 5], ["prestige", 3]] },
      { id: "yolla", fx: [["scoreAll", 2]] },
    ],
  },
  kervan: {
    w: 1, cool: 10,
    when: (s) => { const h = some(s, rivals(s)); return h && { h: h.id }; },
    options: () => [
      { id: "koru", fx: [["gold", 9], ["score", "h", 11], ["prestige", 2]] },
      { id: "bac", fx: [["gold", 20], ["score", "h", -8]] },
      { id: "soy", fx: [["gold", 42], ["score", "h", -34], ["prestige", -9]] },
    ],
  },
  ulufe: {
    w: 1, cool: 11,
    when: (s) => (s.houses[PLAYER].men > 120 ? { a: s.houses[PLAYER].ruler } : null),
    options: (s) => {
      const pay = Math.max(8, Math.round(s.houses[PLAYER].men / 17));
      return [
        { id: "ode", need: { gold: pay }, fx: [["gold", -pay], ["prestige", 3]] },
        { id: "soz", roll: { p: odds(s, head(s), "tongue", 0.34), good: [["prestige", 2]], bad: [["menShare", -0.24]] } },
        { id: "yagma", fx: [["orderAll", -9]] },
      ];
    },
  },
  casus: {
    w: 0.9, cool: 12,
    when: (s) => { const h = some(s, rivals(s).filter((o) => !bound(s, PLAYER, o.id))); return h && s.year > 5 && { h: h.id }; },
    options: (s) => [
      { id: "as", fx: [["prestige", 3], ["score", "h", -12]] },
      { id: "cevir", roll: { p: odds(s, head(s), "shadow", 0.3, 0.06), good: [["houseMen", "h", -0.2]], bad: [["score", "h", -16]] } },
      { id: "sat", fx: [["gold", 18], ["score", "h", 4]] },
    ],
  },
  yaban_atlari: {
    w: 0.7, cool: 15,
    when: (s) => { const il = some(s, myIls(s).filter((k) => ["bozkir", "ova"].includes(land(s)[k.id].terrain))), p = some(s, adultsOf(s)); return il && p && { il: il.id, a: p.id }; },
    options: (s, c) => [
      { id: "yakala", roll: { p: odds(s, person(s, c.a), "war", 0.34, 0.06), good: [["men", 60], ["loyal", "a", 6]], bad: [["trait", "a", "yarali"]] } },
      { id: "sat", fx: [["gold", 14]] },
      { id: "birak", fx: [["prestige", 5]] },
    ],
  },
  deprem: {
    w: 0.5, cool: 26,
    when: (s) => { const il = some(s, myIls(s).filter((k) => k.fort + k.market > 0)); return il && { il: il.id }; },
    options: () => [
      { id: "kos", need: { gold: 18 }, fx: [["gold", -18], ["order", "il", 14], ["prestige", 6]] },
      { id: "asker", need: { men: 40 }, fx: [["men", -24], ["order", "il", 6]] },
      { id: "sus", fx: [["build", "il", "fort", -1], ["order", "il", -18]] },
    ],
  },
  isyan: {
    now: true, cool: 0, forced: true,
    when: () => null,
    options: (s) => [
      { id: "bastir", need: { men: 40 }, roll: { p: odds(s, headOf(s), "war", 0.46, 0.05), good: [["men", -22], ["order", "il", 30]], bad: [["men", -40], ["loseIl", "il"]] } },
      { id: "dinle", need: { gold: 14 }, roll: { p: odds(s, headOf(s), "tongue", 0.42, 0.055), good: [["gold", -14], ["order", "il", 28]], bad: [["gold", -14], ["loseIl", "il"]] } },
      { id: "birak", fx: [["loseIl", "il"], ["orderAll", 3]] },
    ],
  },
  /* ---- neighbours ---- */
  elci_ittifak: {
    w: 1.3, cool: 6,
    when: (s) => { const h = some(s, friends(s, 14).filter((o) => bond(s, PLAYER, o.id).status !== "ally" && !bound(s, PLAYER, o.id))); return h && { h: h.id }; },
    options: () => [
      { id: "kabul", fx: [["ally", "h"], ["score", "h", 18]] },
      { id: "altin", roll: { p: 0.5, good: [["ally", "h"], ["gold", 20], ["score", "h", 8]], bad: [["score", "h", -10]] } },
      { id: "ret", fx: [["score", "h", -9]] },
    ],
  },
  elci_harac: {
    w: 1.1, cool: 9,
    when: (s) => { const h = some(s, neighboursOf(s, PLAYER).map((id) => s.houses[id]).filter((o) => o.men > s.houses[PLAYER].men * 1.25 && !shield(s, PLAYER, o.id))); return h && { h: h.id }; },
    options: (s) => {
      const pay = 12 + scale(s) * 5;
      return [
        { id: "ode", need: { gold: pay }, fx: [["gold", -pay], ["truce", "h", 5], ["prestige", -7]] },
        { id: "ret", fx: [["score", "h", -14], ["prestige", 5]] },
        { id: "alay", fx: [["score", "h", -30], ["prestige", 13], ["orderAll", 2]] },
      ];
    },
  },
  elci_evlilik: {
    w: 1.3, cool: 6,
    when: (s) => {
      const p = some(s, householdOf(s).filter((k) => k.blood && canMarry(s, k) && k.id !== s.houses[PLAYER].ruler && k.id !== heirOf(s)?.id && ageOf(s, k) < 38)),
        h = some(s, rivals(s).filter((o) => bond(s, PLAYER, o.id).status !== "war" && bond(s, PLAYER, o.id).score > -10));
      return p && h && { a: p.id, h: h.id };
    },
    options: () => [
      { id: "ver", fx: [["wedAway", "a", "h"]] },
      { id: "gelsin", roll: { p: 0.62, good: [["wedHouse", "a", "h"]], bad: [["score", "h", -8]] } },
      { id: "ret", fx: [["score", "h", -10], ["loyal", "a", 4]] },
    ],
  },
  komsu_kavga: {
    w: 0.9, cool: 13,
    when: (s) => { const h = some(s, neighboursOf(s, PLAYER).map((id) => s.houses[id]).filter((o) => person(s, o.ruler)?.crowned >= s.year - 2 && !bound(s, PLAYER, o.id) && s.year > 3)); return h && { h: h.id }; },
    options: (s) => [
      { id: "destekle", need: { men: 60, gold: 10 }, roll: { p: odds(s, head(s), "tongue", 0.36), good: [["men", -20], ["gold", -10], ["ally", "h"], ["score", "h", 34]], bad: [["men", -45], ["gold", -10], ["score", "h", -20]] } },
      { id: "yagmala", fx: [["gold", 24], ["score", "h", -26], ["houseMen", "h", -0.15]] },
      { id: "karisma", fx: [["score", "h", 5]] },
    ],
  },
  rehine: {
    w: 0.8, cool: 14,
    when: (s) => {
      const h = some(s, rivals(s).filter((o) => bond(s, PLAYER, o.id).status === "war")),
        p = some(s, children(s, 6, 15).filter((k) => k.id !== heirOf(s)?.id));
      return h && p && { a: p.id, h: h.id };
    },
    options: () => [
      { id: "ver", fx: [["hostage", "a", "h"], ["truce", "h", 12], ["score", "h", 24]] },
      { id: "altin", need: { gold: 26 }, fx: [["gold", -26], ["truce", "h", 7], ["score", "h", 10]] },
      { id: "ret", fx: [["prestige", 6], ["loyalAll", 6]] },
    ],
  },
  esir: {
    now: true, cool: 1,
    when: (s) => { const p = kin(s).find((k) => k.at === "captive" && (k.asked || 0) < s.year - 1 && s.houses[k.gone?.house]?.alive); return p && { a: p.id, h: p.gone.house }; },
    options: (s, c) => {
      const p = person(s, c.a),
        gold = 14 + skill(s, p, bestSkill(s, p)) * 3;
      return [
        { id: "ode", need: { gold }, fx: [["gold", -gold], ["free", "a"], ["loyal", "a", 18]] },
        { id: "baskin", need: { men: 60 }, roll: { p: odds(s, headOf(s), "shadow", 0.26, 0.06), good: [["men", -15], ["free", "a"], ["prestige", 8], ["loyal", "a", 12]], bad: [["men", -40], ["die", "a", "caught"]] } },
        { id: "bekle", fx: [["asked", "a"], ["loyal", "a", -14], ["loyalAll", -4]] },
      ];
    },
  },
  sinir_koyu: {
    w: 1, cool: 9,
    when: (s) => { const h = some(s, neighboursOf(s, PLAYER).map((id) => s.houses[id]).filter((o) => !bound(s, PLAYER, o.id))), il = some(s, myIls(s)); return h && il && { h: h.id, il: il.id }; },
    options: (s) => [
      { id: "diren", roll: { p: odds(s, head(s), "war", 0.38), good: [["prestige", 7], ["order", "il", 5], ["score", "h", -10]], bad: [["men", -24], ["prestige", -5], ["score", "h", -6]] } },
      { id: "bol", fx: [["score", "h", 12], ["prestige", -3]] },
      { id: "satinal", need: { gold: 14 }, fx: [["gold", -14], ["score", "h", 6], ["order", "il", 6]] },
    ],
  },
  ortak_sefer: {
    w: 0.9, cool: 11,
    when: (s) => {
      const list = [];
      for (const o of rivals(s)) for (const k of rivals(s)) if (o.id !== k.id && bond(s, o.id, k.id).status === "war" && bond(s, PLAYER, o.id).score > -20 && !bound(s, PLAYER, k.id) && bond(s, PLAYER, k.id).status !== "ally") list.push({ h: o.id, g: k.id });
      return some(s, list);
    },
    options: () => [
      { id: "katil", need: { men: 60 }, fx: [["men", -28], ["score", "h", 26], ["score", "g", -26], ["houseMen", "g", -0.18], ["prestige", 4]] },
      { id: "haber_ver", fx: [["score", "g", 24], ["score", "h", -22]] },
      { id: "tarafsiz", fx: [["score", "h", -3]] },
    ],
  },
  oy_pazari: {
    w: 1.6, cool: 6,
    when: (s) => {
      const t = tally(s);
      if ((t.totals[PLAYER] || 0) < NEEDED_VOTES * 0.5) return null;
      const h = some(s, rivals(s).filter((o) => t.choices[o.id].end !== PLAYER && !o.liege && bond(s, PLAYER, o.id).status !== "war" && bond(s, PLAYER, o.id).score > -20));
      return h && { h: h.id };
    },
    options: (s, c) => {
      const gold = 14 + ownVotes(s, c.h) * 6;
      return [
        { id: "ode", need: { gold }, fx: [["gold", -gold], ["pledge", "h", 10], ["score", "h", 8]] },
        { id: "soz", roll: { p: odds(s, headOf(s), "tongue", 0.16, 0.055), good: [["pledge", "h", 6], ["score", "h", 6]], bad: [["score", "h", -8]] } },
        { id: "ret", fx: [["prestige", 4], ["score", "h", -6]] },
      ];
    },
  },
  /* ---- the world ---- */
  kuyruklu: {
    w: 0.5, cool: 34,
    when: (s) => ({ a: s.houses[PLAYER].ruler }),
    options: () => [
      { id: "mujde", fx: [["prestige", 12], ["orderAll", 4]] },
      { id: "uyari", fx: [["men", 40], ["orderAll", -2]] },
      { id: "umursama", fx: [["gold", 8]] },
    ],
  },
  kara_kis: {
    w: 0.9, cool: 13,
    when: (s) => ({ il: s.houses[PLAYER].capital }),
    options: (s) => [
      { id: "odun", need: { gold: 7 + scale(s) * 5 }, fx: [["gold", -(7 + scale(s) * 5)], ["orderAll", 4]] },
      { id: "birlik", roll: { p: odds(s, headOf(s), "tongue", 0.4), good: [["loyalAll", 6], ["orderAll", 2]], bad: [["menShare", -0.14], ["orderAll", -5]] } },
      { id: "dayan", fx: [["menShare", -0.16]] },
    ],
  },
  gezgin: {
    w: 0.8, cool: 13,
    when: (s) => { const p = some(s, children(s, 5, 15)); return p && { a: p.id }; },
    options: () => [
      { id: "akil", need: { gold: 8 }, fx: [["gold", -8], ["skill", "a", "mind", 1]] },
      { id: "dil", need: { gold: 8 }, fx: [["gold", -8], ["skill", "a", "tongue", 1]] },
      { id: "harita", fx: [["gold", 10], ["prestige", 2]] },
    ],
  },
  kahin: {
    w: 0.6, cool: 24,
    when: (s) => { const p = heirOf(s); return p && s.year > 4 ? { a: p.id } : null; },
    options: () => [
      { id: "dinle", roll: { p: 0.5, good: [["prestige", 9], ["loyal", "a", 8]], bad: [["prestige", -4], ["loyalAll", -3]] } },
      { id: "satin", need: { gold: 12 }, fx: [["gold", -12], ["prestige", 12]] },
      { id: "kov", fx: [["orderAll", -2], ["prestige", 1]] },
    ],
  },
  korsan: {
    w: 0.8, cool: 14,
    when: (s) => { const il = some(s, myIls(s).filter((k) => land(s)[k.id].coast)); return il && { il: il.id }; },
    options: (s) => [
      { id: "savas", roll: { p: odds(s, headOf(s), "war", 0.36, 0.055), good: [["gold", 22], ["prestige", 6]], bad: [["men", -34], ["gold", -10], ["order", "il", -10]] } },
      { id: "ver", need: { gold: 12 }, fx: [["gold", -12], ["order", "il", -4]] },
      { id: "anlas", roll: { p: odds(s, headOf(s), "shadow", 0.3, 0.06), good: [["gold", 30], ["prestige", -4]], bad: [["gold", -14], ["prestige", -8]] } },
    ],
  },
  otag_bekcisi: {
    w: 0.8, cool: 16,
    when: (s) => { const il = s.ils.find((k) => land(s)[k.id].special === "otag"); return il && !il.owner && s.year > 6 ? { il: il.id } : null; },
    options: (s) => [
      { id: "sungu", need: { gold: 16 }, fx: [["gold", -16], ["prestige", 14], ["guard", "il", -30]] },
      { id: "saygi", fx: [["prestige", 5]] },
      { id: "gozcu", roll: { p: odds(s, headOf(s), "shadow", 0.34, 0.055), good: [["guard", "il", -70]], bad: [["prestige", -7], ["guard", "il", 20]] } },
    ],
  },
  /* ---- the throne ---- */
  taht: {
    now: true, forced: true, cool: 0,
    when: () => null,
    options: (s, c) => {
      const lands = myIls(s).length,
        a = person(s, c.a),
        pay = 24 + lands * 2;
      const loyalists = adultsOf(s).filter((p) => p.id !== c.a && p.loyal >= 55).length;
      const p = clamp(0.5 + (skill(s, headOf(s), "war") - skill(s, a, "war")) * 0.045 + loyalists * 0.03, 0.12, 0.92);
      return [
        { id: "savas", roll: { p, good: [["menShare", -0.2], ["exile", "a"], ["prestige", 8]], bad: [["menShare", -0.32], ["usurp", "a"], ["orderAll", -8]] } },
        ...(lands >= 4 ? [{ id: "toprak", fx: [["cadet", "a", Math.max(1, Math.floor(lands / 5))]] }] : []),
        { id: "altin", need: { gold: pay }, fx: [["gold", -pay], ["loyal", "a", 40]] },
        { id: "hancer", roll: { p: odds(s, headOf(s), "shadow", 0.36, 0.055), good: [["die", "a", "murder"], ["trait", "b", "kardes_katili"], ["loyalAll", -10], ["prestige", -10]], bad: [["menShare", -0.22], ["cadet", "a", 1, true], ["prestige", -12]] } },
      ];
    },
  },
  tore: {
    now: true, forced: true, cool: 0,
    when: () => null,
    options: (s, c, e) => (e?.options || []).map((t) => ({ id: t, fx: [["tradition", t]] })),
  },
  /* ---- the eight literary guests: each knocks once; whoever stays brings a matter of their own some years later ---- */
  lit_gulgemis: {
    now: true, cool: 0, once: true,
    when: knocks("gulgemis"),
    options: (s) => [
      { id: "konuk", need: { gold: 10 }, fx: [["gold", -10], ["guest", "gulgemis"], ["orderAll", -2]] },
      { id: "gures", roll: { p: odds(s, head(s), "war", 0.36, 0.06), good: [["prestige", 8], ["men", 20]], bad: [["prestige", -4]] } },
      { id: "ugurla", fx: [["prestige", -1]] },
    ],
  },
  lit_gulgemis_is: {
    now: true, cool: 0, once: true,
    when: asks("gulgemis"),
    options: () => [
      { id: "gemi", need: { gold: 18 }, roll: { p: 0.45, good: [["gold", -18], ["prestige", 14], ["loyal", "a", 15]], bad: [["gold", -18], ["loyal", "a", 8], ["skill", "a", "mind", 2]] } },
      { id: "sur", fx: [["orderAll", 4], ["loyal", "a", -6]] },
      { id: "birak", fx: [["exile", "a"], ["prestige", -2]] },
    ],
  },
  lit_enkin: {
    now: true, cool: 0, once: true,
    when: knocks("enkin"),
    options: () => [
      { id: "konuk", need: { gold: 6 }, fx: [["gold", -6], ["guest", "enkin"]] },
      { id: "cayir", roll: { p: 0.7, good: [["gold", 12], ["orderAll", 2]], bad: [["gold", -6]] } },
      { id: "ugurla", fx: [["prestige", -1]] },
    ],
  },
  lit_enkin_is: {
    now: true, cool: 0, once: true,
    when: asks("enkin"),
    options: () => [
      { id: "sor", need: { gold: 6 }, fx: [["gold", -6], ["loyal", "a", 12], ["prestige", -3]] },
      { id: "nobet", roll: { p: 0.6, good: [["loyal", "a", 6], ["men", 25], ["orderAll", 2]], bad: [["loyal", "a", -14], ["trait", "a", "yarali"]] } },
      { id: "goz_yum", fx: [["orderAll", -3], ["loyal", "a", 4]] },
    ],
  },
  lit_dide: {
    now: true, cool: 0, once: true,
    when: knocks("dide"),
    options: () => [
      { id: "konuk", need: { gold: 12 }, fx: [["gold", -12], ["guest", "dide"]] },
      { id: "usta", need: { gold: 16 }, fx: [["gold", -16], ["scoreAll", 5], ["prestige", 6]] },
      { id: "ugurla", fx: [["prestige", -1]] },
    ],
  },
  lit_dide_is: {
    now: true, cool: 0, once: true,
    when: asks("dide"),
    options: () => [
      { id: "baslat", need: { gold: 20 }, fx: [["gold", -20], ["loyal", "a", 18], ["prestige", 10]] },
      { id: "pazar", fx: [["gold", 14], ["loyal", "a", -12]] },
      { id: "karisma", fx: [["loyal", "a", -5]] },
    ],
  },
  lit_arda: {
    now: true, cool: 0, once: true,
    when: knocks("arda"),
    options: (s) => [
      { id: "konuk", need: { gold: 10 }, fx: [["gold", -10], ["guest", "arda"], ["scoreAll", 3]] },
      { id: "masa", roll: { p: odds(s, head(s), "tongue", 0.42, 0.06), good: [["loyalAll", 6], ["prestige", 6]], bad: [["loyalAll", -4]] } },
      { id: "ugurla", fx: [["prestige", -1]] },
    ],
  },
  lit_arda_is: {
    now: true, cool: 0, once: true,
    when: asks("arda"),
    options: () => [
      { id: "sus", fx: [["loyal", "a", 14], ["prestige", -3]] },
      { id: "soyle", roll: { p: 0.5, good: [["loyal", "a", 8], ["orderAll", 3], ["prestige", 5]], bad: [["loyal", "a", -20], ["loyalAll", -3]] } },
      { id: "karisma", fx: [["loyal", "a", -4]] },
    ],
  },
  lit_mordan: {
    now: true, cool: 0, once: true,
    when: knocks("mordan"),
    options: () => [
      { id: "konuk", need: { gold: 8 }, fx: [["gold", -8], ["guest", "mordan"]] },
      { id: "muhur", need: { gold: 14 }, roll: { p: 0.55, good: [["gold", -14], ["prestige", 9]], bad: [["gold", -14]] } },
      { id: "ugurla", fx: [["prestige", -1]] },
    ],
  },
  lit_mordan_is: {
    now: true, cool: 0, once: true,
    when: asks("mordan", (s) => ({ h: rivals(s)[0]?.id })),
    options: () => [
      { id: "yilan", roll: { p: 0.6, good: [["score", "h", 20], ["prestige", 6], ["loyal", "a", 6]], bad: [["trait", "a", "yarali"], ["score", "h", 8]] } },
      { id: "sozcu", fx: [["score", "h", 10], ["loyal", "a", 12], ["prestige", -4]] },
      { id: "iptal", fx: [["score", "h", -10], ["loyal", "a", -8]] },
    ],
  },
  lit_rustem: {
    now: true, cool: 0, once: true,
    when: knocks("rustem"),
    options: () => [
      { id: "konuk", need: { gold: 12 }, fx: [["gold", -12], ["guest", "rustem"], ["men", 15]] },
      { id: "talim", need: { gold: 8 }, fx: [["gold", -8], ["men", 40]] },
      { id: "ugurla", fx: [["prestige", -1]] },
    ],
  },
  lit_rustem_is: {
    now: true, cool: 0, once: true,
    when: asks("rustem"),
    options: () => [
      { id: "sor", fx: [["loyal", "a", 16], ["prestige", -2]] },
      { id: "dovus", roll: { p: 0.5, good: [["prestige", 8], ["gold", 10]], bad: [["loyal", "a", -22], ["orderAll", -3]] } },
      { id: "karisma", fx: [["loyal", "a", -6]] },
    ],
  },
  lit_kuntogdi: {
    now: true, cool: 0, once: true,
    when: knocks("kuntogdi"),
    options: () => [
      { id: "konuk", need: { gold: 10 }, fx: [["gold", -10], ["guest", "kuntogdi"], ["orderAll", 3]] },
      { id: "tore", need: { gold: 8 }, fx: [["gold", -8], ["orderAll", 5]] },
      { id: "ugurla", fx: [["prestige", -1]] },
    ],
  },
  lit_kuntogdi_is: {
    now: true, cool: 0, once: true,
    when: asks("kuntogdi"),
    options: () => [
      { id: "esit", fx: [["orderAll", 6], ["scoreAll", -3], ["loyal", "a", 10]] },
      { id: "bey", fx: [["scoreAll", 5], ["orderAll", -5], ["loyal", "a", -14]] },
      { id: "ertele", fx: [["loyal", "a", 2], ["prestige", -2]] },
    ],
  },
  lit_odgurmis: {
    now: true, cool: 0, once: true,
    when: knocks("odgurmis"),
    options: (s) => [
      { id: "konuk", need: { prestige: 10 }, roll: { p: odds(s, head(s), "tongue", 0.4, 0.06), good: [["guest", "odgurmis"], ["prestige", 6]], bad: [["prestige", -3]] } },
      { id: "mektup", fx: [["skill", "a", "mind", 1], ["prestige", 2]] },
      { id: "ugurla", fx: [["prestige", -1]] },
    ],
  },
  lit_odgurmis_is: {
    now: true, cool: 0, once: true,
    when: asks("odgurmis"),
    options: () => [
      { id: "meydan", roll: { p: 0.6, good: [["orderAll", 6], ["prestige", 6]], bad: [["orderAll", -4], ["loyal", "a", -6]] } },
      { id: "divan", fx: [["loyalAll", 5], ["loyal", "a", -4]] },
      { id: "donsun", fx: [["exile", "a"], ["prestige", 2]] },
    ],
  },
};

/** The choices of a waiting event, with costs checked against the treasury. */
export function optionsOf(s, e) {
  const def = EVENTS[e.id];
  if (!def) return [];
  return def.options(s, e.ctx, e).map((o) => {
    const need = o.need || {},
      mine = s.houses[PLAYER];
    const lack = Object.entries(need).find(([k, v]) => (k === "gold" ? mine.gold : k === "men" ? mine.men : mine.prestige) < v);
    return { ...o, ok: !lack, lack: lack ? { key: lack[0], need: lack[1] } : null };
  });
}

/** Every role must still make sense when the player gets to it. */
export function stillStands(s, e) {
  const { a, b, h, g, il } = e.ctx;
  for (const id of [a, b]) if (id && (!s.people[id] || s.people[id].died)) return false;
  for (const id of [h, g]) if (id && !s.houses[id]?.alive) return false;
  if (il !== undefined && il !== null && !s.ils[il]) return false;
  if (["taht"].includes(e.id) && (person(s, a).house !== PLAYER || person(s, a).at !== "home")) return false;
  if (e.id === "tore") return (e.options || []).length > 0;
  return true;
}

function localMate(s, p) {
  const match = matchesFor(s, p).find((m) => !m.house);
  if (match) performWedding(s, p, match, false);
}

const APPLY = {
  gold: (s, c, [, n]) => gainGold(s, PLAYER, n),
  men: (s, c, [, n]) => gainMen(s, PLAYER, n),
  menShare: (s, c, [, n]) => gainMen(s, PLAYER, s.houses[PLAYER].men * n),
  prestige: (s, c, [, n]) => gainPrestige(s, PLAYER, n),
  loyal: (s, c, [, who, n]) => shiftLoyalty(s, person(s, c[who]), n),
  loyalAll: (s, c, [, n]) => adultsOf(s).forEach((p) => p.id !== s.houses[PLAYER].ruler && shiftLoyalty(s, p, n)),
  order: (s, c, [, il, n]) => { if (s.ils[c[il]]) s.ils[c[il]].order = clamp(s.ils[c[il]].order + n, 0, 100); },
  orderAll: (s, c, [, n]) => myIls(s).forEach((il) => (il.order = clamp(il.order + n, 0, 100))),
  score: (s, c, [, h, n]) => n && addScore(s, PLAYER, c[h], n),
  scoreAll: (s, c, [, n]) => rivals(s).forEach((h) => addScore(s, PLAYER, h.id, n)),
  skill: (s, c, [, who, k, n]) => { const p = person(s, c[who]); if (p) p.learn[k] = (p.learn[k] || 0) + n; },
  bent: (s, c, [, who, k]) => { person(s, c[who]).bent = k; },
  tested: (s, c, [, who]) => { person(s, c[who]).tested = true; },
  willed: (s, c, [, who]) => { person(s, c[who]).willed = true; },
  asked: (s, c, [, who]) => { person(s, c[who]).asked = s.year; },
  trait: (s, c, [, who, t]) => { const p = person(s, c[who]); if (p && !p.traits.includes(t)) p.traits.push(t); },
  die: (s, c, [, who, cause]) => kill(s, person(s, c[who]), cause, { house: s.houses[c.h]?.name || "" }),
  truce: (s, c, [, h, n]) => { setBond(s, PLAYER, c[h], { status: "truce", until: s.year + n }); const o = s.houses[c[h]]; if (o.intent && s.ils[o.intent.to]?.owner === PLAYER) o.intent = null; },
  ally: (s, c, [, h]) => { setBond(s, PLAYER, c[h], { status: "ally", until: 0 }); const o = s.houses[c[h]]; if (o.intent && s.ils[o.intent.to]?.owner === PLAYER) o.intent = null; chronicle(s, "allied", { house: o.name }); },
  pledge: (s, c, [, h, n]) => { s.houses[c[h]].pledge = { to: PLAYER, until: s.year + n }; chronicle(s, "pledged", { house: s.houses[c[h]].name }); },
  build: (s, c, [, il, what, n]) => { const t = s.ils[c[il]]; t[what] = clamp(t[what] + n, 0, BUILDINGS[what].max); },
  guard: (s, c, [, il, n]) => { const t = s.ils[c[il]]; if (!t.owner) t.guard = Math.max(60, t.guard + n); },
  houseMen: (s, c, [, h, n]) => gainMen(s, c[h], s.houses[c[h]].men * n),
  wedLocal: (s, c, [, who]) => localMate(s, person(s, c[who])),
  wedHouse: (s, c, [, who, h]) => houseWedding(s, person(s, c[who]), c[h], false),
  wedAway: (s, c, [, who, h]) => houseWedding(s, person(s, c[who]), c[h], true),
  elope: (s, c, [, who]) => leaveHome(s, person(s, c[who]), "eloped"),
  exile: (s, c, [, who]) => leaveHome(s, person(s, c[who]), "exiled"),
  defect: (s, c, [, who, h]) => { leaveHome(s, person(s, c[who]), "defected", c[h]); gainPrestige(s, PLAYER, -5); gainMen(s, c[h], 25); },
  hostage: (s, c, [, who, h]) => { const p = person(s, c[who]); p.at = "away"; p.gone = { house: c[h], year: s.year }; shiftLoyalty(s, p, -15); news(s, "hostage", { who: p.name, house: s.houses[c[h]].name }, { who: p.id, house: c[h] }); },
  captive: (s, c, [, who, h]) => { const p = person(s, c[who]); p.at = "captive"; p.gone = { house: c[h], year: s.year }; p.asked = s.year; news(s, "captured", { who: p.name, house: s.houses[c[h]].name }, { tone: "bad", who: p.id }); },
  free: (s, c, [, who]) => { const p = person(s, c[who]); p.at = "home"; p.gone = null; news(s, "ransomed", { who: p.name }, { tone: "good", who: p.id }); },
  guest: (s, c, [, key]) => {
    const d = LIT[key];
    // a face of their own, the same in every game: drawn from the name, not from the dice
    let seed = [...key].reduce((h, ch) => (h * 33 + ch.charCodeAt(0)) >>> 0, 5381);
    const own = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const p = addPerson(s, { name: d.name, sex: d.sex, born: s.year - d.age, pot: { ...d.pot }, traits: [...d.traits], loyal: d.loyal, blood: false, genes: randomGenes(own) });
    p.lit = key;
    p.came = s.year;
    news(s, "guest", { who: p.name }, { tone: "good", who: p.id });
    chronicle(s, "guest", { who: p.name });
  },
  stranger: (s) => {
    const r = rulerOf(s) || headOf(s),
      t = pick(s, BIRTH_TRAITS);
    const p = addPerson(s, { born: Math.max(r.born + int(s, -3, 4), ...[r.father, r.mother].map((q) => (person(s, q)?.born ?? -999) + 17)), father: r.father, mother: r.mother, pot: Object.fromEntries(SKILLS.map((k) => [k, int(s, 2, 7)])), traits: [t], loyal: 46, blood: true, genes: r.genes ? { ...r.genes, nose: rand(s), chin: rand(s), eye: rand(s) } : undefined });
    news(s, "stranger", { who: p.name }, { tone: "good", who: p.id });
    chronicle(s, "stranger", { who: p.name });
  },
  foster: (s) => {
    const p = addPerson(s, { born: s.year - int(s, 6, 9), pot: Object.fromEntries(SKILLS.map((k) => [k, int(s, 3, 8)])), loyal: 82, blood: true, father: s.houses[PLAYER].ruler, mother: rulerOf(s)?.spouse || null });
    p.foster = true;
    news(s, "foster", { who: p.name }, { tone: "good", who: p.id });
    chronicle(s, "foster", { who: p.name });
  },
  loseIl: (s, c, [, il]) => {
    const t = s.ils[c[il]],
      name = land(s)[t.id].name;
    transfer(s, t, null, { order: 50 });
    s.stats.lost++;
    news(s, "ilBroke", { il: name }, { tone: "bad", il: t.id, big: true });
    chronicle(s, "ilBroke", { il: name });
  },
  usurp: (s, c, [, who]) => {
    const p = person(s, c[who]),
      old = rulerOf(s),
      house = s.houses[PLAYER];
    house.ruler = p.id;
    house.heir = null;
    house.regent = null;
    p.crowned = s.year;
    p.deeds = {};
    p.loyal = 100;
    if (old && old.id !== p.id) leaveHome(s, old, "exiled");
    for (const e of s.pending) if (e.id === "tore") e.ctx.a = p.id;
    news(s, "usurped", { who: p.name, old: old?.name || "" }, { tone: "bad", who: p.id, big: true });
    chronicle(s, "usurped", { who: p.name, old: old?.name || "" });
  },
  cadet: (s, c, [, who, n, hostile]) => foundCadet(s, person(s, c[who]), n, !!hostile),
  tradition: (s, c, [, t]) => { if (TRADITIONS[t] && !s.traditions.includes(t)) { s.traditions.push(t); chronicle(s, `tore.${t}`, { who: rulerOf(s)?.name || "" }); } },
};

function houseWedding(s, p, h, leave) {
  if (!canMarry(s, p)) return;
  const lord = person(s, s.houses[h].ruler);
  const found = matchesFor(s, p).find((m) => m.house === h);
  const match = found || {
    key: h, house: h, sex: p.sex === "f" ? "m" : "f", name: p.sex === "f" ? pick(s, HOUSE_EXTRA.m) : pick(s, HOUSE_EXTRA.f), age: clamp(ageOf(s, p) + int(s, -3, 3), ADULT, 45),
    pot: Object.fromEntries(SKILLS.map((k) => [k, int(s, 2, 6)])), traits: [pick(s, BIRTH_TRAITS)], genes: { ...lord.genes, nose: rand(s), lips: rand(s), eyeSize: rand(s) }, gold: int(s, 8, 18),
  };
  performWedding(s, p, match, leave);
}

function leaveHome(s, p, why, to = null) {
  if (!p || p.died) return;
  const mate = spouseOf(s, p),
    house = s.houses[PLAYER];
  p.at = "gone";
  p.gone = { house: to, year: s.year, why };
  if (house.heir === p.id) house.heir = null;
  if (house.regent === p.id) house.regent = null;
  if (mate && mate.at === "home" && !mate.blood && mate.id !== house.ruler) {
    mate.at = "gone";
    mate.gone = { house: to, year: s.year, why };
  }
  news(s, why, { who: p.name, house: s.houses[to]?.name || "" }, { tone: "bad", who: p.id });
  chronicle(s, why, { who: p.name, house: s.houses[to]?.name || "" });
}

/** A branch of the family becomes a house of its own, usually under your banner. given: the provinces it takes. */
export function foundCadet(s, p, count, hostile, given = null) {
  const seat = s.houses[PLAYER].capital,
    mine = myIls(s).filter((il) => il.id !== seat);
  if (!mine.length) return null;
  // Take joined provinces, farthest from the seat first.
  const far = (il) => Math.hypot(land(s)[il.id].x - land(s)[seat].x, land(s)[il.id].y - land(s)[seat].y);
  mine.sort((a, b) => far(b) - far(a) || a.id - b.id);
  const take = given ? given.map((n) => s.ils[n]) : [mine[0]];
  while (!given && take.length < count) {
    const next = mine.find((il) => !take.includes(il) && take.some((t) => land(s)[t.id].neighbors.includes(il.id)));
    if (!next) break;
    take.push(next);
  }
  const id = `c${s.nextId++}`,
    used = new Set(livingHouses(s).map((h) => h.color)),
    color = HOUSE_EXTRA.colors.find((k) => !used.has(k)) || HOUSE_EXTRA.colors[0];
  s.houses[id] = {
    id, name: `${p.name}${HOUSE_EXTRA.suffix}`, color, tamga: s.houses[PLAYER].tamga, type: skill(s, p, "war") > skill(s, p, "mind") ? "hirsli" : "firsatci", alive: true, gold: 20,
    men: Math.round(s.houses[PLAYER].men * 0.16) + 40, prestige: 0, ruler: p.id, heir: null, regent: null, capital: take[0].id, liege: hostile ? null : PLAYER, intent: null, cadet: true,
  };
  for (const o of livingHouses(s)) if (o.id !== id) setBond(s, id, o.id, { score: o.id === PLAYER ? (hostile ? -45 : 45) : 0, status: hostile && o.id === PLAYER ? "war" : null, until: hostile ? s.year + 6 : 0 });
  for (const il of take) {
    il.owner = id;
    il.taken = s.year;
  }
  gainMen(s, PLAYER, -(s.houses[id].men - 40));
  const mate = spouseOf(s, p);
  for (const q of [p, mate, ...Object.values(s.people).filter((k) => !k.died && k.at === "home" && !isAdult(s, k) && (k.father === p.id || k.mother === p.id))]) if (q && q.house === PLAYER) q.house = id;
  p.crowned = s.year;
  news(s, hostile ? "cadetFoe" : "cadet", { who: p.name, house: s.houses[id].name, n: take.length }, { tone: hostile ? "bad" : "plain", house: id, big: true });
  chronicle(s, hostile ? "cadetFoe" : "cadet", { who: p.name, house: s.houses[id].name, n: take.length });
  return id;
}

/** Resolve the first waiting event with one of its options. */
export function choose(s, optionId) {
  const e = s.pending[0];
  if (!e) return { ok: false, reason: "nothing", params: {} };
  const option = optionsOf(s, e).find((o) => o.id === optionId);
  if (!option) return { ok: false, reason: "unknown", params: {} };
  if (!option.ok) return { ok: false, reason: option.lack.key, params: { need: option.lack.need } };
  s.pending.shift();
  let fx = option.fx || [],
    result = null;
  if (option.roll) {
    const won = rand(s) < option.roll.p;
    fx = won ? option.roll.good : option.roll.bad;
    result = won ? "good" : "bad";
  }
  for (const row of fx) APPLY[row[0]](s, e.ctx, row);
  s.seen[e.id] = s.year;
  s.stats.events++;
  return { ok: true, kind: "event", id: e.id, option: option.id, result, fx, ctx: e.ctx };
}

/** Fill the waiting list for the new year. */
export function drawEvents(s) {
  const ready = (id) => {
    const def = EVENTS[id];
    if (def.forced) return false;
    if (def.once && s.seen[id]) return false;
    return !s.seen[id] || s.year - s.seen[id] >= def.cool;
  };
  // Milestones first: these always come when their moment does.
  for (const id of Object.keys(EVENTS)) {
    if (!EVENTS[id].now || !ready(id) || s.pending.length > 2) continue;
    const ctx = EVENTS[id].when(s);
    if (ctx) s.pending.push({ id, ctx });
  }
  if (s.pending.length > 1 || !chance(s, s.pending.length ? 0.3 : 0.68)) return;
  const list = [];
  let total = 0;
  for (const id of Object.keys(EVENTS)) {
    const def = EVENTS[id];
    if (def.now || !ready(id)) continue;
    const ctx = def.when(s);
    if (!ctx || Object.values(ctx).some((v) => v === undefined || v === null)) continue;
    // What has not been seen yet comes first.
    const w = def.w * (s.seen[id] ? 0.45 : 1);
    total += w;
    list.push([id, ctx, w]);
  }
  let roll = rand(s) * total;
  for (const [id, ctx, w] of list) {
    roll -= w;
    if (roll <= 0) {
      s.pending.push({ id, ctx });
      break;
    }
  }
}
