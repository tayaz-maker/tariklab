/**
 * Time passes for the family as well. Parents and the elders of the house grow
 * old with the player, and one day they are gone. The age is fixed for each life,
 * so a reload never changes it, and nobody leaves while the player is young.
 * The week itself is told by a quiet story; a year later there is one more.
 */
import { addMemory } from "./state.js?v=10";

/** Years a person lives, from and to. Parents are 24 and 28 years older than the player. */
const OMUR = { baba: [70, 88], anne: [74, 92], dede: [80, 92], nine: [82, 95], amca: [72, 88], teyze: [74, 91] };
const FARK = { anne: 24, baba: 28 };
const OLAY = { anne: "veda_anne", baba: "veda_baba" };
const YILLIK = 48;

const hash = (text) => { let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ (h >>> 15)) >>> 0; };
const kimlik = (state, id) => `${state.meta?.gameId || ""}|${state.meta?.createdAt || ""}|${state.lifetime?.generation || 1}|${id}`;
export const hayatta = (state, id) => { const p = state?.people?.find((x) => x.id === id); return Boolean(p) && p.deceased !== true; };
/** The goodwill of somebody who can still be asked for something. */
export const canliBag = (state, id) => (hayatta(state, id) ? state.relationships?.[id] || 0 : 0);

/** Age of a relative this year; null for people whose age the game does not follow. */
export function akrabaYasi(state, id) {
  if (FARK[id] != null) return state.player.age + FARK[id];
  const person = state.people?.find((p) => p.id === id);
  return Number.isFinite(person?.age) && OMUR[id] ? person.age + Math.max(0, state.time.year - (state.meta?.startYear || state.time.year)) : null;
}
export function akrabaOmru(state, id) {
  const [from, to] = OMUR[id];
  return from + (hash(kimlik(state, id)) % (to - from + 1));
}

/** Runs once a week. Returns the stories that begin; at most one loss in half a year. */
export function processFamilyTime(state) {
  if (state.lifetime?.death || state.player.age < 24) return [];
  const last = state.flags.sonVeda || 0;
  if (last && state.time.absoluteWeek - last < YILLIK / 2) return [];
  for (const id of Object.keys(OMUR)) {
    if (!hayatta(state, id)) continue;
    const age = akrabaYasi(state, id), life = akrabaOmru(state, id), week = 1 + (hash(`${kimlik(state, id)}|hafta`) % 44);
    if (age == null || age < life || (age === life && state.time.absoluteWeek % YILLIK < week)) continue;
    const person = state.people.find((p) => p.id === id);
    person.deceased = true; person.available = false;
    state.flags.sonVeda = state.time.absoluteWeek;
    if (id === "anne" && state.flags.pocket?.familyDebt) state.flags.pocket.familyDebt = null;
    addMemory(state, id === "anne" ? "Anneni kaybettin." : id === "baba" ? "Babanı kaybettin." : `${person.name} aranızdan ayrıldı.`, "important");
    state.openCases.push({ id: `veda-${id}-${state.time.absoluteWeek}`, type: "veda", eventId: "veda_yil", createdWeek: state.time.absoluteWeek, dueWeek: state.time.absoluteWeek + YILLIK, status: "pending", payload: { personId: id, playerKnown: false } });
    return [OLAY[id] || "veda_buyuk"];
  }
  return [];
}

const secim = (id, label, health, memory) => ({ id, label, effects: { health, memory, importance: "important" } });
export const YAS_EVENTS = [
  {
    id: "veda_baba", repeat: "repeatable", condition: () => false,
    title: "Babanı kaybettin",
    text: "Telefon sabaha karşı çaldı. Baban uykusunda gitmiş. Ceketi hâlâ kapının arkasında asılı.",
    choices: [secim("son-gorev", "Cenazesinde en önde yürü", { stress: 10, energy: -12 }, "Babanı son yolculuğuna uğurladın."), secim("esya", "Eşyalarını kendi elinle topla", { stress: 7, energy: -8 }, "Babanın eşyalarını tek tek topladın. Saatini sakladın."), secim("sus", "Kimseyle konuşma", { stress: 15 }, "Babanın ardından uzun süre konuşmadın.")],
  },
  {
    id: "veda_anne", repeat: "repeatable", condition: () => false,
    title: "Anneni kaybettin",
    text: "Telefonu açtığında kimse konuşamadı, anladın. Annen bu sabah gitti. Buzdolabında senin için ayırdığı bir kap yemek duruyor.",
    choices: [secim("son-gorev", "Yanında ol, helalleş", { stress: 10, energy: -12 }, "Annenle helalleştin."), secim("mutfak", "Mutfağında bir süre otur", { stress: 7, energy: -6 }, "Annenin mutfağında akşama kadar oturdun."), secim("sus", "Kimseyle konuşma", { stress: 15 }, "Annenin ardından uzun süre konuşmadın.")],
  },
  {
    id: "veda_buyuk", repeat: "repeatable", condition: () => false,
    title: "Ailenin bir büyüğü gitti",
    text: "Haber akşam geldi. Bayram sofrasında artık bir sandalye boş kalacak.",
    choices: [secim("git", "Aileyle birlikte ol", { stress: 5, energy: -8 }, "Büyüğünüzün cenazesinde ailenin yanındaydın."), secim("ara", "Gidemedin, herkesi tek tek ara", { stress: 7, energy: -3 }, "Cenazeye gidemedin, herkesi tek tek aradın.")],
  },
  {
    id: "veda_yil", repeat: "repeatable", condition: () => false,
    title: "Bir yıl oldu",
    text: "Mezarın başında otlar uzamış. Yanında getirdiğin suyu toprağa döktün.",
    choices: [secim("otur", "Biraz otur, haberleri anlat", { stress: -10, energy: -3 }, "Mezarın başında oturup bir yılı anlattın."), secim("don", "Duanı et, dön", { stress: -4 }, "Mezarı ziyaret ettin.")],
  },
];
