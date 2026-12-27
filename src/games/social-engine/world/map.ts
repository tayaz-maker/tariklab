// The quarter that is lived in just now. Whoever wants to know what stands where reads it here (through world/district.ts) and need not know
// which one it is: the lists stay the same lists and are filled anew when one goes somewhere else (lay).
// What stands in another quarter is far away rather than missing: whoever asks for a house, a seat or a counter by name gets one that is out
// of everybody's reach, and nothing that lists what is here shows it.
import { H, NOWHERE, T, W, cell as idx, pairKey, type AreaMap, type Building, type Goz, type Hat, type Look, type Park, type Serit, type Prop, type Room, type Service, type Spot } from "./plan.ts";
import { daramcik } from "./areas/istanbul/kadikoy/daramcik.ts";

export { H, T, W } from "./plan.ts";
export type { Building, Goz, Prop, Spot } from "./plan.ts";

/** What is known of the quarter as a whole: which it is, whether it lies on the water, and its look if it is not Daramcık. `n` goes up
 *  every time one arrives somewhere: whoever has worked something out from the map does it again. */
export const HERE: { id: string; n: number; sea: boolean; look?: Look; hat?: Hat; park?: Park; trafik?: Serit[] } = { id: "", n: 0, sea: true };
/** Water that runs through it, from where to where. */
export const CANAL: [number, number] = [NOWHERE, NOWHERE];
export const BUILDINGS: Building[] = [];
export const VENUES: Building[] = [];
/** Buildings with a flat the player can live in. */
export const HOMES: string[] = [];
export const isHome = (id: string): boolean => HOMES.includes(id);
/** Rooms that stand empty until somebody takes one for a shop: the counter's two cells, who stands behind it (and beside),
 * and who comes to it (and waits). */
export const SHOP_ROOMS: Record<string, Room> = {};
export const isShopRoom = (id: string): boolean => id in SHOP_ROOMS;
/** The quarter the player's home is in, and the house a home of each size is in there. Like the map itself it is laid for the life that is being lived
 * (sim/yer.ts), so that whoever asks for the home need not know where that is. */
let ev = "daramcik";
export const evYeri = (): string => ev;
/** What the house of each size is called, from the cheapest up, in a quarter that has been fetched. */
export const evlerOf = (id: string): string[] => known[id].homes.map((h) => known[id].buildings.find((b) => b.id === h)?.name ?? "");
export function evKur(id: string): void {
  if (ev === id) return;
  ev = id;
  if (now) lay(HERE.id); // what is near and what is far away is told apart again
}
export const homeOfTier = (tier: number): string => known[ev].homes[Math.max(0, tier)] ?? known[ev].homes[3];
/** How comfortable a home of this tier is (sleep, peace at home, the gas bill): tier 4, the Selvili flat, sits with
 * the sea-view 2+1 although it was added last. */
export const comfortOf = (tier: number): number => [0, 1, 2, 3, 2][tier] ?? 1;
/** The bed and the chair of the flat in a building. */
export const homeSpots = (id: string): { bed: string; seat: string; cook: string } =>
  id === "marti" ? { bed: "home.bed", seat: "home.seat", cook: "home.cook" } : { bed: `${id}.bed`, seat: `${id}.seat`, cook: `${id}.cook` };
export const buildingById = (id: string): Building => BUILDINGS.find((b) => b.id === id) ?? elsewhere.houses[id];

/** The row behind the street: blocks with names of their own and flats for sale. One goes in through the house in front
 * (`tier` says which, as for every home), and the name stands over the back door, on the house `at` of the city beyond. */
export const REAR: Record<string, { name: string; tier: number; at: string }> = {};
/** What the player's own address is called: the block behind, if that is where the flat they bought is. */
export const homeName = (home: { tier: number; prop: string | null }): string => REAR[home.prop ?? ""]?.name ?? buildingById(homeOfTier(home.tier)).name;

export const PROPS: Prop[] = [];
export const SPOTS: Record<string, Spot> = {};
/** Where the tram stops along the street (sim/street/tram.ts names them). */
export const TRAM_XS: number[] = [];
/** Counters the player deals with instead of a person: where to stand to use each. */
export const SERVICES: Service[] = [];
/** The bins: what the quarter throws away stands here until somebody comes by with a cart (sim/work/ufak.ts). */
export const BINS: [number, number][] = [];
export const GANGWAY: [number, number] = [NOWHERE, NOWHERE];
export const STROLL: [number, number][] = [];
export const ROUTES: Record<string, [number, number][]> = {};
export const CAT_NAPS: [number, number][] = [];
export const OPEN_HOURS: Record<string, [number, number]> = {};
export const GOZLER: Goz[] = [];

let tiles: Uint8Array,
  rooms: Uint8Array,
  blocked: Uint8Array,
  doors: Set<number>,
  now: AreaMap,
  moves = 0,
  /** Places that come and go with what stands in the player's shop: at its counter and at its tables. */
  extra: string[] = [];
/** What the player has stood in their own flat (sim/family/house.ts) and in their shop (sim/work/shop.ts), on top of what the map
 * itself puts there. */
let placedAt: Record<string, number[]> = {};
/** Every cell that something stands on: the map's own things and the player's. */
export const solid = new Uint8Array(W * H);

/** The quarters one can be in, by name. Daramcık is there from the start; the others come in as they are fetched (world/areas/index.ts). */
const known: Record<string, AreaMap> = {};
export const know = (id: string, q: AreaMap): void => void (known[id] = q);
export const isKnown = (id: string): boolean => id in known;
/** The places of a quarter as they are written, whichever one is lived in just now. */
export const spotsOf = (id: string): Record<string, Spot> => known[id].spots;
/** Counters that have come to stand in a quarter since it was drawn: the ways out of it, once there is somewhere to go. */
export function addServices(id: string, more: Service[]): void {
  known[id].services = [...known[id].services, ...more];
  if (HERE.id === id) SERVICES.push(...more);
}
/** Another quarter's houses, seats and rooms, as they are to somebody who is not there. */
const elsewhere: { houses: Record<string, Building>; spots: Record<string, Spot>; rooms: Record<string, Room> } = { houses: {}, spots: {}, rooms: {} };
const OUT: [number, number] = [NOWHERE, NOWHERE];
function setApart(id: string): void {
  const out = { houses: {} as Record<string, Building>, spots: {}, rooms: {} },
    /** Found when it is asked for by name, and passed over by whoever goes through the list. */
    hide = (to: object, k: string, value: unknown): void => void Object.defineProperty(to, k, { value, writable: true });
  for (const other in known) if (other !== id) {
    const q = known[other];
    for (const b of q.buildings) out.houses[b.id] = { ...b, x0: NOWHERE, y0: NOWHERE, x1: NOWHERE, y1: NOWHERE, res: b.res && OUT, door: b.door && { out: OUT, in: OUT } };
    for (const k in q.spots) hide(out.spots, k, { ...q.spots[k], x: NOWHERE, y: NOWHERE, cx: NOWHERE, cy: NOWHERE });
    for (const k in q.shopRooms) hide(out.rooms, k, { counter: OUT, behind: q.shopRooms[k].behind.map(() => OUT), before: q.shopRooms[k].before.map(() => OUT) });
    for (const v of q.services) if (!SERVICES.some((o) => o.id === v.id)) SERVICES.push({ ...v, x: NOWHERE, y: NOWHERE });
  }
  Object.assign(elsewhere, out);
  // at home nothing is asked for that is not here, and the lists stay as plain as they were
  if (id === FIRST && ev === FIRST) return;
  Object.setPrototypeOf(SPOTS, out.spots);
  Object.setPrototypeOf(SHOP_ROOMS, out.rooms);
}
/** Where every life begins. */
export const FIRST = "daramcik";

/** Go and be somewhere: every list above is about this quarter from now on. Whatever was worked out from the last one is worked out again,
 * because `furnished` has moved on. */
export function lay(id: string): void {
  const list = <V>(to: V[], from: readonly V[]): void => void to.splice(0, to.length, ...from),
    table = <V>(to: Record<string, V>, from: Record<string, V>): void => {
      for (const k in to) delete to[k];
      Object.assign(to, from);
    };
  const q = known[id];
  // (what is far away is written so that it cannot be written over: it goes first)
  for (const to of [SPOTS, SHOP_ROOMS]) Object.setPrototypeOf(to, Object.prototype);
  now = q;
  ({ tiles, rooms, blocked, doors } = q);
  Object.assign(HERE, { id, n: HERE.n + 1, sea: q.sea, look: q.look, hat: q.hat, park: q.park, trafik: q.trafik });
  list(CANAL, q.canal);
  list(GANGWAY, q.gangway);
  list(BUILDINGS, q.buildings);
  list(VENUES, q.buildings.filter((b) => b.venue));
  list(PROPS, q.props);
  list(HOMES, [...new Set([...known[FIRST].homes, ...q.homes, ...known[ev].homes])]);
  list(TRAM_XS, q.tram);
  list(SERVICES, q.services);
  list(BINS, q.bins);
  list(STROLL, q.stroll);
  list(CAT_NAPS, q.naps);
  list(GOZLER, q.boxes);
  table(SHOP_ROOMS, q.shopRooms);
  table(SPOTS, q.spots);
  table(ROUTES, q.routes);
  table(OPEN_HOURS, q.hours);
  placedAt = {};
  extra = [];
  solid.set(blocked);
  setApart(id);
  moves++;
}

// ---- queries --------------------------------------------------------------------------
/** Whether a place is in this quarter at all. */
export const isHere = (q: { x: number }): boolean => q.x > NOWHERE + 9;
export const inMap = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W && y < H;
export const tileAt = (x: number, y: number): number => (inMap(x, y) ? tiles[idx(x, y)] : T.SEA);
export const roomAt = (x: number, y: number): number => (inMap(x, y) ? rooms[idx(x, y)] : 0);
export function setFurniture(cells: number[], where = "ev"): void {
  for (const i of placedAt[where] ?? []) solid[i] = blocked[i];
  placedAt[where] = cells;
  for (const k in placedAt) for (const i of placedAt[k]) solid[i] ||= 1;
  moves++;
}
export function setSpots(list: Spot[]): void {
  for (const id of extra) delete SPOTS[id];
  for (const s of list) SPOTS[s.id] = s;
  extra = list.map((s) => s.id);
}
/** Goes up whenever furniture is moved, and when the whole quarter is another: whoever remembers a way asks this first. */
export const furnished = (): number => moves;
/** What the map itself stands on a cell. */
export const fixedAt = (x: number, y: number): number => (inMap(x, y) ? blocked[idx(x, y)] : 1);
export const blockAt = (x: number, y: number): number => (inMap(x, y) ? solid[idx(x, y)] : 1);
export const isGround = (x: number, y: number): boolean => {
  const t = tileAt(x, y);
  return t !== T.SEA && t !== T.SOLID;
};
/** Free to stand on: ground that no prop occupies. */
export const isOpen = (x: number, y: number): boolean => isGround(x, y) && blockAt(x, y) === 0;

/** Walls sit on tile edges: rooms connect to the street only through their door pair. */
export function canCross(ax: number, ay: number, bx: number, by: number): boolean {
  if (rooms[idx(ax, ay)] === rooms[idx(bx, by)]) return true;
  return doors.has(pairKey(idx(ax, ay), idx(bx, by)));
}

/** The venue the point is inside, or null on the street. */
export function venueAt(x: number, y: number): Building | null {
  const r = roomAt(Math.floor(x), Math.floor(y));
  return r ? VENUES[r - 1] : null;
}

export function areaName(x: number, y: number): string {
  const v = venueAt(x, y);
  return v ? (v.ic ?? v.name) : now.name(x, y, tileAt(Math.floor(x), Math.floor(y)));
}
/** Covered ground: awnings, the fishmonger's porch and every interior. */
export const isSheltered = (x: number, y: number): boolean => !!venueAt(x, y) || now.shelter(x, y);
export const isOpenAt = (id: string, tod: number): boolean => !!OPEN_HOURS[id] && tod >= OPEN_HOURS[id][0] && tod < OPEN_HOURS[id][1];

know(FIRST, daramcik);
/** Where one lives: the flats of every size and the blocks behind them are that quarter's, wherever one happens to be. */
Object.assign(REAR, daramcik.rear);
lay(FIRST);
