// Small building blocks shared by every panel: safe text, faces, meters, chips.
import { t, signed } from "./i18n.js";
import { icon } from "./icons.js";
import { portraitSVG } from "./portrait.js";
import { crestSVG } from "./tamga.js";
import { SKILLS } from "./rules.js";
import { PLAYER, ageOf, bestSkill, person, skill } from "./state.js";
import { SKILL_ICON, traitNote, warmth } from "./describe.js";

export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
/** Translated and safe to put into markup. */
export const tx = (key, params) => esc(t(key, params));
export const pct = (v) => t("pct", { n: Math.round(v * 100) });

/* ---- faces ---- */
let serial = 0;
const faces = new Map();
function rankOf(s, p) {
  const house = s.houses[p.house];
  if (house?.ruler === p.id || p.crowned) return "ruler";
  if (p.house === PLAYER && person(s, house?.ruler)?.spouse === p.id) return "spouse";
  return "kin";
}
export function face(s, p, { size = 72, plain = false } = {}) {
  const age = Math.max(0, ageOf(s, p)),
    rank = rankOf(s, p),
    fine = bestSkill(s, p),
    color = s.houses[p.house]?.color || "#7a6a52",
    scar = p.traits.includes("yarali") || p.traits.includes("yarali_iz");
  const key = [p.id, age, rank, fine, color, size, plain, !!p.died, scar].join("|");
  if (!faces.has(key)) {
    if (faces.size > 500) faces.clear();
    faces.set(key, portraitSVG(p, { age, rank, fine, color, size, plain, dead: !!p.died, uid: "@@" }));
  }
  return faces.get(key).replaceAll("@@", `f${++serial}`);
}
export const crest = (house, size = 30) => crestSVG(house, size);
/** A house name; a long one is set smaller so it stays on one line on a phone. */
export const nameTag = (name) => `<b${name.length > 12 ? ' class="long"' : ""}>${esc(name)}</b>`;
export const swatch = (house) => `<span class="swatch" style="--c:${esc(house?.color || "#777")}"></span>`;

/* ---- pieces ---- */
export const chip = ({ text, tone = "plain", icon: sign }) => `<span class="chip ${tone}">${sign ? icon(sign, 15) : ""}<span>${esc(text)}</span></span>`;
export const chips = (list) => `<span class="chips">${list.map(chip).join("")}</span>`;
export const meter = (value, max = 100, tone = "", mark = null) =>
  `<span class="meter ${tone}" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, (value / max) * 100)).toFixed(1)}%"></i>${mark === null ? "" : `<em style="left:${Math.max(0, Math.min(100, (mark / max) * 100)).toFixed(1)}%"></em>`}</span>`;
export const orderTone = (v) => (v < 25 ? "bad" : v < 45 ? "warn" : "good");

/** Relationship from -100 to 100, drawn from the middle. */
export function bondBar(score) {
  const w = Math.abs(score) / 2;
  return `<span class="bondbar" aria-hidden="true"><i class="${score < 0 ? "bad" : "good"}" style="${score < 0 ? "right" : "left"}:50%;width:${w}%"></i></span>`;
}
export const bondText = (score) => `${t("warmth." + warmth(score))} (${signed(score)})`;

export function skillRow(s, p, { big = false } = {}) {
  const best = bestSkill(s, p);
  return `<span class="skillrow${big ? " big" : ""}">${SKILLS.map((k) => {
    const v = skill(s, p, k);
    return `<span class="skill sk-${k}${k === best ? " best" : ""}" title="${tx(`skills.${k}`)}: ${tx(`skillHints.${k}`)}">${icon(SKILL_ICON[k], big ? 18 : 15)}<b>${v}</b>${big ? `<small>${tx(`skills.${k}`)}</small>` : `<span class="sr">${tx(`skills.${k}`)}</span>`}</span>`;
  }).join("")}</span>`;
}
/** Four values that belong to nobody yet: marriage candidates. */
export const potRow = (pot) => `<span class="skillrow">${SKILLS.map((k) => `<span class="skill sk-${k}${pot[k] === Math.max(...SKILLS.map((q) => pot[q])) ? " best" : ""}" title="${tx(`skills.${k}`)}">${icon(SKILL_ICON[k], 15)}<b>${pot[k]}</b><span class="sr">${tx(`skills.${k}`)}</span></span>`).join("")}</span>`;

export const traitChips = (traits) => traits.map((k) => `<span class="trait" title="${esc(traitNote(k))}">${tx(`traits.${k}`)}</span>`).join("");
export const traitList = (traits) => `<ul class="traits">${traits.map((k) => `<li><b>${tx(`traits.${k}`)}</b><span>${esc(traitNote(k))}</span></li>`).join("")}</ul>`;

export const ageText = (s, p) => t("person.age", { n: ageOf(s, p) });

/** One command: sign, name, a line of facts, and the reason when it cannot be given. */
export function command({ action, data = {}, sign, label, note = "", off = "", tone = "", key }) {
  const attrs = Object.entries(data).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("");
  return `<button type="button" class="command ${tone}" data-action="${action}"${attrs} data-key="${esc(key || `${action}-${Object.values(data).join("-")}`)}"${off ? ' aria-disabled="true"' : ""}>${icon(sign, 22)}<span class="command-text"><b>${esc(label)}</b>${off ? `<small class="off">${esc(off)}</small>` : note ? `<small>${note}</small>` : ""}</span></button>`;
}
