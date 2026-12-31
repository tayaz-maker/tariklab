export type Risk = "Düşük" | "Orta" | "Yüksek" | "Çok Yüksek" | "Kritik";

export type ItemKind = "weapon" | "armor" | "vehicle" | "luxury";

export type CityId =
  | "istanbul" | "ankara" | "izmir" | "adana" | "bursa" | "kocaeli"
  | "antalya" | "mersin" | "gaziantep" | "samsun" | "trabzon" | "diyarbakir";
/** The quarters one can hold; the first four are İstanbul's, the rest stand in the order of src/game/ulke.ts. */
export type NeighborhoodId =
  | "eyup" | "tarlabasi" | "kadikoy" | "sultangazi"
  | "cincin" | "siteler" | "mamak"
  | "tepecik" | "kadifekale" | "karabaglar"
  | "daglioglu" | "sakirpasa" | "gulbahcesi"
  | "arabayatagi" | "duacinari"
  | "gebze" | "derince"
  | "zeytinkoy" | "kepez"
  | "demirtas" | "sevketsumer"
  | "duztepe" | "unaldi"
  | "canik" | "bafra"
  | "comlekci" | "moloz"
  | "baglar" | "benusen";

export type TabId =
  | "ben"
  | "icraat"
  | "sokak"
  | "hayat"
  | "klinik";

export type PlayerStatus = "serbest" | "nezaret" | "klinik";

export type CrewId = "gozcu" | "sofor" | "tahsil" | "tetik" | "avukat";

export type RelAct =
  | "flort"
  | "hediye"
  | "randevu"
  | "sevgili"
  | "baslat"
  | "gece"
  | "evlen"
  | "bitir";

export type FamilyChoice = "evlen" | "ustlen" | "reddet";

export interface PendingFamily {
  partnerId: string;
  name: string;
}

export type GambleKind = "rulet" | "blackjack" | "slot" | "kazi";

export type BulasId = "klamidya" | "belsoguklugu" | "ucuk" | "frengi";

/** An illness from a bed (amhane.ts). Times are minutes of the game's clock; belirti 0: it never shows. */
export interface Bulas {
  k: BulasId;
  at: number;
  belirti: number;
  soylendi: boolean;
  es: boolean;
  ilac: number;
}

export type InvestId = "altin" | "usd" | "usdt";

export interface Market {
  altin: number;
  usd: number;
  usdt: number;
}

export type LifeId =
  | "bira"
  | "raki"
  | "esrar"
  | "pavyon"
  | "amhane"
  | "korunma"
  | "tahlil"
  | "okey"
  | "evlen"
  | "bosan"
  | "cocuk";

export interface ShopItem {
  id: string;
  name: string;
  price: number;
  attackBonus: number;
  defenseBonus: number;
  desc: string;
  kind: ItemKind;
  itibarBonus?: number;
}

export interface Mission {
  id: string;
  name: string;
  energyCost: number;
  rewardCashMin: number;
  rewardCashMax: number;
  xpGain: number;
  risk: Risk;
  requiredItems?: string[];
  desc: string;
}

export interface JobTier {
  tier: number;
  title: string;
  missions: Mission[];
}

export interface Estate {
  id: string;
  name: string;
  cost: number;
  hourlyIncome: number;
  desc: string;
  kind?: "is" | "konut";
  prestige?: number;
}

export interface Rival {
  id: string;
  name: string;
  title: string;
  level: number;
  cash: number;
  health: number;
  attack: number;
  defense: number;
  alive: boolean;
  bounty: number;
  hospitalTicks: number;
  hood: NeighborhoodId;
  revengeTicks: number;
}

export interface Senet {
  kind: "alacak" | "borc";
  name: string;
  amount: number;
  dueGun: number;
  rivalId?: string;
}

export interface CrewDef {
  id: CrewId;
  name: string;
  role: string;
  wage: number;
  hire: number;
  itibar: number;
  perk: string;
}

export interface Partner {
  id: string;
  name: string;
  title: string;
  desc: string;
  gift: number;
  date: number;
}

export interface Horse {
  name: string;
  speed: number;
  form: number;
}

export interface RaceEntry {
  name: string;
  odds: number;
}

export interface ContractDef {
  id: string;
  npc: string;
  missionId: string;
  bonus: number;
  text: string;
}

export interface LogEntry {
  id: string;
  at: number;
  kind:
    | "job"
    | "pvp"
    | "shop"
    | "estate"
    | "system"
    | "jail"
    | "clinic"
    | "bounty"
    | "crew"
    | "bank"
    | "turf"
    | "contract"
    | "life"
    | "invest";
  text: string;
  moneyDelta?: number;
}

export interface Player {
  name: string;
  neighborhood: NeighborhoodId;
  level: number;
  xp: number;
  energy: number;
  stamina: number;
  health: number;
  cash: number;
  rusvet: number;
  itibar: number;
  inventory: string[];
  equippedWeapon: string | null;
  equippedArmor: string | null;
  equippedVehicle: string | null;
  properties: string[];
  gun: number;
  saat: number;
  dakika: number;
  durum: PlayerStatus;
  durumTick: number;
  incomeMult: number;
  eventCooldown: number;
  isi: number;
  crew: CrewId[];
  crewBusy: Partial<Record<CrewId, number>>;
  turf: Record<NeighborhoodId, number>;
  bank: number;
  bankAcc: number;
  senet: Senet | null;
  contractId: string | null;
  contractGun: number;
  seasonScore: number;
  seasonGun: number;
  upgrades: Record<string, number>;
  jobsDone: number;
  married: boolean;
  spouse: string | null;
  kids: number;
  buzz: number;
  high: number;
  horse: Horse | null;
  relations: Record<string, number>;
  girlfriend: string | null;
  pendingFamily: PendingFamily | null;
  altin: number;
  usd: number;
  usdt: number;
  kose: number;
  koseGun: number;
  saglikIzi: number;
  kondom: number;
  bulas: Bulas | null;
  senetPaid: number;
  senetDefaults: number;
  pendingSeasonCeremony: {
    score: number;
    title: string;
    bonus: number;
  } | null;
  streak: number;
  streakDay: string;
  refFrom: string | null;
  refClaimed: boolean;
  achievements: string[];
  tutorialStep: number;
  /** The six literary acquaintances (baglantilar.ts): closeness, memory and job of each. */
  baglanti?: Record<string, import("./baglantilar").BaglantiKayit>;
  /** Who of them rang today, until the boss talks to them or the day ends. */
  baglantiArayan?: string | null;
  baglantiGun?: number;
  /** The day of the last statement at the station (evatandas.ts). */
  ifadeGun?: number;
}

export interface Neighborhood {
  id: NeighborhoodId;
  name: string;
  blurb: string;
  perk: string;
}
