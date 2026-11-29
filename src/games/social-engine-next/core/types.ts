// SOCIAL ENGINE (rebuild) — shared state types. The whole World must stay plain JSON:
// it is what gets saved, replayed in tests and compared for determinism.

export type Look = {
  skin: number;
  hair: number;
  style: number;
  top: number;
  bottom: number;
  build: number;
  extra: number;
};

export type JobKind = "vendor" | "hidden" | "route" | "waiter" | "busk" | "commute";

export type Job = {
  kind: JobKind;
  label: string;
  /** Minute of day the shift starts (for commuters: the ferry they catch). */
  start: number;
  end: number;
  /** Bitmask, bit 0 = Monday … bit 6 = Sunday. */
  days: number;
  spot?: string;
  door?: [number, number];
  place?: string;
  route?: string;
  /** Optional second shift on the same day, [start, end). */
  alt?: [number, number];
  /** What a vendor sells to the player, by item id. */
  sells?: string[];
};

export type Act = {
  type: string;
  until: number;
  spot?: string;
  data?: number;
};

export type Npc = {
  id: string;
  name: string;
  title: string;
  age: number;
  look: Look;
  home: string;
  job: Job | null;
  wake: number;
  bed: number;
  hobbies: string[];
  social: number;
  x: number;
  y: number;
  fx: number;
  fy: number;
  /** Building id while indoors out of sight, "away" while across the water. */
  hidden: string | null;
  path: number[];
  pi: number;
  speed: number;
  ox: number;
  oy: number;
  act: Act;
  goal: Act | null;
  hunger: number;
  money: number;
  rel: Record<string, number>;
  chatCd: number;
  commuted: number;
  wp: number;
  meals: number;
  mealDay: number;
  mealMask: number;
};

export type Cat = {
  id: string;
  name: string;
  coat: number;
  hx: number;
  hy: number;
  x: number;
  y: number;
  fx: number;
  path: number[];
  pi: number;
  act: string;
  until: number;
};

export type Met = { n: number; day: number; facts: number; small: number; news: number; treat?: number };

/** Who the player was before the ferry: chosen or rolled when the game starts. */
export type Bio = { age: number; origin: string; faith: string; converted: boolean };

/** The role-playing values, each 0–100. They move with what the player does and, in turn,
 * change how the street treats the player. */
export type Stats = {
  /** Standing: whether people take your word. */
  itibar: number;
  /** How widely you are known, for good or ill. */
  taninirlik: number;
  /** Ease with people. */
  sosyallik: number;
  /** Pull with offices, clerks and officials. */
  nufuz: number;
  moral: number;
  saglik: number;
  /** Bodily strength. */
  guc: number;
};

/** A parcel the player has agreed to carry from one neighbour to another. */
export type Errand = { from: string; to: string; what: string; pay: number; due: number };

/** Monthly rent for the flat: when the next month falls due and what is still owed. */
export type Rent = { due: number; owed: number; since: number };

export type Player = {
  name: string;
  look: Look;
  x: number;
  y: number;
  fx: number;
  fy: number;
  mx: number;
  my: number;
  run: boolean;
  moving: boolean;
  hunger: number;
  energy: number;
  money: number;
  seat: string | null;
  sleepUntil: number;
  met: Record<string, Met>;
  done: Record<string, number>;
  pets: number;
  errand: Errand | null;
  /** Day the daily errand count belongs to, and how many were taken that day. */
  jobDay: number;
  jobs: number;
  /** Fish in the bucket, waiting to be sold. */
  fish: number;
  rent: Rent;
  bio: Bio;
  stats: Stats;
};

export type Chat = { a: string; b: string; start: number; until: number; seed: number; topic: number };

export type Feed = { m: number; text: string };

export type ConvoOpt = { id: string; label: string };

export type Convo = {
  npc: string;
  text: string;
  opts: ConvoOpt[];
  turns: number;
  start: number;
  hurry: boolean;
};

export type Weather = { kind: "clear" | "cloudy" | "rain"; from: number; to: number };

export type World = {
  v: number;
  seed: number;
  rng: number;
  tick: number;
  player: Player;
  npcs: Npc[];
  cats: Cat[];
  /** spot id → occupant id */
  spots: Record<string, string>;
  chats: Chat[];
  feed: Feed[];
  weather: Weather;
  convo: Convo | null;
  tills: Record<string, number>;
  feedUntil: number;
  toast: { text: string; tick: number } | null;
};
