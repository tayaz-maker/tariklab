// Son Köy Manager · "Dinle" (listen) — one line from a villager per month.
//
// This is flavour only. It does not replace the existing "talk" action (which
// costs capacity and changes trust) and never changes the village state. The
// line comes from /api/ai/line when the site has an AI key; otherwise the
// villager says one of their own written lines from data.js.

import { stableHash } from "../shared/ai-line.js";

const pick = (pair, lang) => (Array.isArray(pair) ? String(pair[lang === "tr" ? 0 : 1] || pair[0] || "") : "");

/** One of the villager's own written lines, stable for a given month. */
export function fallbackLine(def, npc, { lang = "tr", month = 1 } = {}) {
  const options = npc && npc.present === false
    ? [def?.migrationView, def?.voice]
    : [def?.voice, def?.migrationView, def?.investmentView, def?.institutionView, def?.redLine];
  const lines = options.map((pair) => pick(pair, lang)).filter((line) => line.length > 1);
  if (!lines.length) return lang === "tr" ? "Söyleyecek çok şey var ama önce köyü ayakta tut." : "There's a lot to say, but first keep the village standing.";
  return lines[stableHash(`${def?.id || ""}:${month}`) % lines.length];
}

/** Builds the plain fact sheet the server turns into a prompt. */
export function factsFor(state, def, npc, { lang = "tr", stage = "", memory = "", population = 0 } = {}) {
  const contentLang = lang === "en" || lang === "pl" ? lang : "tr";
  const num = (value, fallback = 0) => (Number.isFinite(Number(value)) ? Math.round(Number(value)) : fallback);
  return {
    game: "son-koy",
    lang: contentLang,
    name: pick(def?.name, contentLang).slice(0, 40),
    goal: pick(def?.goal, contentLang).slice(0, 80),
    voice: pick(def?.voice, contentLang).slice(0, 120),
    redLine: pick(def?.redLine, contentLang).slice(0, 100),
    family: pick(def?.family, contentLang).slice(0, 100),
    trust: Math.max(0, Math.min(100, num(npc?.trust, 45))),
    loyalty: Math.max(0, Math.min(100, num(npc?.loyalty, 65))),
    present: npc?.present !== false,
    memory: String(memory || "").slice(0, 120),
    village: String(state?.name || "").slice(0, 30),
    stage: String(stage || "").slice(0, 60),
    month: Math.max(1, Math.min(240, num(state?.month, 1))),
    population: Math.max(0, num(population)),
    initialPopulation: Math.max(1, num(state?.initialPopulation, 900)),
    // The books count in units of ten lira (LIRA in sim.js).
    budget: num(state?.budget) * 10,
    debt: Math.max(0, num(state?.debt)) * 10,
  };
}
