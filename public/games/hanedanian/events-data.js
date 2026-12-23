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
