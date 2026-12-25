// Small shared lists for events.js, kept apart so the rules file stays free of names.
export { SKILLS, TRADITIONS } from "./rules.js";

export const HOUSE_EXTRA = {
  // Colours no founding house uses, for branches that split off later.
  colors: ["#a3472f", "#6b8f3a", "#4c7f9c", "#a8783a", "#8a4f6e", "#3f7f78"],
  // Family branches carry their founder's name: Kutluoğlu.
  suffix: "oğlu",
  m: ["Toktar", "Elbek", "Görklü", "Esenbey", "İlteber"],
  f: ["Aypare", "Gülçehre", "Esenbüke", "Tolunay", "Yelda"],
};

/**
 * The eight literary guests of the owner's roster (docs/npc/TarikLab_NPC_kadrosu.md, first wave), by first
 * name and title only. Traits are the game's own keys and keep to its rule of opposites; Odgurmış has
 * none and is balanced by his numbers. Everybody is an adult and invented.
 */
export const LIT = {
  gulgemis: { name: "Gülgemiş Han", sex: "m", age: 35, traits: ["yigit", "zalim", "zeki"], pot: { war: 8, mind: 6, tongue: 4, shadow: 3 }, loyal: 48 },
  enkin: { name: "Enkin", sex: "m", age: 30, traits: ["vefali", "saf", "yigit"], pot: { war: 8, mind: 3, tongue: 2, shadow: 1 }, loyal: 80 },
  dide: { name: "Dide Hatun", sex: "f", age: 33, traits: ["zeki", "comert", "dikbasli"], pot: { war: 3, mind: 8, tongue: 6, shadow: 4 }, loyal: 55 },
  arda: { name: "Arda Han", sex: "m", age: 40, traits: ["adil", "comert", "saf"], pot: { war: 6, mind: 5, tongue: 7, shadow: 1 }, loyal: 66 },
  mordan: { name: "Mordan", sex: "m", age: 22, traits: ["hirsli", "kinci", "zeki"], pot: { war: 3, mind: 7, tongue: 5, shadow: 8 }, loyal: 38 },
  rustem: { name: "Rüstem Pehlivan", sex: "m", age: 60, traits: ["yigit", "comert", "dikbasli"], pot: { war: 9, mind: 3, tongue: 4, shadow: 1 }, loyal: 58 },
  kuntogdi: { name: "Küntogdı Bey", sex: "m", age: 50, traits: ["adil"], pot: { war: 4, mind: 8, tongue: 7, shadow: 3 }, loyal: 64 },
  odgurmis: { name: "Odgurmış", sex: "m", age: 55, traits: [], pot: { war: 1, mind: 9, tongue: 6, shadow: 2 }, loyal: 60 },
};
