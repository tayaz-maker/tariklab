// Turns what the engine reports (keys and numbers) into sentences and small
// labels. No DOM here, so the tests can read every sentence of a campaign.
import { t, has, num, signed } from "./i18n.js";
import { SKILLS, TRAITS } from "./rules.js";
import { LIT } from "./events-data.js";
import { land, person } from "./state.js";

/** News rows of the year. */
export function newsText(row) {
  const p = row.params || {};
  if (row.key === "born") return t(p.sex === "f" ? "news.bornF" : "news.bornM", p);
  if (row.key === "temperChild" || row.key === "temperGrown") return t(`news.${row.key}`, { ...p, trait: t(`traits.${p.trait}`) });
  return t(`news.${row.key}`, p);
}

/** Lines of the saga: its own wording where it has one, otherwise the news of that year. */
export function sagaText(row) {
  const p = row.params || {};
  if (row.key.startsWith("tore.")) return t("saga.tradition", { ...p, tradition: t(`traditions.${row.key.slice(5)}.n`) });
  if (has(`saga.${row.key}`)) return t(`saga.${row.key}`, p);
  return newsText(row);
}

export const refusal = (out) => t(`no.${out.reason}`, out.params || {});

export function deedText(s, out) {
  const p = { ...(out.params || {}) };
  if (p.skill) p.skill = t(`skills.${p.skill}`);
  if (out.key === "did.wedAway") {
    const who = Object.values(s.people).find((k) => k.name === p.who && k.at === "away");
    return t(who?.sex === "m" ? "did.wedAwayM" : "did.wedAway", p);
  }
  return t(out.key, p);
}

export const adviceText = (row) => t(`advice.${row.key}`, row.params || {});

/* ---- events ---- */
function eventNames(s, ctx) {
  const p = {};
  for (const role of ["a", "b"]) if (ctx[role]) p[role] = person(s, ctx[role])?.name || "";
  for (const role of ["h", "g"]) if (ctx[role]) p[role] = s.houses[ctx[role]]?.name || "";
  if (ctx.il !== undefined && ctx.il !== null) p.il = land(s)[ctx.il].name;
  return p;
}
export function eventTexts(s, e) {
  const names = eventNames(s, e.ctx);
  return { title: t(`ev.${e.id}.t`, names), text: t(`ev.${e.id}.d`, names), names };
}
export function optionLabel(s, e, option) {
  if (e.id === "tore") return { label: t(`traditions.${option.id}.n`), note: t(`traditions.${option.id}.d`) };
  if (e.id === "merak") return { label: t(`ev.merak.o.${option.id}`), note: `${t(`skills.${option.id}`)} ${signed(2)}` };
  return { label: t(`ev.${e.id}.o.${option.id}`, eventNames(s, e.ctx)), note: "" };
}
export function outcomeText(s, out) {
  if (!out.result) return "";
  return t(`ev.${out.id}.${out.result === "good" ? "g" : "b"}.${out.option}`, eventNames(s, out.ctx));
}

const HIDDEN = new Set(["bent", "tested", "willed", "asked", "tradition"]);
const tone = (n) => (n > 0 ? "good" : n < 0 ? "bad" : "plain");
/** Small labels for the consequences of a choice, from the same rows the engine applies. */
export function effects(s, rows, ctx) {
  const names = eventNames(s, ctx),
    out = [];
  const add = (key, params, mood, sign) => out.push({ text: t(`fx.${key}`, params), tone: mood, icon: sign });
  for (const [key, x, y, z, w] of rows || []) {
    if (HIDDEN.has(key)) continue;
    if (key === "gold" || key === "men" || key === "prestige") add(key, { n: signed(x) }, tone(x), key);
    else if (key === "menShare") add(key, { n: num(Math.abs(x) * 100) }, "bad", "men");
    else if (key === "loyal") add(key, { who: names[x], n: signed(y) }, tone(y), "heart");
    else if (key === "loyalAll") add(key, { n: signed(x) }, tone(x), "heart");
    else if (key === "order") add(key, { il: names[x], n: signed(y) }, tone(y), "order");
    else if (key === "orderAll") add(key, { n: signed(x) }, tone(x), "order");
    else if (key === "score") add(key, { house: names[x], n: signed(y) }, tone(y), "woo");
    else if (key === "scoreAll") add(key, { n: signed(x) }, tone(x), "woo");
    else if (key === "skill") add(key, { who: names[x], skill: t(`skills.${y}`), n: signed(z) }, tone(z), SKILL_ICON[y]);
    else if (key === "trait") add(key, { who: names[x], trait: t(`traits.${y}`) }, "bad", "skull");
    else if (key === "die") add(key, { who: names[x] }, "bad", "skull");
    else if (key === "truce") add(key, { house: names[x], n: y }, "good", "envoy");
    else if (key === "ally") add(key, { house: names[x] }, "good", "woo");
    else if (key === "pledge") add(key, { house: names[x], n: y }, "good", "votes");
    else if (key === "build") add(key, { il: names[x], what: t(`buildings.${y}.n`), n: signed(z) }, tone(z), y);
    else if (key === "guard") add(key, { il: names[x], n: signed(y) }, tone(-y), "fort");
    else if (key === "houseMen") add(key, { house: names[x], n: num(Math.abs(y) * 100) }, "good", "men");
    else if (key === "wedLocal") add(key, { who: names[x] }, "good", "marry");
    else if (key === "wedHouse" || key === "wedAway") add(key, { who: names[x], house: names[y] }, "good", "marry");
    else if (["elope", "exile", "usurp"].includes(key)) add(key, { who: names[x] }, "bad", key === "usurp" ? "heir" : "next");
    else if (key === "captive" || key === "defect") add(key, { who: names[x], house: names[y] }, "bad", "lock");
    else if (key === "hostage") add(key, { who: names[x], house: names[y] }, "plain", "envoy");
    else if (key === "free") add(key, { who: names[x] }, "good", "ransom");
    else if (key === "stranger" || key === "foster") add(key, {}, "good", "baby");
    else if (key === "guest") add(key, { who: LIT[x]?.name || "" }, "good", "baby");
    else if (key === "loseIl") add(key, { il: names[x] }, "bad", "fort");
    else if (key === "cadet") add(z || w ? "cadetFoe" : "cadet", { who: names[x], n: y }, z || w ? "bad" : "plain", "houses");
    else out.push({ text: key, tone: "plain", icon: "help" });
  }
  if (!out.length) out.push({ text: t("fx.none"), tone: "plain", icon: "minus" });
  return out;
}

export const SKILL_ICON = { war: "war", mind: "teach", tongue: "talk", shadow: "plot" };

/** What a trait does, written from the numbers the engine uses. */
export function traitNote(key) {
  if (key === "yarali_iz") return t("traitFx.scar");
  const d = TRAITS[key];
  if (!d) return "";
  const out = SKILLS.filter((k) => d[k]).map((k) => `${t(`skills.${k}`)} ${signed(d[k])}`);
  if (d.loyal) out.push(t("traitFx.loyal", { n: signed(d.loyal) }));
  if (d.risk) out.push(t(d.risk > 1 ? "traitFx.riskHigh" : "traitFx.riskLow"));
  if (d.claim) out.push(t("traitFx.claim"));
  for (const k of ["order", "kin", "gold", "prestige"]) if (d[k]) out.push(t(`traitFx.${k}`, { n: signed(k === "gold" ? d[k] * 2 : d[k]) }));
  if (d.health) out.push(t(d.health > 1 ? "traitFx.ill" : "traitFx.sturdy"));
  if (d.birth) out.push(t("traitFx.birth"));
  if (d.teach) out.push(t("traitFx.teach"));
  return out.join(" · ");
}

/** Six steps from blood feud to close friends. */
export const warmth = (score) => (score <= -60 ? 0 : score <= -25 ? 1 : score < 5 ? 2 : score < 35 ? 3 : score < 65 ? 4 : 5);

/** Who somebody is to the head of the house. */
export function relationKey(s, p) {
  const head = person(s, s.houses.h0.ruler);
  if (!head) return "kin";
  if (p.id === head.id) return "head";
  if (p.id === head.spouse) return "spouse";
  const woman = p.sex === "f",
    childOf = (a, b) => a.father === b.id || a.mother === b.id,
    siblings = (a, b) => a.id !== b.id && ((a.father && a.father === b.father) || (a.mother && a.mother === b.mother)),
    parents = (a) => [person(s, a.father), person(s, a.mother)].filter(Boolean);
  if (childOf(p, head)) return p.foster ? "foster" : woman ? "daughter" : "son";
  if (childOf(head, p)) return woman ? "mother" : "father";
  if (p.lit) return "guest";
  if (!p.blood) return "inlaw";
  if (siblings(p, head)) return woman ? "sister" : "brother";
  for (const q of parents(p)) {
    if (childOf(q, head)) return woman ? "granddaughter" : "grandson";
    if (siblings(q, head)) return woman ? "niece" : "nephew";
  }
  for (const q of parents(p)) for (const r of parents(head)) if (siblings(q, r)) return "cousin";
  return "kin";
}

export function epithetName(p) {
  if (!p.epithet) return p.name;
  const raw = t(`epithets.${p.epithet}`),
    // "Just|Just" style pairs hold the masculine and the feminine form.
    word = raw.includes("|") ? raw.split("|")[p.sex === "f" ? 1 : 0] : raw;
  return t("epithets.format", { e: word, who: p.name });
}
