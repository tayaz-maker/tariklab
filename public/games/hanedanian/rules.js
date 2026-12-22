// Numbers and lists of the game, in one place. No text a player reads: names of
// skills, traits and places are resolved by the language layer from these keys.

export const SCHEMA_VERSION = 2;
export const LAST_YEAR = 100;
export const CALL_YEARS = 3;
export const ADULT = 16;
export const OTAG_VOTES = 5;
export const PLACE_VOTES = 2;
/** Votes behind the house at which it earns a greater name: hearth, camp, clan, principality, great principality, claimant. */
export const RANKS = [0, 6, 11, 17, 23, 28];
/** A province sends its voter only once it is calm. */
export const VOTE_ORDER = 45;
/** Every march wears the people out: order lost in all provinces of the marching house. */
export const WAR_WEARY = { take: 5, raid: 3 };
/** Raiders come at night: this share of the defence is all they meet. */
export const RAID_SURPRISE = 0.72;
/** An ally names you at the Kurultay only while the friendship is this warm. */
export const VOTE_LOVE = 65;

export const SKILLS = ["war", "mind", "tongue", "shadow"];

/** gold and soldiers a province gives, and how well it defends itself. */
export const LAND = {
  ova: { gold: 4, men: 60, def: 1 },
  orman: { gold: 3, men: 52, def: 1.18 },
  dag: { gold: 2, men: 46, def: 1.4 },
  bozkir: { gold: 3, men: 74, def: 0.94 },
  kiyi: { gold: 5, men: 44, def: 1.04 },
};

export const BUILDINGS = {
  market: { max: 3, cost: [14, 26, 42] },
  yard: { max: 3, cost: [14, 26, 42] },
  fort: { max: 3, cost: [16, 30, 48] },
};
export const MARKET_GOLD = 3;
export const YARD_MEN = 28;
export const FORT_GARRISON = 40;

/** What holding a named place is worth. */
export const PLACES = {
  otag: { votes: OTAG_VOTES, prestige: 1 },
  yayla: { votes: PLACE_VOTES, men: 60 },
  damar: { votes: PLACE_VOTES, attack: 0.1 },
  sedir: { votes: PLACE_VOTES, build: 0.25 },
  ocak: { votes: PLACE_VOTES, fort: 1 },
  han: { votes: PLACE_VOTES, gold: 6 },
  gecit: { votes: PLACE_VOTES, def: 0.4 },
  kule: { votes: PLACE_VOTES, sight: true },
  divan: { votes: PLACE_VOTES, prestige: 1 },
};

/**
 * Traits. skills add to the person; loyal shifts loyalty; the rest is read where
 * it matters (war deaths, births, order, income, health).
 */
export const TRAITS = {
  yigit: { war: 2, risk: 1.5 },
  urkek: { war: -2, risk: 0.5 },
  zeki: { mind: 2 },
  saf: { shadow: -2, loyal: 10 },
  kurnaz: { shadow: 2, loyal: -4 },
  hatip: { tongue: 2 },
  dikbasli: { war: 1, tongue: -1, loyal: -8 },
  hirsli: { war: 1, mind: 1, loyal: -18, claim: true },
  vefali: { loyal: 22 },
  comert: { tongue: 1, gold: -1, kin: 6 },
  cimri: { mind: 1, gold: 1, kin: -5 },
  zalim: { war: 1, order: -6, kin: -7 },
  adil: { order: 8, kin: 4 },
  hastalikli: { health: 1.9 },
  gurbuz: { war: 1, health: 0.6 },
  bereketli: { birth: 1.5 },
  kinci: { shadow: 1, loyal: -6 },
  ayyas: { war: -1, mind: -1 },
  ozan: { tongue: 1, prestige: 1 },
  bilge: { mind: 1, tongue: 1, teach: 1 },
  yarali: { war: -2, health: 1.3 },
  kardes_katili: { kin: -16, order: -3 },
};
/** Traits a child can be born with. Some exclude each other. */
export const BIRTH_TRAITS = ["yigit", "urkek", "zeki", "saf", "kurnaz", "hatip", "dikbasli", "hirsli", "vefali", "comert", "cimri", "zalim", "adil", "hastalikli", "gurbuz", "bereketli", "kinci", "ozan"];
export const OPPOSITES = [["yigit", "urkek"], ["saf", "kurnaz"], ["comert", "cimri"], ["zalim", "adil"], ["hastalikli", "gurbuz"], ["vefali", "hirsli"], ["vefali", "kinci"], ["zeki", "saf"]];

/** Rival temperaments: how often they march, how sure they want to be, what they build. */
export const ARCHETYPES = {
  akinci: { march: 0.8, sure: 0.54, build: "yard", raid: 0.45, talk: 0.25 },
  yayilmaci: { march: 0.74, sure: 0.57, build: "yard", raid: 0.2, talk: 0.35 },
  hirsli: { march: 0.7, sure: 0.58, build: "yard", raid: 0.2, talk: 0.45 },
  firsatci: { march: 0.6, sure: 0.66, build: "market", raid: 0.4, talk: 0.45 },
  kalebeyi: { march: 0.46, sure: 0.68, build: "fort", raid: 0.05, talk: 0.4 },
  tuccar: { march: 0.48, sure: 0.7, build: "market", raid: 0, talk: 0.7 },
};

export const RIVALS = [
  { key: "sedirli", name: "Sedirli", tamga: "sedir", type: "tuccar", hue: 3 },
  { key: "karakaya", name: "Karakaya", tamga: "kaya", type: "kalebeyi", hue: 7 },
  { key: "kizilbork", name: "Kızılbörk", tamga: "bork", type: "akinci", hue: 6 },
  { key: "turnayurt", name: "Turnayurt", tamga: "turna", type: "yayilmaci", hue: 1 },
  { key: "bozkandil", name: "Bozkandil", tamga: "kandil", type: "firsatci", hue: 2 },
  { key: "alazhan", name: "Alazhan", tamga: "ala", type: "hirsli", hue: 4 },
  { key: "akarsu", name: "Akarsu", tamga: "akarsu", type: "tuccar", hue: 5 },
  { key: "taskilic", name: "Taşkılıç", tamga: "kilic", type: "kalebeyi", hue: 9 },
  { key: "gokserce", name: "Gökserçe", tamga: "serce", type: "yayilmaci", hue: 8 },
  { key: "akkor", name: "Akkor", tamga: "kor", type: "akinci", hue: 0 },
];

/** Who the founder is: four openings that play differently. */
export const FOUNDERS = {
  akinci: { skills: { war: 8, mind: 3, tongue: 3, shadow: 2 }, traits: ["yigit"], men: 70 },
  imarci: { skills: { war: 3, mind: 8, tongue: 4, shadow: 2 }, traits: ["zeki"], gold: 35 },
  hatip: { skills: { war: 3, mind: 4, tongue: 8, shadow: 2 }, traits: ["hatip"], relation: 18, prestige: 10 },
  golge: { skills: { war: 3, mind: 3, tongue: 3, shadow: 8 }, traits: ["kurnaz"], gold: 15, sight: true },
};

export const DIFFICULTY = {
  easy: { men: 60, gold: 25, foe: 0.88, foeGold: 1, anger: 0.6, order: 6 },
  normal: { men: 0, gold: 0, foe: 1.07, foeGold: 1.42, anger: 1.15, order: -2 },
  hard: { men: -30, gold: -8, foe: 1.25, foeGold: 1.9, anger: 1.6, order: -8 },
};

/** One lasting house tradition is chosen each time a new head takes over. */
export const TRADITIONS = {
  demir: { attack: 0.1 },
  sur: { def: 0.18 },
  kervan: { gold: 0.18 },
  ocakbasi: { kin: 10 },
  bereket: { birth: 1.35 },
  adalet: { order: 10 },
  divan: { grip: 4 },
  soz: { talk: 0.12 },
  hancer: { plot: 0.14 },
  mektep: { teach: 1 },
  toy: { prestige: 2 },
  atli: { men: 0.15 },
};

export const MALE = ["Aybars", "Kutlu", "Tuğrul", "Alp", "Börü", "Kayra", "Bozan", "Sungur", "Turgay", "Alptekin", "Kubat", "Oğuz", "Tarkan", "Temir", "Yağız", "Çağrı", "Tayfur", "Arslan", "Saltuk", "Gündoğdu", "Karaca", "Dündar", "Orhun", "Ilgaz", "Batu", "Barlas", "Altan", "Ongun", "Tunga", "Korkut", "Uruz", "Salur", "Yigenek", "Basat", "Beyrek", "Ayaz", "Toygar", "Sencer", "Ediz", "Berke", "Tolga", "Erdem", "Kağan", "Göktuğ", "Yaman", "Doruk", "Atlıhan", "Umur", "Aydın", "Taylan"];
export const FEMALE = ["Umay", "Aybüke", "Tomris", "Banu", "Selcen", "Burla", "Gökçe", "İlbilge", "Asena", "Ayça", "Almıla", "Bengü", "Çiçek", "Günay", "İpek", "Ceren", "Yıldız", "Aysuda", "Bige", "Törehan", "Sırma", "Kumru", "Nazlı", "Esen", "Ayla", "Özge", "Günçiçek", "Karaçiçek", "Selvi", "Gülce", "Turna", "Defne", "Sevinç", "Meral", "Ceylan", "Aytolun", "Ülgen", "Pınar", "Sedef", "Yağmur", "Dilek", "Menekşe", "Elçin", "Suna", "Balkız", "Hüma", "Lale", "Zümrüt", "Aslı", "Nergis"];

/** Yearly chance of dying of age or illness. */
export function mortality(age) {
  if (age < 3) return 0.035;
  if (age < 16) return 0.006;
  if (age < 40) return 0.005;
  if (age < 50) return 0.013;
  if (age < 60) return 0.032;
  if (age < 68) return 0.075;
  if (age < 76) return 0.14;
  if (age < 84) return 0.24;
  return 0.4;
}
