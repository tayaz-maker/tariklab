// How a quarter is put together, whichever it is: the ground, the houses, what stands about, where one can be. Daramcık is written with it by
// hand (world/areas/istanbul/kadikoy/daramcik.ts); any other is a table of data (Taslak) that mapOf turns into the same thing.
// Every quarter lies on a grid of the same size, so that whoever counts cells need not ask where it is: a smaller one is built up around its edges.
import type { Oda } from "./oda.ts";
import type { Style } from "../render/buildings.ts";

export const W = 120;
export const H = 36;
export const T = { SEA: 0, COBBLE: 1, PLAZA: 2, QUAY: 3, PIER: 4, GRASS: 5, FLOOR: 6, SOLID: 7, ALLEY: 8, BRIDGE: 9 } as const;

export type Building = {
  id: string;
  name: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  floors: number;
  venue?: boolean;
  /** A residential building with a proper name that gives no clue to its use. */
  residential?: true;
  /** Outside cell in front of the residents' street door. */
  res?: [number, number];
  door?: { out: [number, number]; in: [number, number] };
  backdrop?: boolean;
  /** Gone into only by whoever is let in, and nothing before it says so: from when to when (over midnight) there is a light on. And what it is called from inside. */
  gizli?: [from: number, to: number];
  ic?: string;
};

export type Prop = { k: string; x: number; y: number; a?: number };
export type Spot = {
  id: string;
  t: string;
  x: number;
  y: number;
  fx: number;
  fy: number;
  cx: number;
  cy: number;
  sit: boolean;
};
export type Service = { id: string; label: string; x: number; y: number };
export type Room = { counter: [number, number]; behind: [number, number][]; before: [number, number][] };
/** The small grey boxes over the doors: whose (nobody's: the city's), where they hang, which way they look (0 down the street, 1 to the right,
 *  2 all round) and how far. */
export type Goz = { id: string; ad: string; x: number; y: number; yon: 0 | 1 | 2; r: number; kimin: string };

/** One stroke of a picture, in whole pixels: a rectangle, an ellipse (centre and radii), a line, a dot, a block with its light and its shade, a row of
 *  bricks over a rectangle, letters, a name on a plate (its middle), or rows of characters read through a key of colours. */
export type Komut =
  | ["r", x: number, y: number, w: number, h: number, renk: string]
  | ["e", x: number, y: number, rx: number, ry: number, renk: string]
  | ["l", x0: number, y0: number, x1: number, y1: number, renk: string]
  | ["p", x: number, y: number, renk: string]
  | ["blok", x: number, y: number, w: number, h: number, renk: string]
  | ["tugla", x: number, y: number, w: number, h: number, renk: string]
  | ["harf", x: number, y: number, yazi: string, renk: string]
  | ["levha", x: number, y: number, yazi: string, zemin: string, renk: string]
  | ["satir", x: number, y: number, satirlar: string[], renkler: Record<string, string>]
  // what a landmark is made of: `cam` and `kemer` are windows, and somebody is behind some of them at night
  | ["cam", x: number, y: number, w: number, h: number, pervaz: string]
  | ["kemer", x: number, y: number, w: number, h: number, pervaz: string]
  | ["tas", x: number, y: number, w: number, h: number, renk: string]
  | ["almasik", x: number, y: number, w: number, h: number, tas: string, tugla: string]
  | ["govde", x: number, y: number, w: number, h: number, renk: string]
  | ["kubbe", cx: number, taban: number, rx: number, ry: number, renk: string]
  | ["kulah", cx: number, tepe: number, taban: number, r: number, renk: string, kavis: number]
  | ["cati", x: number, y: number, w: number, h: number, renk: string, egim: number, tur: "arduvaz" | "kiremit"]
  | ["alinlik", x: number, y: number, w: number, h: number, renk: string]
  | ["sutun", x: number, y: number, h: number, renk: string]
  | ["korkuluk", x: number, y: number, w: number, renk: string];
/** Something that stands nowhere else, drawn stroke by stroke: how large it is, where its top left corner goes from the corner of its cell, the
 *  shadow it throws (x, y, rx, ry on the picture), and what lights up at night. The dark line round it is drawn by itself. `parlak`: what the
 *  night does not darken; `projektor`: the floodlights on it (x, y, how wide, colour). A landmark one cannot go into is a house whose Style
 *  names its picture (`anit`): it is then put with its foot on the house's south edge, in the middle, and `ox`, `oy` only move it from there. */
export type Resim = {
  w: number; h: number; ox: number; oy: number; sh?: [number, number, number, number]; ciz: Komut[]; gece?: Komut[];
  parlak?: [x: number, y: number, w: number, h: number][];
  /** Whatever `gece` draws shines by itself, dot for dot: jets of coloured water, bulbs on a string, lights on a lake. No `parlak` over them, then. */
  isiyan?: true;
  projektor?: [x: number, y: number, r: number, renk: string][];
  /** Indoors: it is behind whoever stands or sits on its cell (an armchair, something on the wall). */
  arka?: true;
};

/** What a quarter looks like where it is not Daramcık, whose own look is written into render/: how each house is painted, what lies about, and
 *  the colours of its stones. */
export type Look = {
  houses: Record<string, Style>;
  /** The two colours of the floor in whatever can be gone into. */
  floors: Record<string, [string, string]>;
  /** Colours of the ground that differ from Daramcık's, by their name in render/ground.ts. */
  tones?: Record<string, string | string[]>;
  decor: { k: string; x: number; y: number; a?: number }[];
  /** Its own monuments and whatever else is drawn for it alone; `decor` and `props` call them by these names. */
  resimler?: Record<string, Resim>;
  /** What is written on the street signs (two lines; `levha` with a = 0, 1, …) and on the plates of the spring, the florist, the kiosk. */
  levhalar?: [string, string][];
  yazilar?: Partial<Record<"cesme" | "cicekci" | "bufe" | "kule", string>>;
  boats?: [x: number, y: number, which: number][];
  /** Pebbles laid in a pattern round the middle of a square: where, how wide (in cells), and which: rings through rings (if nothing is said), a star of eight, rays, waves, or a rug. */
  mozaik?: [x: number, y: number, r: number, desen?: "halka" | "yildiz" | "isin" | "dalga" | "kilim"];
  /** Its piers are of stone, not of planks. */
  tasIskele?: boolean;
  /** Little flags across the street: from where, and how many cells of them; or bulbs, or paper lanterns, which burn in the evening. */
  flags?: [x: number, y: number, length: number, kind?: "isik" | "fener"][];
  /** What stands parked there all day: a taxi rank, vans. `a`: where its nose points (0 east), `col`: its colour. The cells under it go into `solid`. */
  araclar?: { k: "taksi" | "panelvan" | "araba" | "motor" | "scooter"; x: number; y: number; a: number; col?: number }[];
  /** Where the pigeons are. */
  birds?: [number, number];
  /** Names for the big map, where the full one is too long; and what is written on its ground (left out: every stretch of ground by its name). */
  short?: Record<string, string>;
  labels?: [x: number, y: number, text: string][];
};
/** All that a quarter is while nobody is in it. world/map.ts holds the one that is lived in. */
export type AreaMap = {
  tiles: Uint8Array; rooms: Uint8Array; blocked: Uint8Array; doors: Set<number>;
  buildings: Building[]; props: Prop[]; spots: Record<string, Spot>; services: Service[];
  shopRooms: Record<string, Room>;
  rear: Record<string, { name: string; tier: number; at: string }>;
  /** The house a home of each size is in: from the cheapest up, and the big one that came last. */
  homes: string[];
  bins: [number, number][]; stroll: [number, number][]; routes: Record<string, [number, number][]>; naps: [number, number][];
  hours: Record<string, [number, number]>; boxes: Goz[];
  /** Where the tram stops along the street; a quarter without one has none. `hat`: what those stops are called, and what is said of the line. */
  tram: number[];
  hat?: Hat;
  /** From where to where water runs through it, and where one goes aboard a ferry; a quarter without them has them off the map. */
  canal: [number, number]; gangway: [number, number];
  /** Whether it lies on the water: the south is sea then, and houses otherwise. */
  sea: boolean;
  look?: Look;
  /** Where people from elsewhere leave their cars and their scooters, and which way those point (1.57 down the street, 0 along it). Daramcık's are in sim/street/wheels.ts. */
  park?: Park;
  /** Where its own cars go to and fro: from which column, how far, on which line, how wide they turn. Daramcık's are in sim/street/akis.ts. */
  trafik?: Serit[];
  /** What a place out of doors is called, and what keeps the rain off. */
  name(x: number, y: number, ground: number): string;
  shelter(x: number, y: number): boolean;
};
/** driveY is the opposite kerb at a bottleneck. The original bay remains unchanged for visits on foot. */
/** left, length, y of the middle, radius of the turn. */
export type Serit = [sol: number, boy: number, y: number, donus: number];
export type Park = { arabalar: [x: number, y: number, a: number, driveY?: number][]; motorlar: [x: number, y: number, a: number][] };
/** A tram line along the first street: its stops from west to east, and a sentence about it; `yeni`: the long new car runs on it, not the old red one. */
export type Hat = { duraklar: [x: number, ad: string][]; soz: string; yeni?: true };
/** Off every map. */
export const NOWHERE = -999;

export const cell = (x: number, y: number): number => y * W + x;
/** One number for an ordered pair of cells (the map has fewer than 65 536 cells). */
export const pairKey = (a: number, b: number): number => a * 65536 + b;
/** What cannot be stood on (1), and what can only be sat on (2). */
const BLOCK: Record<string, number> = {
  stall: 1, goal: 1, fence: 1, oven: 1,
  tree: 1, statue: 1, cart: 1, crate: 1, books: 1, table: 1, ttable: 1, counter: 1, shelf: 1, mal: 1, fridge: 1,
  bed: 1, sofa: 1, wardrobe: 1, stove: 1, booth: 1, barrier: 1, cathouse: 1, trays: 1, samovar: 1, planter: 1,
  bikes: 1, kitchen: 1, atm: 1, pump: 1, rack: 1, chair: 2, stool: 2, bench: 2, cicekci: 1, bufe: 1, cesme: 1, havuz: 1, hoop: 1, kofte: 1, koltuk: 2, koltuksol: 2,
};

/** The tools a quarter is built with. They need no `this`: whoever builds takes them out and uses them. */
export class Plan {
  tiles = new Uint8Array(W * H);
  cells = new Uint8Array(W * H);
  blocked = new Uint8Array(W * H);
  doors = new Set<number>();
  props: Prop[] = [];
  spots: Record<string, Spot> = {};
  buildings: Building[];
  constructor(buildings: Building[]) {
    this.buildings = buildings;
  }
  rect = (x0: number, y0: number, x1: number, y1: number, t: number): void => {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) this.tiles[cell(x, y)] = t;
  };
  /** The floors and doors of whatever can be gone into. `solid`: which of the others are laid into the ground here as well. */
  rooms = (solid: (b: Building) => boolean = () => true): void => {
    for (const b of this.buildings) if (!b.venue && solid(b)) this.rect(b.x0, b.y0, b.x1, b.y1, T.SOLID);
    this.buildings.filter((b) => b.venue).forEach((b, i) => {
      this.rect(b.x0, b.y0, b.x1, b.y1, T.FLOOR);
      for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) this.cells[cell(x, y)] = i + 1;
      const d = b.door!,
        o = cell(d.out[0], d.out[1]),
        n = cell(d.in[0], d.in[1]);
      this.doors.add(pairKey(o, n));
      this.doors.add(pairKey(n, o));
    });
  };
  prop = (k: string, x: number, y: number, a = 0): void => {
    this.props.push({ k, x, y, a });
    const b = BLOCK[k];
    if (b) this.blocked[cell(Math.floor(x), Math.floor(y))] = b;
  };
  /** Drawn and used by the lighting pass; it never blocks a cell. */
  lamp = (x: number, y: number): void => void this.props.push({ k: "lamp", x, y });
  spot = (id: string, t: string, x: number, y: number, fx: number, fy: number, sit = false): void => {
    this.spots[id] = { id, t, x, y, fx, fy, cx: Math.floor(x), cy: Math.floor(y), sit };
  };
  /** A table with two facing seats; `along` is the axis the seats sit on. */
  tableSet = (id: string, t: string, kind: string, x: number, y: number, along: "x" | "y"): void => {
    const { prop, spot } = this;
    prop(kind, x, y);
    const [ax, ay] = along === "x" ? [1, 0] : [0, 1];
    prop("stool", x - ax, y - ay);
    prop("stool", x + ax, y + ay);
    spot(`${id}a`, t, x - ax + 0.5, y - ay + 0.5, ax, ay, true);
    spot(`${id}b`, t, x + ax + 0.5, y + ay + 0.5, -ax, -ay, true);
  };
  bench = (id: string, x: number, y: number, face: "x" | "y"): void => {
    const { prop, spot } = this;
    prop("bench", x, y, face === "x" ? 1 : 0);
    if (face === "y") {
      spot(`${id}a`, "bench", x + 0.28, y + 0.5, 0, 1, true);
      spot(`${id}b`, "bench", x + 0.72, y + 0.5, 0, 1, true);
    } else {
      spot(`${id}a`, "bench", x + 0.5, y + 0.28, 1, 0, true);
      spot(`${id}b`, "bench", x + 0.5, y + 0.72, 1, 0, true);
    }
  };
  done = (rest: Omit<AreaMap, "tiles" | "rooms" | "blocked" | "doors" | "buildings" | "props" | "spots">): AreaMap => ({
    tiles: this.tiles, rooms: this.cells, blocked: this.blocked, doors: this.doors, buildings: this.buildings, props: this.props, spots: this.spots, ...rest,
  });
}

type Rect = [x0: number, y0: number, x1: number, y1: number];
/** A quarter as it is written: nothing but data, so that a table can be checked, copied and corrected without knowing the game. */
export type Taslak = {
  sea?: boolean;
  ground: [...Rect, keyof typeof T][];
  buildings: Building[];
  /** Rooms that are ready (world/oda.ts), each put into a house. */
  odalar?: Oda[];
  props: [kind: string, x: number, y: number, variant?: number][];
  benches?: [id: string, x: number, y: number, face: "x" | "y"][];
  /** id, what the seats are for, what kind of table, where, and along which axis one sits. */
  tables?: [id: string, t: string, kind: string, x: number, y: number, along: "x" | "y"][];
  /** id, what it is for, where, which way one looks, and whether one sits. */
  spots: [id: string, t: string, x: number, y: number, fx: number, fy: number, sit?: boolean][];
  lamps: [number, number][];
  services: Service[];
  homes: string[];
  shopRooms?: AreaMap["shopRooms"];
  rear?: AreaMap["rear"];
  bins: [number, number][];
  stroll: [number, number][];
  routes?: AreaMap["routes"];
  naps?: [number, number][];
  hours?: AreaMap["hours"];
  boxes?: Goz[];
  hat?: Hat;
  canal?: [number, number];
  gangway?: [number, number];
  /** What each stretch of ground is called; the first that fits, and the last is the name of the whole. */
  names: [...Rect, string][];
  /** Cells that something large stands on, over and above its own. */
  solid?: Rect[];
  /** Awnings and arcades; every interior is dry by itself. */
  shelter?: Rect[];
  park?: Park;
  /** At most three: a wide road of its own, clear of poles, parked cars and whatever a tram runs on (`semt-bak.mjs` says what is in the way). */
  trafik?: Serit[];
  look: Look;
};
/** The window that is lit all night stands two steps from the pump, towards the middle of the street; a quarter without cars says itself where. */
function bufesi(l: Service[]): Service[] {
  const pompa = l.find((s) => s.id === "benzin");
  return !pompa || l.some((s) => s.id === "bufe") ? [] : [{ id: "bufe", label: "Gece büfesi · 24 saat", x: pompa.x + (pompa.x > W / 2 ? -2 : 2), y: pompa.y }];
}
export function mapOf(q: Taslak): AreaMap {
  const p = new Plan(q.buildings),
    inside = ([x0, y0, x1, y1]: readonly (number | string)[], x: number, y: number): boolean => x >= +x0 && x < +x1 && y >= +y0 && y < +y1;
  p.rect(0, 0, W, H, T.SOLID);
  if (q.sea) p.rect(0, 27, W, H, T.SEA);
  for (const [x0, y0, x1, y1, t] of q.ground) p.rect(x0, y0, x1, y1, T[t]);
  p.rooms();
  for (const o of q.odalar ?? []) {
    for (const v of o.props) p.prop(...v);
    for (const v of o.tables ?? []) p.tableSet(...v);
    for (const v of o.spots ?? []) p.spot(...v);
  }
  for (const v of q.props) p.prop(...v);
  for (const v of q.benches ?? []) p.bench(...v);
  for (const v of q.tables ?? []) p.tableSet(...v);
  for (const v of q.spots) p.spot(...v);
  for (const v of q.lamps) p.lamp(...v);
  for (const [x0, y0, x1, y1] of q.solid ?? []) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) p.blocked[cell(x, y)] = 1;
  return p.done({
    services: [...q.services, ...bufesi(q.services), ...(q.hat?.duraklar ?? []).map(([x, ad]) => ({ id: "tramvay", label: `Tramvaya bin · ${ad}`, x, y: 9.5 }))], homes: q.homes, shopRooms: q.shopRooms ?? {}, rear: q.rear ?? {}, bins: q.bins, stroll: q.stroll, routes: q.routes ?? {}, naps: q.naps ?? [],
    hours: q.hours ?? {}, boxes: q.boxes ?? [], tram: (q.hat?.duraklar ?? []).map(([x]) => x), hat: q.hat, canal: q.canal ?? [NOWHERE, NOWHERE], gangway: q.gangway ?? [NOWHERE, NOWHERE], sea: !!q.sea, park: q.park, trafik: q.trafik,
    look: { ...q.look, labels: q.look.labels ?? q.names.slice(0, -1).map(([x0, y0, x1, y1, name]) => [(x0 + x1) / 2, (y0 + y1) / 2, name]) },
    name: (x, y) => (q.names.find((r) => inside(r, x, y)) ?? q.names.at(-1)!)[4],
    shelter: (x, y) => (q.shelter ?? []).some((r) => inside(r, x, y)),
  });
}
