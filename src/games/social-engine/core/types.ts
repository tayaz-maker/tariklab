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
  /** What a life has put there besides (sim/body/wear.ts, EK): stubble, ink, shadows under the eyes, shoulders, a colour on the nails. */
  ek?: number;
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
  /** Down with the flu until this minute: stays at home. */
  flu?: number;
  /** Just over a flu: not caught again before this minute. */
  fluSafe?: number;
  /** Knocked down: laid up at home until this minute. */
  hurt?: number;
  /** Out on their scooter just now; and the tick until which they will not jump aside again. */
  rides?: boolean;
  dodge?: number;
  /** A tram journey under way: waiting at stop `a` (or aboard, once `on`), bound for stop `b`, and the walk to finish after. */
  /** The post they had before the player moved to another quarter with them. */
  isi?: Job | null;
  tram?: { a: number; b: number; x: number; y: number; goal: Act; exact: boolean; on: boolean } | null;
  /** What they remember of the player: what it was, when, and how it weighs (−10 to 10). */
  mem?: Mem[];
  /** The rumours that have reached them, by number. */
  knows?: number[];
  /** What they are after in their own life. */
  aim?: Aim;
  /** The luck of somebody who has come later is their own: whoever was here before goes on as they would have (sim/engine.ts). */
  rg?: number;
  /** How many have had this name on the bell before them, since which year, and whose child they are to the last (sim/people/comers.ts). */
  gen?: number;
  since?: number;
  kin?: string;
  /** The quarter they live in, if it is not Daramcık (world/areas). */
  area?: string;
  /** What they ask of the player for a thing, against what they ask of others. */
  deal?: number;
  /** Times the player has bought something from them today (day × 100 + times). */
  custom?: number;
};
export type Mem = { k: string; m: number; v: number };
/** Something being said: about whom ("sen" for the player), when it began, and what it does to their name. */
export type Rumour = { id: number; k: string; who: string; text: string; m: number; v: number; /** Who began it, if it was the player. */ mine?: boolean };
/** A purpose: which (`aims.ts`), how near it is, and what has been done about it. */
export type Aim = { k: string; p: number; st: "yolda" | "oldu" | "olmadi"; since: number; /** The player has been told; has given so many times; has offered to speak for them. */ told: number; given: number; spoke: number };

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

/** A dog of the street, or of the house: like a cat, but where it walks along with somebody it goes over their steps (sim/people/kopek.ts). */
export type Dog = Cat & { iz?: number[] };

export type Met = {
  n: number; day: number; facts: number; small: number; news: number; treat?: number; shovel?: number; laf?: number;
  /** The day small talk was made a second time, and the day the player was told only what everybody knows. */
  again?: number; lore?: number;
};

/** Who the player was before the ferry: chosen or rolled when the game starts. */
export type Bio = {
  age: number; origin: string; faith: string; converted: boolean;
  /** "k" a woman, "e" a man; an older life is asked once (ui/app.ts) and has none until then. */
  sex?: "k" | "e";
  /** Born in Poland: which of its pasts (world/family/pl.ts); `origin` is what it is like underneath. */
  kok?: string;
  /** The house and the town that were chosen for it (world/family/kin.ts); left out, the seed decides. */
  ev?: string;
  town?: string;
  /** The minute they were born, for whoever took over from a parent (sim/family/heir.ts). */
  born?: number;
};
/** Schooling: how far one has got, what hangs on the wall, and where one is enrolled now. */
export type Schooling = {
  /** 0 none, 1 a school-leaving certificate, 2 two years of college, 3 a degree. */
  level: number;
  docs: string[];
  at: {
    id: string;
    /** The term one is in (from 0), when it began, the steps done in it, and the minute of its examination. */
    term: number; since: number; steps: number; exam: number;
    /** 1: this is the second and last go at it. */
    again: number;
    /** The month the fee has been paid for (year × 12 + month), and since when nothing has been paid. */
    paid: number; frozen: number;
    /** The last day a lesson was accounted for, and the last day one sat over the books at home. */
    day: number; read: number;
    marks: number[];
    /** On a grant: no fees, and a sum each month. */
    burs: boolean;
    /** Two who sit nearby. */
    pals: string[];
    /** Where one pays by the term: how many have been paid for (sim/work/sgh.ts). */
    harc?: number;
  } | null;
  /** Terms finished at a school that was left. */
  left: Record<string, number>;
  f: Record<string, number>;
};
/** Military service, asked of men between twenty and forty-one. */
export type Service = {
  /** "" not called yet; called; put off; a day is set; serving; done; the day went by without them; never asked. */
  st: "" | "cagri" | "tecil" | "sevk" | "gorevde" | "yapti" | "kacak" | "muaf";
  /** When what comes next is due: the letter, the last day to answer it, the end of a postponement, the day to leave. */
  due: number;
  /** When it ends, and when something next comes up there. */
  until: number; next: number;
  /** How often it was put off without a school. */
  put: number;
  /** What became of the room, who said they would wait, what post was left behind, and whom one got to know there. */
  home: "" | "bosalt" | "ode" | "birak"; rent: number;
  wait: string;
  job: { post: string; rung: number; note: number } | null;
  pal: string;
  f: Record<string, number>;
};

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
  /** Inner strength: faith for the faithful, composure for the rest. */
  maneviyat: number;
  moral: number;
  saglik: number;
  /** Bodily strength. */
  guc: number;
};

/** The six role-playing attributes, each 1–10, raised by doing. */
export type Attr = "irade" | "beden" | "zihin" | "karizma" | "sokak" | "maske";
/** The role-playing layer: attributes and what each has learnt towards its next point, the character's
 * level and experience towards the next, unspent skill points, the steps of the tree taken, the two
 * traits chosen at the start, whether a rucksack is carried, and the last day a book was read. */
export type Rpg = {
  attr: Record<Attr, number>;
  axp: Record<Attr, number>;
  xp: number;
  level: number;
  points: number;
  perks: string[];
  traits: string[];
  canta: boolean;
  readDay: number;
};

/** A parcel the player has agreed to carry from one neighbour to another. */
export type Errand = { from: string; to: string; what: string; pay: number; due: number };

/** Monthly rent for the flat: when the next month falls due and what is still owed. */
export type Rent = { due: number; owed: number; since: number };

/** Where the first morning has got to: at the door, on the way to the tea house, with an envelope on offer, then Nuri amca. */
export type Opening = { at: "kapi" | "cay" | "zarf" | "nuri" | ""; since: number; f: Record<string, number> };

// ---- the telephone (sim/phone.ts) -----------------------------------------------------------------
/** One message: who it is from (a neighbour's id, or an office's), what it says, what can be answered until when, and
 * what was. `kind` and `ref`/`n` tell the rules what an answer does. */
export type Msg = { id: number; from: string; m: number; text: string; kind: string; ref?: string; n?: number; opts?: ConvoOpt[]; until?: number; mine?: string; read?: boolean };
/** A place to be on a job, and what it is called. */
export type Stop = { x: number; y: number; name: string };
/** Work offered on the telephone, and under way once taken: where to be, in order, and by when. */
export type Gig = {
  id: number; kind: string; from: string; what: string; pay: number;
  /** What it takes: nothing, two wheels, or a car. */
  need: "" | "teker" | "araba";
  stops: Stop[]; at: number;
  /** Minutes allowed once taken (deliveries), or how long the work itself lasts (shifts). */
  mins: number;
  /** A shift's starting minute. */
  start?: number;
  /** The offer lapses, and once taken the job is due. */
  until: number; due: number;
};
/** Somebody the player has agreed to meet: when, where, and whether they have set out, arrived or been met. */
export type Meet = { who: string; m: number; place: string; x: number; y: number; st: "soz" | "yolda" | "bekliyor"; /** At the player's own flat. */ home?: boolean; /** The minute they sat down to wait. */ at?: number; /** They have written that they are running late. */ late?: boolean; /** How often the player has put it off. */ put?: number };
/** Money between the player and a neighbour: above zero they owe the player, below it the player owes them. */
export type Iou = { who: string; v: number; due: number };
export type Phone = {
  /** The plan is paid up to this minute; after it the telephone only receives. */
  plan: number;
  /** Neighbours whose numbers are in it, in the order they were given. */
  who: string[];
  msgs: Msg[];
  next: number;
  /** The day each was last rung, and until when each has said where they are. */
  rang: Record<string, number>;
  seen: Record<string, number>;
  /** A call under way. */
  call: { who: string; text: string; opts: ConvoOpt[]; n: number } | null;
  offers: Gig[];
  gig: Gig | null;
  /** Marks for the last jobs, one to five. */
  stars: number[];
  meets: Meet[];
  ious: Iou[];
  /** Which story scene each person has already written about, and small counters the rules keep. */
  told: Record<string, string>;
  f: Record<string, number>;
};

// ---- wheels (sim/street/wheels.ts) --------------------------------------------------------------------------
/** A vehicle: where it stands or goes, which way it points (radians, clockwise from east), what is left in its tank
 * (0–1) and of it (0–100), and whose it is. */
export type Wheels = {
  id: number; k: string; x: number; y: number; a: number; v: number; fuel: number; cond: number; col: number;
  /** Remaining percentages, first recorded on the road (sim/street/bakim.ts). */
  bakim?: { lastik: number; fren: number; aku: number };
  how: "own" | "rent" | "stolen" | "other";
  /** A hired one goes back at this minute. */
  until?: number;
  /** The neighbour it belongs to. */
  from?: string;
  /** Insured until this minute; a good lock; up for sale since, at this price. */
  tax: number;
  /** Looked at once in two years; good until this minute (sim/street/trafik.ts). */
  mua?: number;
  lock?: boolean;
  sale?: { ask: number; since: number };
  /** Taken away by the tow truck. */
  towed?: boolean;
  /** What has been done to it (sim/street/garage.ts), and how much the police still look for it, from nought to one. */
  mod?: string[];
  iz?: number;
  /** In a workshop until this minute, for this; or behind the player's own garage door. */
  usta?: { k: string; until: number };
  garaj?: boolean;
  /** With Emanetçi Münir until it is fetched (sim/crime/shade.ts). */
  rehin?: boolean;
  /** Hired by the minute since then, and for how many minutes nobody has sat on it (sim/street/dama.ts). */
  dk?: number;
  bos?: number;
};
/** A yellow car on its way, at the kerb, with the player in it or going home again (sim/street/dama.ts): who drives, where to and what it will be called. */
export type Taksi = {
  st: "yolda" | "bekler" | "tasir" | "gider"; who: number; c: Wheels; at: [number, number]; to: [number, number]; yol: [number, number][]; ad: string;
  /** Beyond the last local turn, the quarter to enter by road. */
  semt?: string;
  m: number; son: number; ucret: number; laf?: number; sordu?: 1; oldu?: 1; bitti?: 1;
};

/** Something bought for the flat, and the cell its near corner stands on. */
export type Placed = { id: number; k: string; x: number; y: number };
/** What the player has made of their flat (sim/family/house.ts): what stands there, what is still in its box, what is better
 * than it was, what is on its way, and who is visiting. */
export type House = {
  items: Placed[];
  box: string[];
  up: Record<string, number>;
  next: number;
  rev: number;
  orders: { k: string; m: number }[];
  /** Boxes on their way over a border, and when they come. */
  palet?: { m: number; k: string[] };
  /** The day each thing was last used: the first time in a day does the most good. */
  used: Record<string, number>;
  doing: string | null;
  guest: { who: string; until: number; did: string[] } | null;
  /** The rented flat's own: what is broken in it, the works going on, the colour of its walls. (An owned one keeps these with its deed.) */
  faults?: Broken[];
  work?: Works | null;
  look?: { wall?: string; floor?: string };
  /** How long nobody has cleaned (0 to 100); who is on the way to the door; a bag on the handle, a dish just handed over; when who was last inside. */
  dirt?: number;
  call?: { k: "yemek" | "temizlik"; what: string; who: string; at: number } | null;
  bag?: { m: number; what: string } | null;
  meal?: string;
  eyes?: Record<string, number>;
  /** Whoever is in the flat and is not a neighbour: where they stand, what they are at and until when, and which way they turn when
   *  they get there; `out`: they are leaving. */
  folk?: { id: string; x: number; y: number; fx: number; fy: number; path: number[]; pi: number; until: number; pose: "idle" | "sit" | "tea" | "work" | "uyku"; to: [number, number]; out?: 1 }[];
  /** Children out of doors; the one the player leads by the hand (whose number it is, from one), and where they are. */
  sokak?: House["folk"];
  el?: number;
  yan?: NonNullable<House["folk"]>[number];
  /** What came of the half hour with a child that is just going by. */
  laf?: string;
};
/** The closed house in Kadıköy (sim/play/kayip.ts): nights listened at its door and the last of them; since when a member, and which answer was given; nights
 *  inside and the last one; broadcasts, the last one, and how many listen; which callers have been answered (`id:1` well, `id:0` not) and when; which piece comes
 *  next; how far the third line has come, how near, and how it ended; what has gone back to whom from the shelf, and what one carries of it. */
export type Kayip = {
  duydu: number; son: number; uye?: number; ne: number; geldi: number; iceri: number; yayin: number; yayinGece: number; dinleyen: number;
  arayan: Record<string, number>; soz: number; sessiz: number; y: number; bitti?: string; raf: string[]; el?: string; donus?: 1; plak?: number; dinledi?: number; rutbe: number;
};
/** Work asked for by a neighbour: which craft and what, for how much, how many minutes it takes and how many are in it, and by when. `st`: 0 asked,
 *  1 taken. `polish`: hours put in after it was finished; `back`: it has come back once. */
export type Order = { id: number; craft: string; who: string; what: number; pay: number; need: number; done: number; due: number; st: 0 | 1; polish: number; back: number; took?: number };
export type Garment = { id: number; k: string; col: number };
/** The player's clothes (sim/body/wear.ts): all of them, what is on, how dirty it is; the person under them. */
export type Closet = {
  has: Garment[];
  on: { ust: number; dis: number | null; alt: number; bas: number | null };
  kir: number;
  next: number;
  base: Look;
  /** Who has already remarked on the present clothes; how often they have been changed; the last visit to the barber. */
  seen: Record<string, number>;
  rev: number;
  trim: number;
  /** How grey the hair has become (sim/body/age.ts), and until when a dye covers it. */
  gri?: number;
  boya?: number;
};

// ---- the day as the player would have it (sim/time/routine.ts) ---------------------------------------------
/** What each day is made of, and whether the character is living by it just now. */
export type Routine = {
  /** The character goes by it; the player's own hand on the stick takes the wheel back. */
  on: boolean;
  /** Minutes of the day: when the alarm rings and when the light goes out. */
  wake: number;
  bed: number;
  /** What for, between which hours, on which days (bit 0 = Monday). */
  work: { k: "cikar" | "kapi" | "balik" | "yok" | "isim"; from: number; to: number; days: number };
  food: "ev" | "disari" | "ucuz";
  sport: { k: "idman" | "mac" | "kosu" | "halter" | "salon" | "yok"; days: number };
  free: "dost" | "kahve" | "sahil" | "ev" | "cocuk" | "heves";
  /** What is said to an invitation: the player is asked, the character goes if they can, or says it will not do. */
  invite: "sor" | "git" | "yok";
  /** Rent, bills, medicine and groceries are seen to without asking, as long as there is money. */
  pays: boolean;
  /** What becomes of whatever is left over at the bank: it stays, or goes to a time deposit, into gold or into dollars on the sixth of the month. */
  save?: "dur" | "vadeli" | "altin" | "dolar";
  /** What does not stop the passing of time: "selam", "mesaj", "para" or "saglik". */
  quiet: string[];
  /** What they are at. */
  at: Chore | null;
  /** When things were last done or last failed, by a short key. */
  f: Record<string, number>;
};
/** One thing being done: what, how far along, until when it is worth trying, and where or with whom. */
export type Chore = { k: string; st: number; until: number; x?: number; y?: number; who?: string; n?: number; /** The tick to wait for before the next word or move. */ t?: number; /** Ticks without getting anywhere, and where that was. */ still?: number; lx?: number; ly?: number; /** What is left of the way there, and the cell it leads to. */ way?: number[]; to?: number };

// ---- a post with a wage (sim/work/career.ts) ----------------------------------------------------------------
export type Career = {
  job: {
    /** Which post (world/work/jobs.ts) and which rung of its ladder. */
    post: string; rung: number;
    /** When it was begun, when the present rung was reached, when the trial ends, and whether it has been ruled on. */
    m: number; up: number; trial: number; tried?: boolean;
    /** What the boss thinks, 0..100. */
    note: number;
    /** Off the books: paid in the hand, nothing paid in. */
    off: boolean;
    /** The monthly wage. */
    pay: number;
    /** The last working day accounted for, whether worked, missed or excused. */
    day: number;
    /** The minute they clocked in, 0 when not at work. */
    in: number;
    /** Days missed this month without a word; days late all told; days to be paid at the next reckoning. */
    miss: number; lates?: number; worked: number; since: number;
    /** Days of paid leave left; away until this day. */
    leave: number; away: number;
    /** How things stand with whoever works alongside. */
    mate?: number;
    /** How high prices stood when the wage was last agreed on (core/prices.ts); left out, as in 2017. */
    lev?: number;
  } | null;
  /** What has come up and waits for an answer: a moment at work, a question at an interview, an empty chair, the new year;
   *  an examination (sim/work/school.ts); something about military service (sim/work/service.ts); something in one's own shop
   *  (sim/work/shop.ts), with the neighbour it is about for its id; or at home and from home (sim/family/family.ts, household.ts, wedding.ts). */
  at: { k: "an" | "gorusme" | "terfi" | "zam" | "sinav" | "asker" | "dukkan" | "kiraci" | "kapi" | "aile" | "para" | "takvim" | "isbasi" | "icerde" | "can" | "nizam" | "huy" | "un" | "mah" | "hal" | "aks" | "dis" | "tasin" | "kulup"; id: string; m: number; what?: string; step?: number; score?: number; rung?: number } | null;
  /** The minute of today's moment, 0 for none. */
  next: number;
  /** An interview agreed on, and who put in a word. */
  seek: { post: string; m: number; ref: string } | null;
  /** Weeks worked in each trade. */
  exp: Record<string, number>;
  /** Days insured, and since when. */
  days: number; first: number;
  past: { post: string; rung: number; from: number; to: number; why: string }[];
  dole: { until: number; pay: number; next: number } | null;
  /** A month's pension, 0 before it. */
  pension: number;
  f: Record<string, number>;
};

/** Goods that came on one day, and how many of them are left. */
export type Batch = [n: number, day: number];
/** Somebody who works for the player: the wage in the hand, on the books or not, how they get on (0..100), and the work and
 * the hours they had before. */
export type ShopHand = { who: string; pay: number; ins: boolean; note: number; since: number; off: number; old: { job: Job | null; wake: number; bed: number }; /** How high prices stood when it was agreed on. */ lev?: number };
/** Something left to be mended: what it is, for how much, how much work is still in it, and the day it was promised for. */
export type Repair = { id: number; who: string; k: string; price: number; parts: number; left: number; due: number; st: "bekliyor" | "hazir" };
/** A branch shares the main shop's trade and decisions. The quarter, not a particular floor plan, identifies it. */
export type Sube = {
  semt: string;
  mudur: string;
  /** First morning after fitting out or replenishing an empty till, in minutes. */
  ready: number;
  /** Last day accounted for and last day the owner checked the books. -1 until the first time. */
  last: number;
  denetim: number;
  /** A non-positive till means the shutters are down. Excess charges can be reclaimed once, in person. */
  kasa: number;
  eksik: number;
  /** Last day's turnover, expenses, paying customers and items wanted but not on hand. */
  ciro: number;
  gider: number;
  musteri: number;
  yok: number;
  /** The neighbour who made the first purchase. */
  ilk?: string;
  /** Last narrated midnight on which the local customers were paid. */
  yevmiye?: number;
};
/** A shop of the player's own (sim/work/shop.ts): where it is, what it sells, what stands in it and how it goes. */
export type Shop = {
  at: string;
  kind: string;
  subeler?: Sube[];
  name: string;
  since: number;
  /** The minute from which it can open. */
  ready: number;
  open: [number, number];
  days: number;
  fix: Placed[];
  up: Record<string, 1>;
  box: string[];
  next: number;
  rev: number;
  stock: Record<string, Batch[]>;
  /** The step of its price beside the fair one (world/work/shops.ts: STEPS). */
  price: Record<string, number>;
  /** How many are made or brought in every morning. */
  pots: Record<string, number>;
  /** Orders and mornings looked after without being asked. */
  auto: boolean;
  coming: { m: number; goods: Record<string, number>; sum: number }[];
  /** What is owed to the wholesaler and since when; whether orders go on the tab. */
  tab: number;
  tabDue: number;
  onTab: boolean;
  till: number;
  /** Bills that could not be paid, and how many months in a row. */
  owe: number;
  red: number;
  book: Record<string, { sum: number; since: number }>;
  /** Who is written down in the book: nobody, friends, anybody. */
  trust: 0 | 1 | 2;
  /** The good name of the shop, 0..100. */
  ad: number;
  habit: Record<string, number>;
  /** When each neighbour next thinks of coming. */
  due: Record<string, number>;
  hands: ShopHand[];
  jobs: Repair[];
  today: { sales: number; cost: number; n: number; lost: number; /** What those who came thought of it, added up (0–100 each). */ glad: number; waste: number; sold: Record<string, number>; miss: Record<string, number> };
  log: { d: number; sales: number; cost: number; n: number; lost: number; sold: Record<string, number>; miss: Record<string, number> }[];
  month: { sales: number; cost: number; out: number };
  last: number;
  boost: number;
  /** What was said at the counter last: by whom, which kind of thing (world/work/shops.ts: SAYS) and about what. */
  said?: { who: string; k: string; ware: string; m: number };
  f: Record<string, number>;
};
export type Player = {
  name: string;
  look: Look;
  x: number;
  y: number;
  fx: number;
  fy: number;
  /** Held pedal input, released when a save is opened. */
  brake?: boolean;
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
  school: Schooling;
  service: Service;
  stats: Stats;
  fin: Fin;
  /** Things carried, by item id. */
  /** What is not on one: behind the cupboard at home, and under the carpet of a boot, by the car (sim/crime/ad.ts). */
  zula?: { ev?: Record<string, number>; car?: Record<string, Record<string, number>> };
  inv: Record<string, number>;
  body: Body;
  law: Law;
  bets: Bet[];
  bj: Blackjack | null;
  poker: Poker | null;
  /** Why the player is out of the world for a while (asleep is the default): a cell, a ward, a night out, a tram. */
  held: string | null;
  /** How chilled the player is, 0..100: rises outdoors in deep winter, falls quickly indoors. */
  cold?: number;
  /** A tram journey under way: from which stop to which, and the minutes it starts and ends. */
  ride?: { a: number; b: number; m0: number; m1: number; sneak?: boolean } | null;
  /** A tram pass, good until this minute. */
  tramPass?: number;
  /** Kilos of coal in the flat's coal store (stove-heated flats). */
  coal?: number;
  /** An unpaid gas bill: while it stands the boiler is cut off (boiler-heated flats). */
  gas?: number;
  home: Home;
  /** A move to another quarter that has been signed for (sim/family/tasinma.ts): where to, what size of rooms, for how much, when the lorry is at the door;
   *  `adim` 1: on the way; `mulk`: a flat of one's own; `soz`: who was promised a visit. */
  kayip?: Kayip;
  /** A table that is open in a pavyon (sim/play/mekan.ts): which, on which night, what has been put on it so far, and what is asked for it when one gets up. */
  masa?: { y: string; g: number; tl: number; sise: number; istek: number; konuk?: 1; sor?: 1; ode?: number; dedi?: 1 };
  mudur?: Mudurun;
  /** The one property of a quarter that is no flat: an old han, a yacht, a house on the island (sim/money/ozel.ts). */
  ozel?: Ozel[];
  racon?: Record<string, RaconHal>;
  /** A thing on a counter of the covered bazaar that is being haggled over, today (sim/play/semtoyun.ts). */
  /** What one has for the air and the border: a seat for a day to come, a suitcase that is still somewhere else (sim/street/ucus.ts); a permit to live in another country, whose citizen one is
   *  if not Turkey's, where one is a guest since which day (`kisa`: on the stamp), the stays on the stamp from day to day, and until when one is not let in (sim/street/sinir.ts). The passport and the stamp are in `yol`. */
  ucus?: { bilet?: import("../sim/street/ucus.ts").Bilet; kayip?: number; izin?: { ulke: "tr" | "pl"; id: string; bit: number }; yurt?: "tr" | "pl"; girdi?: { ulke: "tr" | "pl"; g: number; kisa?: true }; kal?: [number, number][]; yasak?: number;
    /** At the office for foreigners (sim/street/daire.ts): one's number for a day; papers in hand and until when; what has been asked for and when it is answered; every permit one has had, from day to day; a second citizenship. */
    sira?: { g: number; no: number }; kagit?: Record<string, number>; basvuru?: { ulke: "tr" | "pl"; id: string; m: number; /** The day it was handed in. */ g: number }; gecmis?: [id: string, bas: number, son: number][]; cifte?: "tr" | "pl";
    /** Work in Warsaw (sim/money/varsova.ts): the post that is kept for whoever waits for a card, and until when; how many wages were paid there on the books in a year. */
    soz?: { id: string; rung: number; bit: number; dedi?: 1 }; pit?: Record<string, number>;
    /** Until when the visa from the telephone lets somebody born in Poland into Turkey (sim/street/gurbet.ts). */
    evize?: number;
    /** From which minute on the registry office in Warsaw marries them, once the paper is in (sim/family/wedding.ts). */
    nikah?: number };
  /** Polish (sim/street/lehce.ts): how well each word is known, a digit for each; the day of the last lesson; what is being asked; the day of the examination; the paper. */
  dil?: { k: string; g: number; d?: { l: number[]; n: number; o: number[]; ters?: boolean; sinav?: true }; sinav?: number; b1?: true };
  /** Under the open sky (sim/play/acikhava.ts): how many steps of each have gone well, the best hand (of a hundred), the day it was finished; hills, nights in a tent; the jar in the wreck: 1 found, 2 told of, 3 sold, and since when. */
  acik?: { d: Record<string, { n: number; en?: number; bit?: number }>; zirve: string[]; kamp: number; testi?: 1 | 2 | 3; testiG?: number };
  /** The two days after the registry in Warsaw (sim/family/wesele.ts): the room, the Saturday, how many scenes are behind one, over. */
  wesele?: { s: number; g: number; adim: number; bitti?: 1 };
  pazarlik?: { y: string; g: number; i: number; iste: number; sabir: number; elle?: 1 | 2; kusur?: 1; yuru?: 1 };
  /** The matches one has been to, by quarter: the day of the last, how each ended (g, b, m), the season one has a seat for. */
  tribun?: Record<string, { gun: number; son: string; cikti?: 1; kombine?: number }>;
  kose?: Record<string, YerKose>;
  tasin?: { to: string; tier: number; rent: number; at: number; adim?: 1; mulk?: string; soz?: string };
  props: Property[];
  love: Love;
  biz: Biz | null;
  /** A shop one can go into, if the player has one. */
  shop: Shop | null;
  /** Work done at home for whoever asks: which crafts are open, the name one has for it (0 to 100), and what is on the table. */
  free: { on: string[]; ad: number; list: Order[]; next: number; f: Record<string, number> };
  rpg: Rpg;
  /** Where each of the six stories stands (see sim/people/story.ts), keyed by the person who carries it. */
  story: Record<string, { at: string; wait: number; end: string; f: Record<string, number> }>;
  /** The day the player last rolled to win each person over. */
  dice: Record<string, number>;
  /** The first morning (see sim/time/opening.ts); lives begun before it was written have none. */
  opening?: Opening;
  phone: Phone;
  /** The player's vehicles, and the one being driven. */
  cars: Wheels[];
  on: number | null;
  /** Driving licence: 0 none, 1 on the course, 2 waiting for the exam, 3 held; the minute the present step ends. */
  licence: { st: 0 | 1 | 2 | 3; at: number };
  house: House;
  closet: Closet;
  /** Buying and selling second hand. */
  elden: Elden;
  crew: Crew;
  routine: Routine;
  career: Career;
  /** Where one comes from (sim/family/family.ts), and whoever shares the flat (sim/family/household.ts). */
  family?: Family | null;
  ortak?: Flatmate | null;
  /** The body over the years (sim/body/clinic.ts). */
  care?: Care;
  /** What the years have been made of, and what is on its way (sim/body/fate.ts). */
  omur?: Omur;
  /** What one has caught from somebody: which, on what day, when it shows (0: never), how often it has, until when it can be felt; whether it has a
   *  name, the minute it was treated and the one it went to whoever is at home, and whether they were told or not (sim/body/bulas.ts). */
  bulas?: { k: string; gun: number; bas: number; hal?: number; sus?: number; ad?: number; ted?: number; es?: number; soyledi?: number; sustu?: number }[];
  /** What is on the wrist, and what it has counted (sim/body/saat.ts). */
  saat?: Saat;
  bills?: Bills;
  trafik?: Trafik;
  cal?: Cal;
  /** Whoever else is at home, on a chair of one's own, on the shelf (sim/street/quarter.ts). */
  mah?: Quarter;
  /** What is felt, what is wanted, what is feared (sim/body/duygu.ts, sim/body/heves.ts). */
  duygu?: Duygu;
  heves?: Heves;
  /** A kitchen, whatever has given up at home, and what one's own hands are for (sim/family/ev.ts, sim/play/hobi.ts). */
  mutfak?: Mutfak;
  ev?: Ev;
  hobi?: Hobiler;
  /** A body and what is done with it (sim/body/govde.ts); evenings out, books and presents (sim/play/gezi.ts); hands against hands (sim/play/ring.ts). */
  govde?: Govde;
  gezi?: Gezi;
  ring?: Ring;
  /** What is played, and what is done out of doors (sim/play/oyun.ts, sim/play/su.ts). */
  dis?: Dis;
  /** What has happened in the street by itself, small work at both ends of a day, and how far one has been (sim/people/olay.ts, sim/work/ufak.ts, sim/play/yol.ts). */
  sok?: Sok;
  yol?: Yol;
  /** What the years have brought, and what one has done about it (sim/time/donem.ts). */
  donem?: Donem;
  vefa?: Vefa;
  /** Paper, wool, film, birds, jars, twelve boards and a series that is made here (sim/play/zanaat.ts). */
  zanaat?: Zanaat;
  /** The last lines heard, by number, so that they do not come back at once (sim/people/ses.ts). */
  duyulan?: number[];
  /** Twelve who have read themselves somewhere (sim/people/edebiyat.ts). */
  edeb?: Edeb;
  /** Who looks, what is known, what comes back (sim/street/fame.ts). */
  un?: Fame;
  /** What the drivers think of one, how many rides there have been, what has come up in them and when (sim/street/dama.ts). */
  dama?: { puan: number; n: number; had: Record<string, number>; f: Record<string, number> };
  /** Money that cannot be shown, and those who do not ask (sim/crime/shade.ts). */
  golge?: Shade;
  /** The days inside, for as long as they last (sim/crime/jail.ts). */
  kogus?: Ward | null;
  /** Jobs thought over, going on and done (sim/crime/caper.ts). */
  isler?: Capers;
  /** What a name brings with it (sim/crime/nizam.ts). */
  nizam?: Nizam;
  /** What has a hold on one, and what one does about it (sim/body/habit.ts). */
  huy?: Habit;
  /** A door on the hill to put vehicles behind, paid until this minute (sim/street/garage.ts). */
  garaj?: { until: number } | null;
  yil?: YearBook;
};
/** The days of the year (sim/time/days.ts): of which year this is, whether the fast is kept in it (0 no, 1 on Fridays and at weekends, 2 all of it),
 *  the meals eaten by the dawn of a day that is kept, how many days have been, what is in the house for the feast, quarters of a ticket for the
 *  last night, and on which day each thing was last asked about. */
export type Cal = { y: number; oruc: number; ate: number; tuttu: number; seker: number; bilet: number; f: Record<string, number> };
/** What a year is meant for, how things stood when it began, and what became of the years before it. */
export type YearBook = { y: number; since: number; aims: string[]; from: Record<string, number>; past: { y: number; aims: [string, boolean][]; from: number; to: number }[]; /** It has been answered for. */ closed?: boolean };
/** What the body has, and what is done about it. `ills`: how far each has gone (0–3), whether it has a name and is taken care of, and the last
 *  visit; `teeth` out of a hundred; `talk`: the Thursdays on the third floor; `floor`: what they have left under one's spirits; `check`: the last
 *  look from head to foot; `next`: when it may have something to say again; `legs` and `night`: what age leaves of a step and of a sleep. */
export type Care = {
  ills: { k: string; st: number; known: boolean; pill: boolean; since: number; seen: number }[];
  teeth: number;
  talk: { n: number; next: number; miss: number } | null;
  floor: number;
  check: number;
  next: number;
  legs?: number;
  night?: number;
  /** The last season has begun: until when it goes on, what is still to be spoken of in it, with whom there is no greeting, and where it is
   *  sat out (sim/family/heir.ts). */
  son?: number;
  mevsim?: string[];
  kim?: string;
  yer?: string;
  f: Record<string, number>;
};
/** What is on the wrist: which ("" for nothing), its strap, where it is (on, switched off in a pocket, at home), how full, and whether it goes to
 *  the charger by night; of today the highest pulse, the steps, what they burnt and the minutes that counted; the last seven nights and how long
 *  this one has been; how hard the heart is at work and how much water there is in one, whatever is on the wrist; until when a few slow breaths
 *  last; a run being timed; where one stood a minute ago; what it has said; those in the drawer; when things were last said or done. */
export type Saat = {
  k: string; kayis: string; yer: "bilek" | "cep" | "ev"; sarj: number; gece: boolean; d: number; hi: number; adim: number; kal: number; aktif: number; uyku: number[]; gecen: number; efor: number; su: number; nefes: number;
  ant?: { m: number; adim: number; sum: number; n: number; zon: number }; x: number; y: number; log: { m: number; text: string }[]; cekmece: string[]; f: Record<string, number>;
};
/** What a life is likely to come to. `a`: averages over many months, 0–1 each: smoke, drink, the harder things, short nights, low spirits, how
 *  much one moves, hard hours, what presses (debts, enemies). `kilo`: the body-mass index. `acik`: dangers that have shown themselves or are about
 *  to: which, since when, when the next word about it comes, how many have been passed over, how much of it is left, and what comes next. `f`:
 *  when things were last done or put up. `ayar`: "yasli" when only years may end a life. `ihmal`: what was passed over, for the page at the end.
 *  `son`: what the last season is of; `oldu`: what it was. */
export type Omur = {
  a: { s: number; i: number; u: number; y: number; m: number; h: number; c: number; d: number };
  kilo: number;
  acik: { k: string; m0: number; at: number; n: number; left: number; adim: "isaret" | "an" | "gec" | "tedavi" | "zarf" }[];
  f: Record<string, number>;
  ihmal: { k: string; m: number }[];
  ayar?: "yasli";
  son?: string;
  oldu?: { k: string; m: number };
};
/** Paid for until `uye`; what one does there, and how many lessons with somebody beside one are left; the days of the last sessions, the newest last.
 *  `kon`: wind, from nought to a hundred (strength is `stats.guc`). Sore until, hurt until. `k0`: the body-mass index it was first looked at with; a
 *  figure is only ever compared with its own. Which beard and since when; a colour on the nails until a day. */
export type Govde = {
  uye: number;
  prog: "kuvvet" | "kosu" | "esnek";
  hoca: number;
  gun: number[];
  n: number;
  kon: number;
  agri: number;
  sakat: number;
  k0: number;
  sakal: [number, number] | null;
  tirnak: [number, number] | null;
  dovme: { id: string; yer: string; m: number; /** Healed on. */ iyi: number; ad?: string; hata?: number; /** How often a light has been over it. */ sil?: number }[];
  f: Record<string, number>;
};
/** An evening that has been arranged: what, when, with whom, and how far it has come. What has been seen and what one thinks of it (1 liked, −1 not);
 *  the books one has on loan and has read; what is known of whom; what is in the bag to be given. */
export type Gezi = {
  plan: { k: "sinema" | "tiyatro" | "gulme" | "konser" | "sofra" | "dans" | "piknik" | "sandal"; id: string; m: number; who: string; st: "soz" | "icinde"; adim: number } | null;
  gordu: Record<string, number>;
  kitap: { id: string; by: number; n: number }[];
  okudu: string[];
  bilir: Record<string, string[]>;
  paket: { id: string; m: number }[];
  verdi: Record<string, string[]>;
  f: Record<string, number>;
};
/** Who has been beaten at the green table and under the hoop; how many of them on the road along the sea; what a machine remembers one by; the cups on
 *  a shelf, and the one that is being played for: how many rounds are won, when the next one is, against whom. How far one swims (world/play/su.ts, a rung). What
 *  stands in the square with a cap on: since when. */
export type Dis = {
  bil: string[];
  pota: string[];
  /** ... and over the net in the yard (since D9g). */
  masa?: string[];
  yaris: number;
  rekor: Record<string, number>;
  kupa: { id: string; m: number; yer: 1 | 2 }[];
  tur: { id: "tavla" | "bilardo" | "saha"; n: number; m: number; el: string[] } | null;
  yuz: number;
  kar: { m: number; k: number } | null;
  f: Record<string, number>;
};
/** From which day on something may happen in the street again, and which of it happened when; who will come by to say something about it. The papers one
 *  takes round of a morning, how many in a row; the cart one pushes of an evening: what is in it by the kilo, and which bins have been looked into. */
export type Sok = {
  next: number;
  son: Record<string, number>;
  dost: { id: string; m: number }[];
  deste?: { kapi: number[]; at: number; m: number; by: number; islak: number } | null;
  cek?: { m: number; kg: Record<string, number>; had: string[]; bul: string[] } | null;
  f: Record<string, number>;
};
/** What one owes to others and what others owe to one (sim/family/vefa.ts). */
export interface Vefa {
  /** What waits to be asked, until which day; `own`: only the player can answer. */
  sira: { id: string; until: number; own?: 1 }[];
  /** Whose loan one has signed for: how much in all, what a month is, how many are left, the next day, how often in a row it has not come. */
  kefil: { id: string; sum: number; ay: number; kalan: number; next: number; gec: number } | null;
  /** Who has signed for one's own. */
  kefilim: { id: string; m: number } | null;
  /** Notes for a thing already carried up the stairs: which, what a month is, how many are left, the next day, how often it was put off. */
  senet: { id: number; k: string; ad: string; ay: number; kalan: number; next: number; gec: number }[];
  /** An afternoon under a plane tree: with whom, whose idea, when. */
  cay: { id: string; by: string; m: number } | null;
  /** Somebody of one's own who cannot be alone any more: who, how it has been arranged, since when, when something comes up next, what has. */
  bakim: { id: "anne" | "baba"; how: string; m: number; next: number; had: string[] } | null;
  /** On the way to a child: how far it has come (1 to 6), when the next step is, which one it is, a name, how old. */
  yuva: { st: number; next: number; n: number; c: string; yas: number } | null;
  /** What is written on a sheet of paper: the home ("esit" or which child), the animal's next friend, the last line. */
  kagit: { m: number; ev: string; can: string; soz: number } | null;
  f: Record<string, number>;
}
/** The twelve of world/people/edebiyat.ts. `from`: the day their coming is counted from. `k`, each of them: the last line said (its number), the day they last called
 *  out, the last place they went to of themselves, the last thing they spoke of remembering, the step of closeness last noticed. `g`, what is going on with whom:
 *  the step ("!…" waits for something, "son:…" is an end), since or until when, a count, what has been decided on the way. `haber`: rumours on their way to
 *  whoever is bound to them, since when. `gece`: nights of the tale heard; `dinledi`: the last night listened to; `tekrar`: the last day one was told again. */
export interface Edeb {
  from: number;
  k: Record<string, { son: number; ara: number; yer: number; ani: number; kat: number }>;
  g: Record<string, { s: string; m: number; n: number; f: string[] }>;
  haber: { r: number; m: number; k: string }[];
  gece: number;
  dinledi: number;
  tekrar: number;
  f: Record<string, number>;
  /** Two things at one hour (sim/people/cakisma.ts): on which day each was last there; what is on its way; what is heard of it later. */
  cak?: Record<string, number>;
  cakSira?: { id: string; m: number } | null;
  cakPost?: { id: string; m: number } | null;
  /** The notebook (sim/people/conk.ts): bought when; what is in it, in that order; on which day each was last come upon, and any of them; opened when. */
  conk?: { m: number; l: string[]; gor: Record<string, number>; son: number; ac?: number; radyo?: 1 };
}
/** Which of the days that come once have been, by minute; what is in the bag by the door; until when the walls are insured; needles in the arm and the last
 *  of them; the illness of those two years, and until when one stays in. */
export type Donem = {
  gor: Record<string, number>;
  canta: string[];
  dask: number;
  asi: number;
  asiM: number;
  cov: { m: number; ev: number; iyi?: 1 } | null;
  f: Record<string, number>;
};
/** A journey: where to, with whom, by what, until when, which moment of it is next; the booklet, the stamp in it, whatever has been applied for; where
 *  one has been, and what is on the way by post. */
export type Yol = {
  at: { yer: string; kim: string[]; ne: "otobus" | "araba" | "ucak"; m: number; until: number; adim: number; had: string[]; next: number; /** What comes next, and when its hour is. */ sira?: [string, number]; hal: number; kart: string[]; anahtar: string } | null;
  soz: { yer: string; kim: string[]; ne: "otobus" | "araba" | "ucak"; m: number; tl: number } | null;
  pas: number;
  vize: number;
  bas: { k: "pasaport" | "vize"; m: number; ok: 0 | 1 } | null;
  gitti: Record<string, number>;
  posta: { kim: string; yer: string; m: number; i: number }[];
  f: Record<string, number>;
};
/** How far up one has come in a cellar, who has been beaten at a table, and the best sheet of paper. */
export type Ring = { basamak: number; galip: number; maglup: number; bilek: string[]; nisan: number; f: Record<string, number> };
/** Somebody who lived in this house before the one who lives in it now: the name, the face, from when to when, how it ended, what was left. */
export type Ancestor = { name: string; sex: "k" | "e"; look: Look; born: number; died: number; how: string; left: number; job: string; mate: string; kids: string[]; town: string };

/** `iki`: which of the talks these two have between them it is (world/people/edebiyat.ts). */
export type Chat = { a: string; b: string; start: number; until: number; seed: number; topic: number; iki?: number };

export type Feed = { m: number; text: string };

export type ConvoOpt = { id: string; label: string };

export type Convo = {
  npc: string;
  text: string;
  opts: ConvoOpt[];
  turns: number;
  start: number;
  hurry: boolean;
  /** What has been asked and answered in this conversation: it is not asked twice. */
  asked?: string[];
  /** The second-hand thing being talked about, by its number. */
  ad?: number;
  /** At somebody's street door rather than wherever they stand. */
  door?: boolean;
};

/** Something put up for sale by a neighbour (sim/money/trade.ts). */
export type Ad = {
  id: number; k: string; who: string; ask: number;
  /** Its true state, what is written about it, and whether something is wrong with it. */
  cond: number; told: number; flaw: boolean;
  why: number; since: number; until: number;
  /** Looked over: 0 not yet, 1 to no avail, 2 seen for what it is. */
  bak: 0 | 1 | 2;
  /** The price has been talked about; and so has a swap. */
  paz: boolean;
  tak?: boolean;
  seen?: boolean;
  /** Whose it really is, if it was never the seller's. */
  hot?: string;
};
/** Something bought to be sold on: what went into it, its state, and what has been agreed about it. */
export type Item = {
  id: number; k: string; paid: number; cond: number; flaw: boolean;
  /** Whether the player knows its state. */
  known: boolean; fixed: boolean;
  /** The asking price, or 0 while it is not up for sale. */
  ask: number; since: number;
  hot?: string;
  deal?: { who: string; price: number; by: number; told: boolean };
};
export type Elden = {
  ads: Ad[]; items: Item[]; next: number; stars: number[];
  /** Things sold, and what was made on them all told. */
  n: number; made: number;
  /** The advertisement the player is on the way to see. */
  go: number;
  /** Things sold with something wrong that has not come out yet. */
  late: { who: string; k: string; m: number }[];
  f: Record<string, number>;
};

/** Prices that move once every trading day. Lira per unit, except `ons` (dollars per ounce of
 * gold), `bist` (index points) and `faiz` (benchmark yield, per cent a year). */
export type Market = {
  day: number;
  usd: number;
  eur: number;
  ons: number;
  bist: number;
  faiz: number;
  /** Property price index, 1 on 18 April 2017; from 2018 on against what everything else costs. */
  emlak: number;
  /** The level of prices (core/prices.ts) that the sums agreed on in lira were last brought to. */
  lev?: number;
  stocks: Record<string, number>;
  /** What is scarce or plenty in the street just now (sim/work/shop.ts: street). */
  arz?: Partial<Record<"gida" | "cay" | "yemek", { k: number; until: number }>>;
  /** Last closes, oldest first, for the little charts. */
  hist: Record<string, number[]>;
};

export type Deposit = { kind: "mevduat" | "katilim"; amount: number; rate: number; since: number; until: number };
export type Bond = { amount: number; rate: number; since: number; until: number };
export type Loan = { principal: number; rate: number; months: number; paid: number; instalment: number; nextDue: number; missed: number };
/** A debt in enforcement. Stage 1: accounts are swept. Stage 2: goods seized, a quarter of earnings withheld. */
export type Icra = { debt: number; since: number; stage: 1 | 2 };

/** Everything the player owns or owes beyond the cash in their pocket. */
export type Fin = {
  bank: number;
  deposit: Deposit | null;
  usd: number;
  eur: number;
  /** Grams of gold. */
  altin: number;
  stocks: Record<string, number>;
  bonds: Bond[];
  loan: Loan | null;
  /** A home loan, secured on the property it bought. */
  mortgage: (Loan & { prop: string }) | null;
  /** Credit record, 0–100. */
  sicil: number;
  icra: Icra | null;
  /** Lira paid for what is currently held, per asset, to show gain and loss. */
  cost: Record<string, number>;
  /** A credit card (sim/money/card.ts), what has been put by for old age and the coin on the telephone (sim/money/nest.ts). */
  card?: Card | null;
  bes?: Bes | null;
  coin?: { n: number; cold: number; cost: number };
};
/** A credit card: how much may be owed on it, what has been spent since the last statement, and what of that statement is still owed, the
 *  least of it that has to be paid and the last day for that, the day the next one is printed, how many have not been paid at all, whether
 *  it is for when there is nothing else (yok) or for everything (hep), and what is being paid off month by month. */
export type Card = { limit: number; open: number; owed: number; min: number; by: number; next: number; miss: number; how: "yok" | "hep" | "dur"; taksit: { what: string; sum: number; left: number }[]; since: number; shut?: boolean };
/** Put by for old age: how much a month, what one has paid in oneself and what the state has added, what the fund has made of the two, and since when. */
export type Bes = { ay: number; mine: number; state: number; fund: number; since: number; /** Begun by the workplace: until then it can be given back. */ geri?: number };
export type BillKind = "el" | "su" | "net";
export type Bill = { k: BillKind; sum: number; m: number; by: number; late?: boolean; /** From a flat one has moved out of. */ old?: boolean };
/** What one feels, and why (sim/body/duygu.ts): every one of them has a reason and an end. */
export interface Duygu {
  /** Felt now: which of the eleven, the reason, how strongly (0–100), until when, and whom or what it is about. */
  l: [string, string, number, number, string?][];
  /** What the last look at this life saw, to see what has changed since. */
  s: Record<string, number>;
  /** Which has the upper hand ("" none), since when, and how strongly. */
  k: string;
  m: number;
  g: number;
  /** What it does to a throw of the dice, by attribute, and how quickly things are learnt: read where neither comes with the first screen. */
  z: Partial<Record<Attr, number>>;
  o: number;
  f: Record<string, number>;
}
/** What one wants of a life and of a week, and what one would rather not meet (sim/body/heves.ts). */
export interface Heves {
  /** The large thing: which, since when, how many of its four steps lie behind one. */
  amac: { id: string; m: number; st: number } | null;
  bitti: string[];
  /** The small ones: which, whom it is about, the last day it is waited for, where its counter stood, and how much more it takes. */
  l: { id: string; ad?: string; son: number; b: number; n: number }[];
  /** What is feared: how much (0–100), how often one has walked up to it, on which day last, and since when. */
  kork: Record<string, { g: number; n: number; d: number; m: number }>;
  /** How many small ones have come about; the small things one has for good, and how many of those are still to be chosen. */
  n: number;
  huy: string[];
  hak: number;
  next: number;
  f: Record<string, number>;
}
/** A kitchen (sim/family/ev.ts): how good one is at it, what one can make and how often one has, what stands in the fridge, the plate in one's hand. */
export interface Mutfak {
  lv: number;
  xp: number;
  bil: string[];
  n: Record<string, number>;
  /** What is in the fridge: which dish, how it came out (0–1), how many plates of it, until when. */
  dolap: { id: string; q: number; n: number; m: number }[];
  /** A plate that is on its way to a neighbour, and those that are still at one. */
  tabak: { id: string; q: number; m: number } | null;
  geri: { who: string; m: number; q: number }[];
  f: Record<string, number>;
}
/** What gives up at home, and what one has thought of since (sim/family/ev.ts). */
export interface Ev {
  /** Which piece of furniture, what one notices (by number), since when, and what it has turned out not to be. */
  boz: { id: number; k: string; s: number; m: number; x: string[]; by?: number }[];
  f: Record<string, number>;
}
/** What one's own hands are for (sim/play/hobi.ts). */
export interface Hobiler {
  k: Record<string, { lv: number; xp: number; m: number; n: number }>;
  /** Four pots: what is in them, since when, when it was last watered, how dry it has been. */
  saksi: ({ id: string; m: number; su: number; kuru: number } | null)[];
  /** Pictures one has made: what is on it (one character a dot), what it is called, how good it is, where it hangs. */
  resim: { d: string; ad: string; q: number; m: number; as?: boolean }[];
  sarki: string[];
  /** Six evenings with somebody who knows: which, how many have been, the next. */
  kurs: { id: string; n: number; next: number; kac: number; /** Who sits in the same row, all six evenings. */ kim?: string } | null;
  f: Record<string, number>;
}
/** A second shelf of what one's own hands and eyes are for (sim/play/zanaat.ts). */
export interface Zanaat {
  /** A story as far as it goes: which sentence was put down on each evening. */
  yaz: number[];
  /** Those that are finished: what each is called, how it sounds, its five sentences, how good it is; in an envelope until `gel`, or what came of it. */
  oyku: { ad: string; ton: "h" | "k" | "t"; c: number[]; q: number; m: number; st?: "zarf" | "kabul" | "ret"; gel?: number }[];
  /** Four of them between covers: the day one signs it, how many came, how many are left. */
  kitap?: { ad: string; q: number; kalan: number; imza?: number; kac: number };
  /** On the needles: what, how many of its hours are done, how well so far; and what has come off them. */
  sis: { id: string; n: number; q: number } | null;
  orulen: { id: string; q: number }[];
  /** Which of the twelve photographs, how good, when, and what is on it (one letter a dot); which of the twelve birds, and when. */
  kare: Record<string, { q: number; m: number; d?: string }>;
  kus: Record<string, number>;
  kavanoz: { id: string; n: number; m: number }[];
  /** How many of the twelve boards have been solved. */
  mat: number;
  /** The series that is made here: which, whether one is expected at half past six or waits to see oneself go by, and when. */
  set: { no: number; st: "yazili" | "cekildi" | "yayin"; m: number; goz?: 1; cumle?: 1; haber?: 1 } | null;
  sira: { id: string; until: number; own?: 1 }[];
  f: Record<string, number>;
}
/** What a camera on a pole has written (sim/street/trafik.ts): for what, where, with which vehicle, when; until when it is cheaper, once the letter has come. */
export type Trafik = {
  ceza: { id: number; ne: "hiz" | "cok"; yer: number; c: number; arac: string; kira: 0 | 1; m: number; tl: number; son?: number; gec?: 1; yok?: 1 }[];
  n: number;
  f: Record<string, number>;
};
/** Paid for month by month (sim/money/bills.ts): what the meters show since they were last read, what lies unpaid, what has been cut off and since
 *  when, whether the bank sees to it, the line into the house and the end of the promise given for it, and the memberships: since when, when
 *  they are paid next, how often each was used this month and for how many months it was not. */
export type Bills = {
  el: number; su: number; due: Bill[]; cut: Partial<Record<BillKind, number>>; auto: boolean; net: string; soz: number;
  uye: Record<string, { since: number; next: number; used: number; idle: number }>;
  /** The gold day: who is in it, which month it is, which one is the player's, who asked. */
  gun?: { who: string[]; k: number; turn: number; next: number; by: string; miss: number } | null;
  f: Record<string, number>;
};

/** Where the player lives. A tenant pays `rent` on the 1st; an owner pays nothing. */
export type Home = {
  kind: "kira" | "mulk"; tier: number; rent: number; prop: string | null;
  /** Which quarter it is in, for whoever has moved away; left out for Daramcık. */
  semt?: string;
  /** The minute the contract began, nought for the first one. In `f` (sim/money/dues.ts): the years that have been spoken of (yil), when the landlady may
   *  need the flat herself (ihtiyac), when a court will have spoken (dava, tespit), the day to be out by (cik), and when a court last did (son). */
  since?: number;
  f?: Record<string, number>;
};
/** Real estate owned. `paid` is what it cost; its value today follows the property index. */
/** Whoever rents one of the player's places: since when, for how much, what they gave as a deposit, how content they are, what they owe.
 *  In `f`: when they next ring (an), notices sent (ihtar), the day of the court (dava), the day they leave (out). */
export type Tenant = { id: string; rent: number; since: number; dep: number; mood: number; owed: number; f: Record<string, number> };
/** Something broken: what, since when, and when somebody comes to mend it. */
export type Broken = { k: string; m: number; by?: number };
/** Works going on in a place: what, in which colour, from when until when; whether the stairs were told, and whether they have complained. */
export type Works = { k: string; arg: string; from: number; until: number; said?: number; told?: number };
/** `let` is so while somebody pays rent for it. `ask` is what is on the agent's board, in hundredths of the going rent. */
export type Property = {
  id: string; kind: string; label: string; base: number; paid: number; let: boolean;
  cond?: number; faults?: Broken[]; tenant?: Tenant | null; ask?: number; offers?: string[]; work?: Works | null; done?: Record<string, number>; look?: { wall?: string; floor?: string }; f?: Record<string, number>;
  /** Away from Daramcık: which size it is, since its price does not say. And whether the manager sees to it. */
  tier?: number; mud?: 1;
};
/** The one property of a quarter, once it is the player's (sim/money/ozel.ts): since when, what was paid and spent on it, its state out of a hundred, how many of
 *  its three repairs are done and the one going on, what lies in the till, the last week that was reckoned, how much one has worked there oneself, what is wrong. */
export type Ozel = {
  id: string; semt: string; al: number; odendi: number; hal: number; usta: number; kasa: number; hafta: number; emek: number;
  is?: number; dert?: { id: string; m: number }; yolla?: 1; dost?: 1; toplam: number;
  /** What is still owed on it, and when the next part is due. */
  borc?: { kalan: number; ay: number; gun: number };
};
/** Whoever sees to one's places (sim/money/mudur.ts): how far one has not offended him, this month's account and the last, what he has kept, when he was last asked. */
export type Mudurun = {
  id: string; since: number; guven: number; fazla: number; sor?: number;
  ay: { gelir: number; gider: number; pay: number; fazla: number; not: string[] }; son?: { gelir: number; gider: number; pay: number };
};
/** The corner of a quarter away from Daramcık (sim/crime/yerkose.ts): whether it is the player's; how one stands with whoever holds it; the last day one spoke,
 *  treated, stood there, fought and took the week's money; whether two of the street's own stand there for pay; and the night they come to have it back. */
/** Where the street settles its own affairs (sim/crime/racon.ts): how tense it is, how the other side stands to one, the days of the last things done;
 *  `gece`: the night they mean to meet, `cikti`: since when one has kept out of it. */
export type RaconHal = { ger: number; b: number; mes?: number; haber?: number; alacak?: number; dinle?: number; gece?: number; cikti?: number; kavga?: "a" | "b"; n: number };
export type YerKose = { sen?: 1; rel: number; selam: number; cay: number; nobet: number; kavga: number; zarf: number; adam?: 1; gelen?: number };
/** A child of the player's (sim/family/child.ts). Out of a hundred: how close, how glad, how school goes, the weight of lessons and of
 *  friends, and whether they are open, easy, curious. Abilities are out of ten: `gen` is what they were born with. */
export type Kid = {
  name: string;
  born: number;
  sex: "k" | "e";
  look: Look;
  /** The other parent, a neighbour. */
  other: string;
  rel: number;
  nese: number;
  okul: number;
  gen: Record<Attr, number>;
  attr: Record<Attr, number>;
  huy: { a: number; u: number; k: number };
  yuk: [number, number];
  /** Who is there by day, which school, what else they go to. */
  care: string;
  school: string;
  club: string;
  /** Since a divorce: with the player, with the other one, by turns. */
  kimde: "" | "sende" | "onda" | "sira";
  /** Not before this minute does anything else come up. */
  next: number;
  f: Record<string, number>;
};
/** One of the people one comes from (sim/family/family.ts): how old on the day the game began, how close they feel and how well they
 *  are, both out of a hundred. */
export type Kin = { id: "anne" | "baba" | "kardes"; name: string; sex: "k" | "e"; age: number; job: string; look: Look; rel: number; sag: number; alive: boolean; /** There never was one: an only child's brother or sister. */ yok?: boolean };
export type Family = {
  /** What kind of a house it was, and where (world/family/kin.ts). */
  ev: string;
  town: string;
  kin: Kin[];
  /** When the telephone rings next. */
  next: number;
  /** Lira borrowed from home and the day it was spoken of for; coins put by for a bad day. */
  debt: number;
  due: number;
  gold: number;
  /** They are staying here, and how many days are left of it. */
  visit: { from: number; until: number } | null;
  /** When things were last said or done, by a short key. */
  f: Record<string, number>;
};
/** Somebody who shares the flat and the rent. */
export type Flatmate = { id: string; since: number; mood: number; owed: number; next: number; f: Record<string, number> };
/** The one one is married to, as somebody with a wage, a purse and something they have not said. */
export type Spouse = { pay: number; purse: number; joint: boolean; secret: string; hints: number; next: number; f: Record<string, number> };
/** A wedding on its way: what has been chosen, who is asked, how the two families get on, and how far it has come. */
export type Plan = {
  hall: string; menu: string; music: string; wear: string; photo: string; list: "yakin" | "mahalle" | "herkes";
  view: number; met: number; asked: number; party: number; henna: number; date: number; paid: number;
  /** What has been arranged next, and when. */
  on: { k: "tanisma" | "isteme" | "nisan" | "kina" | "dugun"; m: number } | null;
  f: Record<string, number>;
};
/** Courtship, marriage and what is left after one. Stage: 0 none, 1 flirting, 2 a couple, 3 engaged, 4 married. */
export type Love = {
  who: string | null;
  stage: 0 | 1 | 2 | 3 | 4;
  since: number;
  flirts: number;
  lastFlirt: number;
  /** Harmony at home, 0–100. */
  huzur: number;
  kids: Kid[];
  wantKids: boolean;
  /** Minute the baby is due, or 0. */
  expecting: number;
  /** Net worth on the wedding day: what was gained since is shared on divorce. */
  worth: number;
  /** A divorce case in progress: when it ends, and whether the player is the one at fault. */
  divorce: { until: number; fault: boolean; contested: boolean } | null;
  /** Monthly maintenance owed to a former spouse and for the children. */
  nafaka: number;
  /** The spouse found out about a night elsewhere. */
  caught: boolean;
  exes: string[];
  es?: Spouse | null;
  plan?: Plan | null;
};
/** A business the player owns. `cash` is the till; `month` is this month's profit so far. */
export type Biz = { kind: string; since: number; cash: number; month: number; red: number; total: number };

/** What is in the blood and what the body has come to expect. */
export type Body = {
  /** Drunkenness, 0–100. */
  alkol: number;
  /** Minutes of effect left, per substance. */
  high: Record<string, number>;
  /** Dependence, 0–100, per substance. */
  dep: Record<string, number>;
  /** Minute of the last use, per substance. */
  last: Record<string, number>;
  /** An untreated infection, if any. */
  ill: boolean;
  /** Down with the flu until this minute (0 or absent: well). */
  flu?: number;
  /** The flu is being treated: it ends sooner and bites less. */
  fluMed?: boolean;
  /** Just over a flu: not caught again before this minute. */
  fluSafe?: number;
};
export type Law = {
  /** Entries on the record. */
  sabika: number;
  /** Probation after a drugs offence, until this minute. */
  denetim: number;
  /** Firearm licence: 0 none, 1 applied (ready at `ruhsatAt`), 2 granted. */
  ruhsat: 0 | 1 | 2;
  ruhsatAt: number;
  /** How hard the police are looking, 0–100. */
  heat: number;
  /** What the prosecutor has on file, each with how well it can be proved (0–1). */
  charges: {
    k: string; m: number; proof: number;
    /** Who looked on; why they say nothing about it, since when, and how well it could be proved before that; not to be asked again until. */
    who?: string; sus?: { how: string; m: number; was: number }; no?: number;
    /** What the wrist had to say about that minute: a pulse, and with it a street (sim/body/saat.ts). */
    saat?: number;
    /** What else there was to be seen of whoever did it (sim/crime/tani.ts): a face, or a scarf before it; a coat, a vehicle by its number; the box that
     *  was looking, when somebody comes for what it saw, and whether that lies in the file (1) or nowhere any more (2); until when its owner is not
     *  to be asked again; and the lines of all this a judge has let stand. */
    iz?: { yuz?: 1; ort?: 1; dov?: 1; mont?: string; arac?: number; kam?: string; at?: number; hal?: 1 | 2; no?: number; red?: string[] };
  }[];
  /** A scarf up to the eyes. */
  maske?: 1;
  /** How they go about it, as far as anybody can tell: quietly, by hand, so that it has to be washed off; each of them fades (sim/crime/ad.ts). And what it
   *  came to when the station last thought about it. */
  tarz?: [number, number, number]; tarzNe?: string;
  /** What the lawyer has asked to be taken out of the file: which charge, which line of it, and when there is an answer. */
  dilek?: { m: number; k: string; tur: string; at: number };
  /** What nobody could prove, in a drawer; and when it is opened (sim/crime/witness.ts). */
  arsiv?: { k: string; m: number; proof: number }[]; acil?: number;
  /** The line to the commissioner: since when, paid until, when something was last said, envelopes missed, when he last warned and asked. */
  hat?: { since: number; paid: number; said: number; miss: number; warn?: number; ask?: number; /** The last day he nodded in passing. */ hi?: number };
  /** Minute of the hearing, or 0. */
  trial: number;
  /** Held on remand until the hearing. */
  remand: boolean;
  /** 0 nobody, 1 a legal-aid lawyer, 2 a paid one. */
  lawyer: 0 | 1 | 2;
  /** Went to the station of their own accord: counts in mitigation. */
  surrendered: boolean;
  /** Standing in the underworld, 0–100. */
  racon: number;
  /** A number plate that was read while its owner drove away: when the letter comes, and about what (sim/crime/chase.ts). */
  plaka?: { m: number; id: number; how: Wheels["how"] };
  /** Shopkeepers paying protection: the minute the next envelope is due. */
  rackets: Record<string, number>;
  arrests: number;
  /** Days spent inside. */
  served: number;
  /** Deals done. */
  sold: number;
  /** What the player had on when they were last reported. */
  worn?: string;
  /** When each shop was last broken into: it has a new lock since, and nothing is left in the till overnight. */
  shops?: Record<string, number>;
  /** When each buyer last bought: nobody buys twice in a row. */
  buyers?: Record<string, number>;
};
export type Bet = { day: number; race: number; horse: number; stake: number };
export type Blackjack = { stake: number; me: number[]; dealer: number[] };
export type Poker = { ante: number; hand: number[]; drop: boolean[]; deck: number[] };

export type Weather = { kind: "clear" | "cloudy" | "rain"; from: number; to: number };

/** A fight in progress (see sim/crime/fight.ts): who it is with, what they have left, how it is going and, once
 * over, how it ended. */
/** Somebody who works for the player on the street. */
export type Hand = {
  id: string;
  /** How far they would go for the player, 0–100. */
  sadik: number;
  /** Lira a week. */
  ucret: number;
  job: "bos" | "nobet" | "topla" | "baski";
  /** The quarter they work in. */
  turf: string;
  since: number;
  /** What they have learnt at it, 0–10. */
  usta: number;
  /** Out of it until this minute: laid up or in a cell. */
  out: number;
  why: "" | "yara" | "icerde" | "izin";
  /** Weeks of pay owed. */
  borc: number;
  /** How far the other side has got with them, 0–100; and whether somebody has told the player. */
  goz: number;
  sezildi?: boolean;
  /** While they are inside (sim/crime/gorus.ts): when their mother first wrote, whether an envelope goes there of a Friday, when the last one came, which
   *  week something was seen to, when they were visited, the day tea was had with news of them; what was said behind the glass, whether the street has
   *  counted, and whether they have talked. */
  aile?: { yaz?: number; soz?: 1; son?: number; iht?: number; gor?: number; cay?: number; bil?: 1; sus?: 1; say?: 1; dedi?: 1 };
};
/** What a name brings with it (sim/crime/nizam.ts): how far it has grown and since when; who sits on which of the four chairs, and who is called what;
 *  who knocks next and what has been brought already; what is said in the street in a few days; whom there is a quarrel with, from which side;
 *  a table promised, the words given and how many of them were broken; beside whose stove one sits, or the road away from it; and who comes
 *  along just now, over which cells. */
export type Nizam = {
  unvan: number; since: number;
  rol: Record<string, string>; lakap: Record<string, string>;
  rica: { next: number; had: string[] };
  adam: { next: number; had: Record<string, number> };
  son: { m: number; text: string }[];
  husum: { who: string; yon: "sen" | "aile"; next: number; n: number; hot?: boolean }[];
  masa?: { by: string; m: number } | null;
  soz: Record<string, { k: "baris" | "ittifak" | "sinir"; until: number; cagri?: number; yok?: number; cuma?: 1 }>;
  kirik: Record<string, number>;
  orgut?: { by: string; rung: number; m: number; guven: number; n: number; next: number; had: string[] } | null;
  temiz?: { m0: number; n: number; next: number; by: string; ch: number } | null;
  yan?: { id: string; until: number; m0: number; said: number; iz: number[]; ch: number; gig: number } | null;
  /** What the street calls them, and what for; or that they have said they have a name (sim/crime/ad.ts). */
  ad?: { s: string; k: string; m: number };
  /** A Friday on which an old man stands between them and somebody else. */
  cuma?: { by: string; k: "husum" | "rakip"; id: string; m: number } | null;
  f: Record<string, number>;
};
/** What has a hold on one (sim/body/habit.ts), by the keys of `body.dep`: how often it was in all and since when, how deep it ever went, the days of the
 *  last month on which it was given in to, since when it has been put down (0: it has not), and the last day it was slipped back into.
 *  `istek`: how much one wants it now, 0–100, and `kim`: which of them it is that speaks. `cevap`: the excuses one has learnt an answer to; `gece`: nights
 *  held in all, `en`: the longest run of clean days; `iz`: what it has done to the body; who suspects, who has been told and when, and lies told;
 *  what is owed at the back door; what is being done about it with a doctor; shut out of every counter until; and the neighbours who have one of their own. */
export type Habit = {
  k: Record<string, { n: number; since: number; top: number; days: number[]; birak: number; slip: number; hos?: number }>;
  istek: number; kim: string;
  next: number; son: number;
  had: Record<string, number>;
  cevap: string[]; gece: number; en: number; rozet: number[];
  iz: Record<string, { st: number; known: boolean; since: number }>;
  suphe: Record<string, number>; bilen: Record<string, number>; yalan: Record<string, number>;
  borc?: { sum: number; since: number; asked: number } | null;
  tedavi?: { k: "randevu" | "ilac" | "yatis"; m: number; until: number; n: number; miss: number } | null;
  yasak?: number;
  bu: { gun: number; is: number; adim: number; yer: Record<string, number>; /** How loud it was, hour by hour from six in the morning. */ e?: number[] };
  /** What this morning was given to, and for how many mornings running; what was to be known about the last night that was lost (sim/body/sabah.ts). */
  niyet?: { gun: number; id: string; n: number };
  neden?: { gun: number; l: string[] };
  /** A night in a corridor: whose, and how far it has got; and whose it was. */
  nobet?: { kim: string; step: number } | null;
  nobetKim?: string;
  komsu: Record<string, { step: number; next: number; iyi: number }>;
  f: Record<string, number>;
};
/** What one is looked at for, what one knows of others, and what has not finished yet (sim/street/fame.ts, secret.ts, match.ts, paper.ts, echo.ts).
 *  `bakan`: how many look at one's balcony, `top` the most there were; `as`: what hangs there (sort, tone, when, how good, how many pegs it will come to,
 *  who wrote what under it, whether somebody paid and whether that is said); `son`: when the same sort last hung; `olay`: when something last happened
 *  that could be hung or printed; `once`: counts as they were an hour ago, to see that something has. `sir`: secrets, half heard (1) or known (2), and
 *  whether the owner knows; `iste`: who was asked for a kindness and when; `ric`: who will ask for one, and when; `ind`: a counter that is kinder
 *  until; `kibrit`: the match app; `posta`: the paper; `yan`: evenings that will come back, and when; `next`: before when nothing else comes up. */
export type Fame = {
  bakan: number; top: number;
  as: { id: number; k: string; ton: number; m: number; q: number; n: number; y: [string, number, number][]; r?: 1 | 2; alt?: number }[];
  son: Record<string, number>; olay: Record<string, number>; once: Record<string, number>;
  sir: { id: string; m: number; st: 1 | 2; bilir?: 1; dedi?: number }[];
  iste: Record<string, number>; ric: Record<string, number>; ind: Record<string, number>;
  kibrit?: { ad: string; kim: 0 | 1 | 2; bu: string; m: number; st: 0 | 1 | 2 | 3; step: number; iyi: number; soz: [number, string][]; had: Record<string, number>; next: number };
  posta: { n: number; m: number; abone?: boolean; al: number; ben: { id: string; m: number; kim?: string; n?: number; yan?: 1 } | null; tashih?: string; ilan?: string; kose: number; oku: number };
  yan: { id: string; m: number }[]; had: Record<string, number>;
  next: number; f: Record<string, number>;
};
/** The life of the quarter (sim/people/pet.ts, club.ts, vote.ts, shelf.ts, party.ts, wave.ts). `okus`: on which days each street cat was stroked; `kedi`: the one
 *  that came home: since when, how old in days it was, how fond of one, how it is, how hungry, how full the box, meals left and of which sort, when it was
 *  last played with and at the vet's, what it has got up to, when next, and since when somebody else looks after it; `kulup`: rooms one belongs to: how often
 *  one was there, how often missed, the bond, the last time, evenings had, whether one leads it; `kur`: the one opened by oneself; `secim`: the vote of a year,
 *  how far it is, who one stands beside (or oneself), what was promised, votes in a hundred; `muhur`: the seal and what is owed for it; `rozet`, `parca`: the
 *  shelf; `harita`: scraps of the old map found; `kiyi`: the last walk along the shore; `parti`: an evening agreed on; `tarz`: the contest; `hal`: what was said
 *  without a word, to whom and when. */
export type Quarter = {
  okus: Record<string, number[]>;
  kedi: { id: string; m: number; yas: number; sev: number; iyi: number; ac: number; kum: number; mama: number; tur: string; oyun: number; asi: number; had: Record<string, number>; next: number; emanet?: number } | null;
  /** The dog at home: since when, its age then in days, how fond, how it is, days of food and of which sort, minutes it has been out today. */
  kopek?: { id: string; m: number; yas: number; sev: number; iyi: number; mama: number; tur: string; yuru: number; asi: number; had: Record<string, number>; next: number; emanet?: number; bek?: number } | null;
  /** The day's card: which errands, what each was counted from, which are done; stamps on it, how many cards and days have been filled. */
  kart?: { d: number; l: string[]; b: number[]; ok: number; muhur: number; dolu: number; tam: number } | null;
  /** Parcels on their way: to whom (or from whom), what, when. */
  yolda?: { who: string; g: string; m: number; geri?: 1 }[];
  /** Whoever lives over one's head: behind which door, who, how tense it is, when something next comes up, months they owe the building. */
  ust?: { kapi: string; id: string; ger: number; next: number; had: Record<string, number>; borc: number; kahve: number; bek?: { id: string; m: number } };
  /** Saturdays one has put one's name down for; and how far one has got with the man with the folder. */
  emek?: Record<string, { n: number; son: number; had: string[]; kaci: number }>;
  ihale?: { st: 1 | 2 | 3 | 4 | 5 | 9; m: number; next: number } | null;
  /** On which days which dog of the street has been fed. */
  besle?: Record<string, number[]>;
  kulup: Record<string, { m: number; n: number; kaci: number; bag: number; son: number; had: string[]; basi?: 1; /** It meets on a screen for the time being. */ ekran?: 1 }>;
  kur: { id: string; m: number; uye: string[]; n: number; bag: number; son: number; had: string[] } | null;
  secim: { y: number; st: 1 | 2 | 3; ben: string; soz: string[]; oy: number; rakip: string; had: string[]; next: number; kazanan?: string } | null;
  muhur: { m: number; until: number; oy: number; soz: { id: string; due: number; emek: number; odendi?: 1; st: 0 | 1 | 2 }[]; next: number; had: string[]; hesap?: 1 } | null;
  rozet: Record<string, number>; parca: Record<string, number>; harita: number; kiyi: number;
  parti: { m: number; sofra: string; muzik: string; kim: string[]; k: number; had: string[]; ses: number; on?: 1; next: number } | null;
  tarz: { m: number; tema: string; kat?: 1 } | null;
  hal: Record<string, number>; next: number; f: Record<string, number>;
};
/** What lies in the biscuit tin; how much of a week goes through the shop's till that nobody has bought, what has gone through it by day, and when
 *  somebody comes to ask; what has been taken out of the tin and changed this week; what stands with Emanetçi Münir; what is owed to Sabri; and
 *  the store under the bridge: what is on its shelves, on its way, on the quay, and on the player's own back seat. */
export type Shade = {
  kirli: number; ekip?: number; oran: number; gecti: [number, number][]; muf?: number; cep: [number, number]; boz: [number, number];
  rehin: { id: number; k: string; name: string; sum: number; since: number; until: number; late?: number; item?: Placed }[];
  sabri: { left: number; miss: number; asked: number; gel?: number } | null;
  depo: { until: number; mal: Record<string, number>; yol: Record<string, number>; yuk: Record<string, number> | null; kiyi: Record<string, number> | null; sat: boolean } | null;
};
/** A stay behind a shut door: since when and for how many days; how the book speaks of one (0–100) and how one stands with Dayı Ziya; what the
 *  canteen owes; what the mornings are for; what has come up already and when the next thing does; days with the carpenter; days let off. */
export type Ward = { m0: number; days: number; iyi: number; aga: number; kantin: number; gun: string; next: number; had: string[]; usta: number; erken?: number };

/** A job that is thought over beforehand, what is going on inside just now, and what is in the bag while somebody is after it (sim/crime/caper.ts). */
export type Capers = {
  plan: {
    k: string; since: number;
    /** What has been found out by looking; what was fetched for the night; who comes along; which way one goes in. */
    facts: string[]; kit: string[]; hands: string[]; style: string;
    /** Looks taken in the same coat: somebody begins to remember it. */
    seen: number; worn: string; day: number;
  } | null;
  now: {
    k: string; style: string; m: number;
    /** Seconds gone, and how many there are; noise and bag, out of a hundred; faces remembered; what comes next. */
    sec: number; limit: number; noise: number; bag: number; trace: number; deck: string[]; facts: string[]; kit: string[]; hands: string[];
    /** Behind the counter, by day: who, and how many looked on. */
    who?: string; eyes?: number; good?: boolean;
  } | null;
  sack: { v: number; k: string; hands: string[]; who?: string } | null;
  /** When each was last done, by day, and the last of all. */
  done: Record<string, number>; last: number;
  /** Whoever was there and may talk: until this day. */
  talk: { ids: string[]; until: number; k: string } | null;
  /** The next morning's talk of the street. */
  news: { m: number; text: string } | null;
};

/** Men on their way to take a quarter off the player. */
export type Raid = { turf: string; by: string; m: number; men: number; st: "yolda" | "burada"; told: boolean; come: boolean };
export type Crew = {
  name: string;
  hands: Hand[];
  kasa: number;
  raid: Raid | null;
  /** How the player keeps each quarter: looks after it, or bleeds it. */
  how: Record<string, "koru" | "harac">;
  log: { m: number; text: string }[];
  /** When things were last done, by a short key. */
  f: Record<string, number>;
  /** Who sits behind the glass just now, since when. */
  cam?: { id: string; m: number };
};
/** Whose a quarter is ("" nobody's, "sen" the player's, or a rival) and how firmly it is held, 0–100. */
export type Turf = { who: string; grip: number };
/** Another crew: how many there are, how angry they are with the player, and until when there is peace. */
export type Rival = { men: number; kin: number; sulh: number };

export type Fight = {
  foe: string;
  name: string;
  hp: number;
  max: number;
  skill: number;
  /** 0 bare hands, 1 a stick or brass, 2 a blade. */
  armed: number;
  round: number;
  log: string[];
  why: "darp" | "cemo" | "soygun" | "hirsiz" | "kose" | "baskin" | "hesap" | "husumet" | "ring" | "yer";
  /** Between ropes: how one was when the bell rang. Somebody says stop long before a street would. */
  bas?: number;
  /** Which quarter it is over, and who stands with the player. */
  turf?: string;
  with?: string[];
  /** How he looks, when he is nobody one knows. */
  look?: Look;
  /** Whose people they are, and how many have come. */
  by?: string;
  men?: number;
  seen: boolean;
  guard: boolean;
  dazed: boolean;
  /** "" while it lasts; then yendi, yenildi, kacti, yatisti, korkuttu or verdi. */
  done: string;
  took: number;
  dirty?: boolean;
  weapon?: number;
  charged?: boolean;
  hospital?: boolean;
  /** The first week in the district: whatever happens in this one, the ambulance comes in time. */
  early?: boolean;
  /** It has been said that one more of those is one too many; and what it has come to, once it has. */
  dendi?: boolean;
  can?: "bicak" | "silah";
};

/** Something that goes on in the street: which, where, since when and until when; since when one has seen it, and whether one has gone past it; how it
 *  stands with it. Of the one who runs: where they are, which way they take, since which tick. What has come to it with a light on its roof. */
export type Olayda = {
  id: string; x: number; y: number; m: number; until: number; st: "var" | "kac" | "son"; gor?: number; gec?: 1; yaka?: 1; kacti?: 1;
  kx?: number; ky?: number; a?: number; path?: number[]; pi?: number; t0?: number; arac?: "ambulans" | "itfaiye" | "polis";
};
/** One of those who come after the player (sim/crime/chase.ts): a car or a pair of legs, where it is, and where it is going when it sees nobody. */
export type Unit = { k: "ekip" | "yaya"; x: number; y: number; a: number; v: number; to: [number, number] | null; stuck: number };
/** Since when and why; whether any of them sees the player just now, for how many ticks none has, and how many it takes; where they last did; how
 *  long a hand has been near; how much of the number plate they have read; whether the player was seen going in at a door, and has been asked
 *  after there; whether they have trusted their nose; and what they drove. */
export type Chase = { from: number; why: string; units: Unit[]; seen: boolean; lost: number; need: number; at: [number, number]; near: number; ticks: number; read: number; in?: 0 | 1; asked?: true | boolean; duck?: boolean; ride?: number };
export type World = {
  kaza?: { id: number; why: string; drunk: boolean; insured: boolean; damage: number; cost: number };
  v: number;
  seed: number;
  rng: number;
  tick: number;
  player: Player;
  npcs: Npc[];
  cats: Cat[];
  dogs?: Dog[];
  /** What the council has settled: which side of it, from which day on it stands there, and whether it has cracked since (sim/street/meclis.ts). */
  yapi?: Record<string, [side: 0 | 1, from: number, broken?: 1]>;
  /** spot id → occupant id */
  spots: Record<string, string>;
  chats: Chat[];
  feed: Feed[];
  weather: Weather;
  convo: Convo | null;
  tills: Record<string, number>;
  feedUntil: number;
  toast: { text: string; tick: number } | null;
  eco: Market;
  /** Set when the life has ended; the world stops. */
  over: string | null;
  /** The neighbours' own years (sim/people/comers.ts): the last New Year that was counted, what this year holds, who is married to whom, what has
   *  happened, what has been said how often, and the one who has just gone. */
  folk?: {
    y: number;
    plan: { m: number; k: string; a: string; b?: string; y?: string }[];
    pairs: Record<string, string>;
    log: { m: number; k: string; a: string; b?: string; n: string }[];
    said?: Record<string, number>;
    now?: { text: string; was: string; look: Look; rel: number; friends: string[] };
  };
  /** Whoever had this life before (sim/family/heir.ts), the first of them first. */
  nesil?: Ancestor[];
  /** Since when the days are only told of (sim/time/years.ts); the first step taken after that finds everybody at their own door. */
  paper?: number;
  fight: Fight | null;
  /** The quarter one is in, if it is not Daramcık; on the way to another, by what, and when one is there; and what each quarter that is asleep
   *  has kept for the day somebody comes back (sim/gecis.ts). */
  place?: string;
  yolda?: { to: string; how: string; at: number; kapi: number; /** Where one set out from; and by rail the line, its colour and the stations on the way. */ nerden?: string; ray?: { hat: string; renk: string; d: string[] }; /** What the meter of a taxi comes to. */ tl?: number; bus?: import("../sim/street/otobus.ts").BusTicket; misafir?: { ad: string; ickili: boolean; araba: number; soz: string; cevap?: string } } | null;
  areas?: Record<string, { m: number; cats: Cat[]; dogs?: Dog[]; street: Wheels[]; kareli?: World["kareli"]; cars: [id: number, x: number, y: number][]; /** The name one has there (sim/street/yeradi.ts). */ ad?: [itibar: number, tanin: number, heat: number] }>;
  chase?: Chase | null;
  /** The boxes over the doors that see nothing just now, and until when (sim/crime/tani.ts). */
  kor?: Record<string, number>;
  /** The yellow car that has been called, if one has; and the four mopeds that are hired out by the minute (sim/street/dama.ts). */
  taksi?: Taksi;
  /** A local passenger asking for a lift, walking to the kerb, or in the front seat. */
  yolcu?: { kim: string; arac: number; semt: string; bin: [number, number]; hedef: [number, number]; ad: string; son: number; teklif?: true; bindi?: true; laf?: string };
  /** A word that has just been thrown across the pavement and what came back; and where everybody has run from, and when (sim/people/sokak.ts). */
  soz?: { t: number; ben: string; kim: string; o: string };
  kacis?: { t: number; x: number; y: number };
  /** What is going on in the street just now, by itself (sim/people/olay.ts). */
  olay?: Olayda | null;
  kareli?: { id: number; x: number; y: number; a: number; var: 0 | 1; c?: number }[];
  /** The second stream of dice: whatever came with the telephone rolls here, so that the street's own days fall as they did. */
  rng2: number;
  /** Other people's vehicles, standing about or ridden by their owners. */
  street: Wheels[];
  /** The four quarters and the crews that want them. */
  turf: Record<string, Turf>;
  rivals: Record<string, Rival>;
  /** What is being said in the neighbourhood, the next number, what the player has heard, and what they have tried to set right with whom. */
  talk: { list: Rumour[]; next: number; heard: number[]; tried: string[] };
};
