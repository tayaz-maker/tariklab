// DARAMCIK — İskele Meydanı slice. An original waterfront quarter in the spirit of the
// Anatolian-side ferry neighbourhoods of İstanbul: pier, market street, tea garden, cats.
// Axes: x grows to screen bottom-right, y to screen bottom-left. The camera sees the
// +x and +y faces of every box, so shop fronts face the square and the sea is in front.

// East of the old slice a canal (x 45–47) runs down to the sea; two bridges cross it to
// Değirmenaltı, the neighbourhood on the far bank: a street of evening trade, the police
// station, a park and the mosque. Past the mosque the street runs on into Selvili (x 84–119):
// the bakery, the old double bath-house, the headman's office, the Tuesday market and a
// five-a-side pitch, with three apartment blocks along Pazar Caddesi.
export const W = 120;
/** The canal between the two neighbourhoods. */
export const CANAL: [number, number] = [45, 48];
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
  /** Outside cell in front of the residents' street door. */
  res?: [number, number];
  door?: { out: [number, number]; in: [number, number] };
  backdrop?: boolean;
};

export const BUILDINGS: Building[] = [
  { id: "marti", name: "Martı Apartmanı", x0: 8, y0: 3, x1: 14, y1: 9, floors: 4, venue: true, res: [11, 9], door: { out: [11, 9], in: [11, 8] } },
  { id: "sahaf", name: "Sahaf Pasajı", x0: 16, y0: 3, x1: 21, y1: 9, floors: 3, res: [17, 9] },
  { id: "bakkal", name: "Çarşı Bakkalı", x0: 21, y0: 3, x1: 27, y1: 9, floors: 3, venue: true, res: [21, 9], door: { out: [24, 9], in: [24, 8] } },
  { id: "balik", name: "Kaptan'ın Balıkçısı", x0: 27, y0: 3, x1: 31, y1: 8, floors: 1 },
  { id: "lokanta", name: "Rıhtım Lokantası", x0: 31, y0: 3, x1: 38, y1: 9, floors: 2, venue: true, res: [31, 9], door: { out: [34, 9], in: [34, 8] } },
  { id: "fener", name: "Fener Apartmanı", x0: 38, y0: 3, x1: 42, y1: 9, floors: 4, venue: true, res: [40, 9], door: { out: [40, 9], in: [40, 8] } },
  { id: "kose", name: "Köşe Han", x0: 2, y0: 3, x1: 8, y1: 9, floors: 4 },
  { id: "eczane", name: "Derman Eczanesi", x0: 2, y0: 9, x1: 8, y1: 13, floors: 3, res: [8, 11] },
  { id: "cay", name: "Karabatak Çay Ocağı", x0: 2, y0: 13, x1: 8, y1: 19, floors: 2, venue: true, res: [8, 13], door: { out: [8, 16], in: [7, 16] } },
  // a pavilion on the square, let to whoever pays for it (world/shops.ts)
  { id: "kosk", name: "Meydan Köşkü", x0: 36, y0: 18, x1: 41, y1: 22, floors: 1, venue: true, door: { out: [38, 22], in: [38, 21] } },
  { id: "poyraz", name: "Poyraz Apartmanı", x0: 2, y0: 19, x1: 8, y1: 24, floors: 4, venue: true, res: [8, 21], door: { out: [8, 21], in: [7, 21] } },
  // Değirmenaltı, across the canal
  { id: "pavyon", name: "Yıldız Pavyon", x0: 51, y0: 3, x1: 57, y1: 9, floors: 2 },
  { id: "kahve", name: "Değirmen Kıraathanesi", x0: 57, y0: 3, x1: 62, y1: 9, floors: 3, res: [58, 9] },
  { id: "berber", name: "Berber Cemil", x0: 62, y0: 3, x1: 66, y1: 9, floors: 3, res: [63, 9] },
  { id: "nalbur", name: "Değirmen Nalburiye", x0: 68, y0: 3, x1: 73, y1: 9, floors: 2 },
  { id: "ruzgar", name: "Rüzgâr Apartmanı", x0: 73, y0: 3, x1: 78, y1: 9, floors: 5, res: [75, 9] },
  { id: "tepe", name: "Tepe Apartmanı", x0: 78, y0: 3, x1: 83, y1: 9, floors: 4, res: [80, 9] },
  { id: "karakol", name: "Daramcık Polis Merkezi", x0: 52, y0: 14, x1: 58, y1: 19, floors: 2 },
  { id: "cami", name: "Değirmenaltı Camii", x0: 73, y0: 14, x1: 81, y1: 21, floors: 2 },
  // Selvili, along Pazar Caddesi
  { id: "firin", name: "Has Fırın", x0: 85, y0: 3, x1: 89, y1: 9, floors: 3, venue: true, res: [87, 9], door: { out: [87, 9], in: [87, 8] } },
  { id: "hamam", name: "Selvili Çifte Hamamı", x0: 89, y0: 3, x1: 96, y1: 9, floors: 1 },
  { id: "muhtar", name: "Selvili Muhtarlığı", x0: 96, y0: 3, x1: 100, y1: 9, floors: 2, res: [98, 9] },
  { id: "lale", name: "Lale Apartmanı", x0: 100, y0: 3, x1: 106, y1: 9, floors: 5, venue: true, res: [103, 9], door: { out: [103, 9], in: [103, 8] } },
  { id: "selvi", name: "Selvi Apartmanı", x0: 106, y0: 3, x1: 111, y1: 9, floors: 4, venue: true, res: [109, 9], door: { out: [107, 9], in: [107, 8] } },
  { id: "cinar", name: "Çınar Apartmanı", x0: 111, y0: 3, x1: 116, y1: 9, floors: 4, venue: true, res: [113, 9], door: { out: [114, 9], in: [114, 8] } },
  { id: "han", name: "Yokuş Han", x0: 116, y0: 3, x1: 120, y1: 9, floors: 5 },
  // where two short lanes end, on either side of the canal
  { id: "sokhane", name: "Sokhane", x0: 42, y0: 0, x1: 45, y1: 3, floors: 1 },
  { id: "amhane", name: "Amhane", x0: 48, y0: 0, x1: 51, y1: 3, floors: 1 },
];

export const VENUES = BUILDINGS.filter((b) => b.venue);
/** Buildings with a flat the player can live in: the cheap ones in Martı, a sea view in Fener, a garden flat in Poyraz,
 * and a 2+1 in Lale Apartmanı in Selvili. */
export const HOMES = ["marti", "fener", "poyraz", "lale"];
export const isHome = (id: string): boolean => HOMES.includes(id);
/** Rooms that stand empty until somebody takes one for a shop: the counter's two cells, who stands behind it (and beside),
 * and who comes to it (and waits). */
export const SHOP_ROOMS: Record<string, { counter: [number, number]; behind: [number, number][]; before: [number, number][] }> = {
  selvi: { counter: [109, 5], behind: [[109, 4], [110, 4]], before: [[109, 6], [108, 6], [108, 7]] },
  cinar: { counter: [111, 5], behind: [[112, 4], [111, 4]], before: [[112, 6], [113, 6], [113, 7]] },
  kosk: { counter: [36, 20], behind: [[37, 19], [36, 19]], before: [[37, 21], [38, 20], [39, 20]] },
};
export const isShopRoom = (id: string): boolean => id in SHOP_ROOMS;
/** Which building a home of this size is in. */
export const homeOfTier = (tier: number): string => (tier === 4 ? "lale" : tier >= 3 ? "poyraz" : tier === 2 ? "fener" : "marti");
/** How comfortable a home of this tier is (sleep, peace at home, the gas bill): tier 4, the Selvili flat, sits with
 * the sea-view 2+1 although it was added last. */
export const comfortOf = (tier: number): number => [0, 1, 2, 3, 2][tier] ?? 1;
/** The bed and the chair of the flat in a building. */
export const homeSpots = (id: string): { bed: string; seat: string; cook: string } =>
  id === "marti" ? { bed: "home.bed", seat: "home.seat", cook: "home.cook" } : { bed: `${id}.bed`, seat: `${id}.seat`, cook: `${id}.cook` };
export const buildingById = (id: string): Building => BUILDINGS.find((b) => b.id === id)!;

/** The row behind the street: blocks with names of their own and flats for sale. One goes in through the house in front
 * (`tier` says which, as for every home), and the name stands over the back door, on the house `at` of the city beyond. */
export const REAR: Record<string, { name: string; tier: number; at: string }> = {
  otuzbirler: { name: "Otuzbirler Apartmanı", tier: 1, at: "bn9_-4" },
  gotalti: { name: "Götaltı Apartmanı", tier: 0, at: "bn2_-4" },
  domalan: { name: "Domalan Apartmanı", tier: 2, at: "bn37_-4" },
  daliyarak: { name: "Dalıyarak Apartmanı", tier: 2, at: "bn30_-4" },
  dolluk: { name: "Döllük Apartmanı", tier: 3, at: "bw-5_18" },
  yarakli: { name: "Yaraklı Apartmanı", tier: 4, at: "bn100_-4" },
  yarakalti: { name: "Yarakaltı Apartmanı", tier: 4, at: "bn107_-4" },
};
/** What the player's own address is called: the block behind, if that is where the flat they bought is. */
export const homeName = (home: { tier: number; prop: string | null }): string => REAR[home.prop ?? ""]?.name ?? buildingById(homeOfTier(home.tier)).name;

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

const tiles = new Uint8Array(W * H);
const rooms = new Uint8Array(W * H);
const blocked = new Uint8Array(W * H);
export const PROPS: Prop[] = [];
export const SPOTS: Record<string, Spot> = {};
const doorPairs = new Set<number>();

const idx = (x: number, y: number): number => y * W + x;
/** One number for an ordered pair of cells (the map has fewer than 65 536 cells). */
const pairKey = (a: number, b: number): number => a * 65536 + b;
const rect = (x0: number, y0: number, x1: number, y1: number, t: number) => {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) tiles[idx(x, y)] = t;
};

// ---- ground ---------------------------------------------------------------------------
rect(0, 0, 45, 27, T.SOLID); // everything on land starts as built-up city
rect(8, 9, 42, 13, T.COBBLE); // Çarşı Sokağı
rect(8, 13, 42, 24, T.PLAZA); // İskele Meydanı
rect(0, 24, 45, 27, T.QUAY); // Rıhtım, along the sea
rect(42, 3, 45, 24, T.QUAY); // east quay
rect(14, 3, 16, 9, T.ALLEY); // Keten Sokak
rect(27, 8, 31, 9, T.COBBLE); // fishmonger's covered porch
rect(23, 27, 27, 34, T.PIER); // Daramcık İskelesi
// ---- Değirmenaltı ---------------------------------------------------------------------
rect(48, 0, W, 27, T.SOLID);
rect(45, 10, 48, 12, T.BRIDGE); // Çarşı Köprüsü carries the street over the canal
rect(45, 25, 48, 26, T.BRIDGE); // a footbridge along the quay
rect(48, 3, 51, 24, T.QUAY); // the canal's east bank
rect(48, 24, W, 27, T.QUAY); // the quay carries on east
rect(51, 9, W, 13, T.COBBLE); // Değirmen Caddesi
rect(51, 13, W, 24, T.PLAZA); // Karakol Meydanı and the mosque court
rect(60, 13, 71, 24, T.GRASS); // Değirmen Parkı
rect(51, 20, 55, 24, T.GRASS); // Amısulu Parkı, by the canal
rect(98, 27, 100, 33, T.PIER); // Kangele İskelesi
rect(113, 27, 115, 33, T.BRIDGE); // the stones that lead out to Sikkale
rect(66, 3, 68, 9, T.ALLEY); // Tulumba Sokak
// ---- Selvili ----------------------------------------------------------------------------
rect(83, 3, 85, 9, T.ALLEY); // Selvi Yokuşu climbs away north between the mosque quarter and the bakery
rect(106, 14, 118, 22, T.GRASS); // the five-a-side pitch: artificial turf
for (const b of BUILDINGS) if (b.x0 >= 48 && !b.venue) rect(b.x0, b.y0, b.x1, b.y1, T.SOLID);
VENUES.forEach((b, i) => {
  for (let y = b.y0; y < b.y1; y++)
    for (let x = b.x0; x < b.x1; x++) {
      tiles[idx(x, y)] = T.FLOOR;
      rooms[idx(x, y)] = i + 1;
    }
  const d = b.door!;
  doorPairs.add(pairKey(idx(d.out[0], d.out[1]), idx(d.in[0], d.in[1])));
  doorPairs.add(pairKey(idx(d.in[0], d.in[1]), idx(d.out[0], d.out[1])));
});

// ---- props and spots ------------------------------------------------------------------
const BLOCK: Record<string, number> = {
  stall: 1, goal: 1, fence: 1, oven: 1,
  tree: 1, statue: 1, cart: 1, crate: 1, books: 1, table: 1, ttable: 1, counter: 1, shelf: 1, fridge: 1,
  bed: 1, sofa: 1, wardrobe: 1, stove: 1, booth: 1, barrier: 1, cathouse: 1, trays: 1, samovar: 1, planter: 1,
  bikes: 1, kitchen: 1, atm: 1, pump: 1, rack: 1, chair: 2, stool: 2, bench: 2, cicekci: 1, bufe: 1, cesme: 1, havuz: 1, hoop: 1, kofte: 1,
};
function prop(k: string, x: number, y: number, a = 0): void {
  PROPS.push({ k, x, y, a });
  const b = BLOCK[k];
  if (b) blocked[idx(Math.floor(x), Math.floor(y))] = b;
}
function spot(id: string, t: string, x: number, y: number, fx: number, fy: number, sit = false): void {
  SPOTS[id] = { id, t, x, y, fx, fy, cx: Math.floor(x), cy: Math.floor(y), sit };
}
/** A table with two facing seats; `along` is the axis the seats sit on. */
function tableSet(id: string, t: string, kind: string, x: number, y: number, along: "x" | "y"): void {
  prop(kind, x, y);
  const [ax, ay] = along === "x" ? [1, 0] : [0, 1];
  prop("stool", x - ax, y - ay);
  prop("stool", x + ax, y + ay);
  spot(`${id}a`, t, x - ax + 0.5, y - ay + 0.5, ax, ay, true);
  spot(`${id}b`, t, x + ax + 0.5, y + ay + 0.5, -ax, -ay, true);
}
function bench(id: string, x: number, y: number, face: "x" | "y"): void {
  prop("bench", x, y, face === "x" ? 1 : 0);
  if (face === "y") {
    spot(`${id}a`, "bench", x + 0.28, y + 0.5, 0, 1, true);
    spot(`${id}b`, "bench", x + 0.72, y + 0.5, 0, 1, true);
  } else {
    spot(`${id}a`, "bench", x + 0.5, y + 0.28, 1, 0, true);
    spot(`${id}b`, "bench", x + 0.5, y + 0.72, 1, 0, true);
  }
}

// Karabatak tea garden under the plane trees
prop("tree", 11, 15, 0);
prop("tree", 14, 19, 1);
tableSet("to1", "teaOut", "ttable", 10, 14, "x");
tableSet("to2", "teaOut", "ttable", 13, 14, "x");
tableSet("to3", "teaOut", "ttable", 10, 17, "y");
tableSet("to4", "teaOut", "ttable", 13, 17, "y");
tableSet("to5", "teaOut", "ttable", 10, 20, "x");
tableSet("to6", "teaOut", "ttable", 13, 21, "x");

// Karabatak Çay Ocağı, inside
prop("samovar", 2, 14);
prop("counter", 2, 15);
prop("counter", 2, 16);
spot("w.cay", "work", 3.5, 15.5, 1, 0);
spot("w.cay2", "work", 3.5, 14.5, 1, 0);
tableSet("ti1", "teaIn", "ttable", 5, 14, "x");
tableSet("ti2", "teaIn", "ttable", 5, 17, "x");
tableSet("ti3", "teaIn", "ttable", 3, 18, "x");

// Çarşı Bakkalı
prop("shelf", 21, 3, 0);
prop("shelf", 22, 3, 1);
prop("shelf", 23, 3, 2);
prop("shelf", 24, 3, 3);
prop("fridge", 26, 3);
prop("shelf", 21, 5, 4);
prop("shelf", 21, 6, 5);
prop("shelf", 23, 6, 6);
prop("counter", 25, 6, 1);
prop("counter", 26, 6, 1);
spot("w.bakkal", "work", 25.5, 5.5, 0, 1);
spot("w.bakkal2", "work", 26.5, 4.5, 0, 1);
spot("c.bakkal", "cust", 25.5, 7.5, 0, -1);
prop("crate", 22, 9, 0);
prop("crate", 23, 9, 1);
prop("crate", 25, 9, 2);
prop("crate", 26, 9, 3);

// Kaptan'ın Balıkçısı: open-fronted stall, trays on the street
prop("trays", 28, 9, 0);
prop("trays", 29, 9, 1);
prop("trays", 30, 9, 2);
spot("w.balik", "work", 29.5, 8.55, 0, 1);
spot("w.balik2", "work", 28.4, 8.55, 0, 1);
spot("c.balik", "cust", 29.5, 10.5, 0, -1);

// Rıhtım Lokantası
prop("kitchen", 31, 3, 0);
prop("kitchen", 32, 3, 1);
prop("fridge", 33, 3);
prop("counter", 31, 5, 2);
prop("counter", 32, 5, 2);
prop("counter", 33, 5, 2);
spot("w.lokanta", "work", 32.5, 4.5, 0, 1);
spot("c.lokanta", "cust", 32.5, 6.5, 0, -1);
tableSet("lk1", "lok", "table", 36, 4, "x");
tableSet("lk2", "lok", "table", 36, 6, "x");
tableSet("lk3", "lok", "table", 32, 7, "x");
["34.5,5.5", "34.5,6.5", "36.5,5.3", "33.5,6.5", "35.5,7.5"].forEach((s, i) => {
  const [x, y] = s.split(",").map(Number);
  spot(`w.garson${i}`, "work", x, y, 0, 1);
});

// The player's ground-floor flat in Martı Apartmanı
prop("bed", 8, 3);
prop("bed", 9, 3, 1);
prop("wardrobe", 13, 3);
prop("stove", 12, 3);
prop("sofa", 8, 6);
prop("sofa", 8, 7, 1);
prop("table", 12, 6);
prop("stool", 12, 7);
spot("home.seat", "home", 12.5, 7.5, 0, -1, true);
spot("home.bed", "bed", 8.9, 3.55, 0, 1, true);
spot("home.cook", "cook", 12.5, 4.5, 0, -1);
spot("marti.dolap", "dolap", 13.5, 4.5, 0, -1);
spot("marti.misafir", "misafir", 9.5, 6.5, 1, 0);
prop("rug", 10, 6);

// A sea-view flat in Fener Apartmanı
prop("bed", 38, 3);
prop("bed", 39, 3, 1);
prop("wardrobe", 41, 3);
prop("stove", 41, 5);
prop("sofa", 38, 6);
prop("sofa", 38, 7, 1);
prop("table", 41, 7);
prop("stool", 41, 8);
spot("fener.seat", "home", 41.5, 8.5, 0, -1, true);
spot("fener.bed", "bed", 38.9, 3.55, 0, 1, true);
spot("fener.cook", "cook", 40.5, 5.5, 1, 0);
spot("fener.dolap", "dolap", 41.5, 4.5, 0, -1);
spot("fener.misafir", "misafir", 39.5, 6.5, 1, 0);

// A garden flat in Poyraz Apartmanı
prop("bed", 2, 19);
prop("bed", 3, 19, 1);
prop("wardrobe", 5, 19);
prop("stove", 6, 19);
prop("fridge", 7, 19);
prop("sofa", 2, 22);
prop("sofa", 2, 23, 1);
prop("table", 5, 22);
prop("stool", 5, 23);
prop("planter", 7, 23, 1);
spot("poyraz.seat", "home", 5.5, 23.5, 0, -1, true);
spot("poyraz.bed", "bed", 2.9, 19.55, 0, 1, true);
spot("poyraz.cook", "cook", 6.5, 20.5, 0, -1);
spot("poyraz.dolap", "dolap", 5.5, 20.5, 0, -1);
spot("poyraz.misafir", "misafir", 3.5, 22.5, 1, 0);

// A 2+1 in Lale Apartmanı, Selvili: a gas boiler, a kitchen at the back, a sofa by the window
prop("bed", 100, 3);
prop("bed", 101, 3, 1);
prop("wardrobe", 102, 3);
prop("stove", 104, 3);
prop("fridge", 105, 3);
prop("sofa", 100, 6);
prop("sofa", 100, 7, 1);
prop("table", 105, 7);
prop("stool", 105, 8);
prop("planter", 100, 8, 2);
spot("lale.seat", "home", 105.5, 8.5, 0, -1, true);
spot("lale.bed", "bed", 100.9, 3.55, 0, 1, true);
spot("lale.cook", "cook", 104.5, 4.5, 0, -1);
spot("lale.dolap", "dolap", 102.5, 4.5, 0, -1);
spot("lale.misafir", "misafir", 101.5, 6.5, 1, 0);
prop("rug", 102, 5);
prop("rug", 3, 21);

// Street furniture on Çarşı Sokağı
prop("books", 19, 9, 0);
prop("books", 20, 9, 1);
prop("stool", 18, 9);
spot("w.sahaf", "work", 18.5, 9.5, 0, 1, true);
spot("c.sahaf", "browse", 19.5, 10.5, 0, -1);
spot("c.sahaf2", "browse", 20.5, 10.5, 0, -1);
prop("barrier", 14, 3);
prop("barrier", 15, 3, 1);
[24, 25, 26].forEach((y, i) => prop("barrier", 0, y, i % 2)); // the quay is being relaid further west
prop("cathouse", 16, 13);
spot("feed", "feed", 17.5, 14.5, -1, 0);
prop("bikes", 33, 13);

// İskele Meydanı
prop("statue", 24, 17, 0);
prop("statue", 25, 17, 1);
prop("statue", 24, 18, 2);
prop("statue", 25, 18, 3);
spot("meet0", "meet", 23.5, 19.5, 1, -1);
spot("meet1", "meet", 26.5, 19.5, -1, -1);
spot("meet2", "meet", 26.5, 16.5, -1, 1);
spot("meet3", "meet", 23.5, 16.5, 1, 1);
[[18, 14], [32, 14], [18, 22], [33, 21], [38, 17]].forEach(([x, y], i) => prop("tree", x, y, i + 2));
prop("planter", 21, 13, 0);
prop("planter", 29, 13, 1);
prop("planter", 37, 13, 2);
bench("bq1", 12, 24, "y");
bench("bq2", 18, 24, "y");
bench("bq3", 32, 24, "y");
bench("bq4", 36, 24, "y");
bench("be1", 42, 15, "x");
bench("be2", 42, 20, "x");
bench("bs1", 22, 20, "y");
bench("bs2", 28, 15, "y");
prop("cart", 21, 22);
spot("w.simit", "work", 21.5, 21.5, 0, 1);
spot("c.simit", "cust", 21.5, 23.5, 0, -1);
spot("c.simit2", "cust", 22.5, 23.4, -1, -1);
// where whoever sells meat balls puts his cart: under a sheet until he has come (world/people.ts: EDEBIYAT)
prop("kofte", 34, 17);
spot("w.kofte", "work", 34.5, 16.5, 0, 1);
spot("c.kofte", "cust", 34.5, 18.5, 0, -1);
spot("w.busk", "work", 29.5, 21.5, 0, 1);
[[28.5, 23.5], [30.5, 23.5], [31.5, 22.5], [27.5, 22.5]].forEach(([x, y], i) =>
  spot(`aud${i}`, "aud", x, y, x < 29.5 ? 1 : -1, -1),
);

// where one sits, looks and walks on the few days a year on which something is put out here (world/fairs.ts)
[20, 21, 22, 23, 24, 25, 26, 27].forEach((x, i) => spot(`ms${i}`, "masa", x + 0.5, 15.5, 0, -1, true));
[20, 22, 23, 24, 25, 26, 27].forEach((x, i) => spot(`mk${i}`, "karsi", x + 0.5, 13.5, 0, 1, true));
[16, 20, 29, 33].forEach((x, i) => [0, 1].forEach((k) => spot(`fu${i * 2 + k}`, "fuar", x + k * 0.9 + 0.1, (i < 2 ? 17 : 18) + 1.5, 0, -1)));
Array.from({ length: 14 }, (_, i) => spot(`al${i}`, "alay", 12.5 + i * 2, 11.5 + (i % 2) * 0.4, 1, 0));
[[22.1, 16.3], [26.9, 16.3], [21, 16.4], [28, 16.4], [22.7, 17.2], [26.4, 17.2], [21.5, 17.3], [27.6, 17.3], [20.4, 17.2], [28.8, 17.2], [22.1, 18.2], [27, 18.2]].forEach(([x, y], i) => spot(`sy${i}`, "seyir", x, y, 0, -1));

// Rıhtım: anglers, a boatman and the pier
[[5, 26], [9, 26], [15, 26], [20, 26], [33, 26], [39, 26]].forEach(([x, y], i) =>
  spot(`fish${i}`, "fish", x + 0.5, y + 0.62, 0, 1),
);
spot("fish6", "fish", 44.62, 12.5, 1, 0);
spot("fish7", "fish", 44.62, 18.5, 1, 0);
prop("stool", 43, 22);
spot("w.kayik", "work", 43.5, 22.5, 1, 0, true);
prop("booth", 26, 27);
prop("atm", 30, 24);
prop("rack", 34, 24, 0); // scooters for hire, under a bit of canvas
prop("rack", 35, 24, 1);

// ---- Değirmenaltı: street furniture, the park, the quay ------------------------------------
[[54, 13], [61, 13], [70, 13], [79, 13]].forEach(([x, y], i) => prop("tree", x, y, i + 9));
[[62, 15], [66, 14], [69, 17], [61, 20], [65, 22], [69, 21], [64, 18]].forEach(([x, y], i) => prop("tree", x, y, i + 14));
bench("bp1", 63, 16, "y");
bench("bp2", 67, 19, "y");
bench("bp3", 62, 22, "x");
bench("bp4", 68, 15, "x");
bench("bk1", 55, 21, "y");
bench("bk2", 76, 24, "y");
bench("bk3", 52, 24, "y");
bench("bk4", 66, 24, "y");
prop("planter", 59, 13, 1);
prop("planter", 71, 13, 2);
prop("planter", 58, 20, 0);
prop("planter", 82, 13, 0);
prop("bikes", 59, 16);
prop("atm", 58, 24);
prop("pump", 67, 8); // the old kerb-side petrol pump at the mouth of Tulumba Sokak
prop("cathouse", 71, 22);
[[53, 26], [61, 26], [70, 26], [79, 26]].forEach(([x, y], i) => spot(`fish${i + 8}`, "fish", x + 0.5, y + 0.62, 0, 1));
spot("meet4", "meet", 56.5, 22.5, 1, -1);
spot("meet5", "meet", 72.5, 22.5, -1, -1);
spot("meet6", "meet", 60.5, 11.5, 1, 1);

// ---- Selvili --------------------------------------------------------------------------------
// Has Fırın: the oven at the back, the counter across the shop, bread racks on the wall
prop("oven", 85, 3, 0);
prop("oven", 86, 3, 1);
prop("shelf", 88, 3, 2);
prop("shelf", 88, 4, 3);
prop("counter", 86, 6, 2);
prop("counter", 87, 6, 2);
spot("w.firin", "work", 86.5, 5.5, 0, 1);
spot("c.firin", "cust", 86.5, 7.5, 0, -1);
// the Tuesday market: eight stalls under striped canvas, three of them let to regular traders
const STALLS: [number, number][] = [[88, 15], [92, 15], [96, 15], [100, 15], [88, 19], [92, 19], [96, 19], [100, 19]];
STALLS.forEach(([x, y], i) => prop("stall", x, y, i));
[1, 2, 3].forEach((k, i) => {
  const [x, y] = STALLS[i];
  spot(`w.pazar${k}`, "work", x + 0.5, y - 0.5, 0, 1);
  spot(`c.pazar${k}`, "cust", x + 0.5, y + 1.5, 0, -1);
});
// shoppers' places along the aisles
STALLS.slice(3).forEach(([x, y], i) => spot(`pazar${i}`, "pazar", x + 0.5, y + 1.5, 0, -1));
[[90.5, 17.5], [94.5, 17.5], [98.5, 17.5], [102.5, 17.5]].forEach(([x, y], i) => spot(`pazar${i + 5}`, "pazar", x, y, i % 2 ? 1 : -1, 0));
// the pitch: a goal at either end, netting along the long sides with a gap to walk on, places to play
prop("goal", 106, 17, 0);
prop("goal", 117, 17, 1);
for (let x = 107; x < 117; x++) if (x !== 111 && x !== 112) {
  prop("fence", x, 14, 0);
  prop("fence", x, 21, 0);
}
[[108.5, 16.5], [109.5, 19.5], [111.5, 17.5], [112.5, 15.5], [113.5, 18.5], [114.5, 16.5], [115.5, 19.5], [110.5, 18.5]].forEach(([x, y], i) =>
  spot(`pitch${i}`, "pitch", x, y, i < 4 ? 1 : -1, 0),
);
// street furniture
[[90, 13], [98, 13], [106, 13], [114, 13]].forEach(([x, y], i) => prop("tree", x, y, i + 21));
[[86, 22], [104, 22], [104, 14]].forEach(([x, y], i) => prop("tree", x, y, i + 25));
bench("bs3", 85, 16, "x");
bench("bs4", 85, 20, "x");
bench("bs5", 90, 24, "y");
bench("bs6", 100, 24, "y");
bench("bs7", 110, 24, "y");
prop("planter", 95, 13, 0);
prop("planter", 105, 22, 1);
prop("cathouse", 103, 23);
prop("hoop", 93, 13);
prop("bikes", 115, 13);
[[87, 26], [95, 26], [103, 26], [112, 26]].forEach(([x, y], i) => spot(`fish${i + 12}`, "fish", x + 0.5, y + 0.62, 0, 1));
spot("meet7", "meet", 104.5, 18.5, -1, 0);
spot("w.saha", "work", 105.5, 16.5, 1, 0);
spot("meet8", "meet", 86.5, 13.5, 1, 1);

// ---- places with a name of their own: a florist and a spring on the square, a pond, a tea garden under a plane tree with the sea before it, a kiosk
// at the foot of the slope. The lanes, the tower and the second pier are ground, or stand in the water.
for (const [k, x, y] of [["cicekci", 40, 14], ["cesme", 10, 23], ["havuz", 52, 21], ["bufe", 117, 22]] as [string, number, number][]) {
  prop(k, x, y, 0);
  prop(k, x + 1, y, 1);
}
prop("tree", 51, 23, 31);
bench("ba1", 53, 23, "y");
prop("tree", 110, 22, 33);
tableSet("ta1", "aga", "ttable", 108, 22, "x"); // a kind of their own: whoever says "at the tea house" means the other one
tableSet("ta2", "aga", "ttable", 113, 22, "x");
spot("fish16", "fish", 98.7, 32.5, 0, 1);
spot("fish17", "fish", 99.4, 32.5, 0, 1);

/** Where the tram stops along the street (sim/tram.ts names them). */
export const TRAM_XS = [10.5, 24.5, 39.5, 60.5, 72.5, 94.5, 110.5];
/** Counters the player deals with instead of a person: where to stand to use each. */
export const SERVICES: { id: string; label: string; x: number; y: number }[] = [
  { id: "atm", label: "ATM'yi kullan", x: 30.5, y: 25.35 },
  { id: "pasaj", label: "Sahaf Pasajı'na gir", x: 17.5, y: 9.5 },
  { id: "eczane", label: "Derman Eczanesi'ne gir", x: 8.5, y: 11.5 },
  { id: "saglik", label: "Köşe Han'a gir", x: 8.5, y: 9.4 },
  { id: "keten", label: "Arka kapıyı çal", x: 15.5, y: 6.5 },
  { id: "gece", label: "Yıldız Pavyon'a gir", x: 54.5, y: 9.5 },
  { id: "kahve", label: "Kıraathaneye gir", x: 59.5, y: 9.5 },
  { id: "karakol", label: "Polis Merkezi'ne gir", x: 55.5, y: 19.5 },
  { id: "ibadet", label: "Camiye gir", x: 77.5, y: 21.5 },
  { id: "atm", label: "ATM'yi kullan", x: 58.5, y: 25.35 },
  { id: "hamam", label: "Çifte Hamam'a gir", x: 90.5, y: 9.5 },
  { id: "muhtar", label: "Muhtarlığa gir", x: 98.5, y: 9.5 },
  { id: "halisaha", label: "Halı sahaya git", x: 111.5, y: 13.5 },
  { id: "kiralik", label: "Scooter kirala", x: 34.9, y: 25.45 },
  { id: "benzin", label: "Pompaya yanaş", x: 66.7, y: 9.6 },
  { id: "galeri", label: "Yokuş Oto Galeri'ye gir", x: 117.5, y: 9.6 },
  { id: "kaporta", label: "Kaportacıya gir", x: 67.5, y: 5.5 },
  { id: "garaj", label: "Garaj kapısını aç", x: 84.5, y: 5.5 },
  { id: "bulusma", label: "Buluşmaya karış", x: 111.5, y: 24.4 },
  { id: "gorus", label: "Görüş minibüsü", x: 27.9, y: 13.5 },
  { id: "deniz", label: "Merdivenden denize in", x: 75.5, y: 26.55 },
  { id: "sandik", label: "Yeşil kapıyı aç", x: 43.5, y: 24.6 },
  { id: "giyim", label: "Değirmen Giyim'e gir", x: 74.5, y: 9.6 },
  { id: "mobilya", label: "Tepe Mobilya'ya gir", x: 81.5, y: 9.6 },
  { id: "terzi", label: "Terzi Arif'in dükkânına gir", x: 38.6, y: 9.6 },
  { id: "berber", label: "Berber koltuğuna otur", x: 64.6, y: 9.6 },
  { id: "sokhane", label: "Sokhane'ye gir", x: 43.5, y: 3.5 },
  { id: "amhane", label: "Amhane'ye git", x: 49.5, y: 3.5 },
  // under the ironmonger's, on the glass of the pavilion, over the headman's office
  { id: "salon", label: "Spor salonuna in", x: 71.4, y: 9.6 },
  { id: "nalbur", label: "Nalbura gir", x: 69.5, y: 9.6 },
  { id: "program", label: "Köşk'ün afişine bak", x: 41, y: 24.7 },
  { id: "kutup", label: "Kütüphaneye çık", x: 99.5, y: 9.6 },
  // under the house with the draper's, at the edge of the market place, at the end of the second pier; and two that are there for a while only
  { id: "jeton", label: "Jeton'a in", x: 77.3, y: 9.6 },
  { id: "pota", label: "Potanın altına geç", x: 93.5, y: 15.3 },
  { id: "sandal", label: "Sandalcı Dursun", x: 98.7, y: 29.7 },
  { id: "luna", label: "Lunaparka gir", x: 94.5, y: 21.2 },
  { id: "kar", label: "Karda oyna", x: 27.6, y: 17.6 },
  // before it is light, in front of the bookseller's shutter; at the end of the lane with the workshop; under the block on the hill
  { id: "deste", label: "Gazete destesini al", x: 19.4, y: 10.2 },
  { id: "hurda", label: "Hurdacıya uğra", x: 66.5, y: 3.6 },
  { id: "acente", label: "Rüzgâr Turizm'e gir", x: 119.2, y: 9.6 },
  { id: "cicekci", label: "Amgülü'nden çiçek al", x: 41, y: 15.5 },
  { id: "cesme", label: "Ampınar'dan iç", x: 11, y: 24.4 },
  { id: "agac", label: "Amağacı'nda otur", x: 110.5, y: 23.5 },
  { id: "amivar", label: "Amıvar Tekel'e yanaş", x: 118, y: 23.5 },
  { id: "sikkale", label: "Sikkale'ye çık", x: 114.4, y: 32.3 },
  { id: "kangele", label: "Kangele'de soluklan", x: 99, y: 31.4 },
  { id: "motor", label: "Kangele Motoru'na bin", x: 22.4, y: 26.3 },
  // the tram stops, on the north pavement of the street (sim/tram.ts keeps the same list)
  ...TRAM_XS.map((x) => ({ id: "tramvay", label: "Tramvaya bin", x, y: 9.5 })),
];
spot("w.iskele", "work", 26.4, 28.45, -1, 0);
[[23, 29], [24, 29], [23, 30], [24, 30], [23, 31], [24, 31], [25, 30], [25, 32], [23, 32], [24, 32]].forEach(
  ([x, y], i) => spot(`wait${i}`, "wait", x + 0.5, y + 0.5, 1, 0),
);
// Street lamps (drawn and used by the lighting pass; they never block a cell)
[
  [10, 12.85], [18, 12.85], [26, 12.85], [34, 12.85], [41.4, 12.85],
  [8.6, 24.25], [15, 24.25], [21.6, 24.25], [28.6, 24.25], [33.4, 24.25], [39.4, 24.25],
  [42.25, 7], [42.25, 17.5], [42.25, 22.6], [23.25, 30.4], [23.25, 33.5], [20.5, 19.6], [29.6, 16.6],
  [52, 12.85], [58, 12.85], [66, 12.85], [74, 12.85], [82, 12.85], [50.6, 24.25], [57, 24.25], [64, 24.25], [72, 24.25], [80, 24.25],
  [50.25, 6], [50.25, 17], [59.6, 18.5], [71.4, 18.5], [65.5, 20.4], [44.6, 9.6], [48.4, 12.4],
  [88, 12.85], [96, 12.85], [102, 12.85], [110, 12.85], [118, 12.85], [88, 24.25], [96, 24.25], [104, 24.25], [114, 24.25], [105.6, 18], [118.6, 18],
].forEach(([x, y]) => PROPS.push({ k: "lamp", x, y }));

/** Ten bins: what the quarter throws away stands here until somebody comes by with a cart (sim/ufak.ts). */
export const BINS: [number, number][] = [[9.5, 12.8], [27.4, 24.4], [41.2, 13.4], [20.4, 24.4], [63.2, 12.8], [98.8, 24.4], [50.4, 13.4], [77.4, 24.4], [84.4, 13.4], [110.4, 12.8]];
export const GANGWAY: [number, number] = [26.55, 31.5];
export const STROLL: [number, number][] = [
  [10, 11], [20, 11], [30, 11], [40, 11], [43, 8], [43, 16], [43, 25], [35, 25], [25, 25], [15, 25],
  [5, 25], [16, 20], [27, 15], [34, 19], [20, 15], [38, 14], [24, 29], [15, 6],
  [53, 11], [64, 11], [76, 11], [49, 18], [55, 22], [63, 19], [67, 17], [72, 23], [78, 25], [60, 25], [82, 11],
  [90, 11], [101, 11], [112, 11], [86, 18], [94, 17], [103, 20], [95, 23], [108, 23], [117, 25], [84, 6],
];
export const ROUTES: Record<string, [number, number][]> = {
  sweep: [[9, 12], [17, 10], [26, 12], [35, 10], [41, 12], [36, 16], [27, 14], [20, 17], [22, 23], [31, 23], [40, 22], [15, 22]],
  patrol: [[9, 11], [25, 11], [41, 11], [43, 20], [40, 25], [25, 25], [24, 32], [10, 25], [9, 21], [20, 19], [30, 19]],
  // the police beat: both banks, over one bridge and back over the other
  devriye: [[56, 21], [54, 11], [46, 11], [30, 11], [12, 11], [20, 18], [33, 20], [40, 25], [46, 25], [56, 25], [70, 25], [80, 22], [96, 23], [113, 24], [114, 11], [96, 11], [78, 11], [64, 11], [65, 19]],
  // the courier's round: the length of both streets and back along the quay
  kurye: [[86, 11], [70, 11], [52, 11], [36, 11], [20, 11], [9, 11], [12, 25], [30, 25], [50, 25], [75, 25], [100, 25], [115, 11], [103, 11]],
};
export const CAT_NAPS: [number, number][] = [
  [16.6, 14.3], [27.4, 10.2], [30.6, 10.4], [9.4, 19.4], [26.4, 19.3], [34.5, 26.2], [12.5, 23.4], [19.4, 10.6], [41.2, 9.6],
];

// ---- queries --------------------------------------------------------------------------
export const inMap = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W && y < H;
export const tileAt = (x: number, y: number): number => (inMap(x, y) ? tiles[idx(x, y)] : T.SEA);
export const roomAt = (x: number, y: number): number => (inMap(x, y) ? rooms[idx(x, y)] : 0);
/** What the player has stood in their own flat (sim/house.ts) and in their shop (sim/shop.ts), on top of what the map
 * itself puts there. */
const placedAt: Record<string, number[]> = {};
let moves = 0;
/** Every cell that something stands on: the map's own things and the player's. */
export const solid = blocked.slice();
export function setFurniture(cells: number[], where = "ev"): void {
  for (const i of placedAt[where] ?? []) solid[i] = blocked[i];
  placedAt[where] = cells;
  for (const k in placedAt) for (const i of placedAt[k]) solid[i] ||= 1;
  moves++;
}
/** Places that come and go with what stands in the player's shop: at its counter and at its tables. */
let extra: string[] = [];
export function setSpots(list: Spot[]): void {
  for (const id of extra) delete SPOTS[id];
  for (const s of list) SPOTS[s.id] = s;
  extra = list.map((s) => s.id);
}
/** Goes up whenever furniture is moved: whoever remembers a way asks this first. */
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
  return doorPairs.has(pairKey(idx(ax, ay), idx(bx, by)));
}

/** The venue the point is inside, or null on the street. */
export function venueAt(x: number, y: number): Building | null {
  const r = roomAt(Math.floor(x), Math.floor(y));
  return r ? VENUES[r - 1] : null;
}

export function areaName(x: number, y: number): string {
  const v = venueAt(x, y);
  if (v) return v.name;
  const t = tileAt(Math.floor(x), Math.floor(y));
  if (t === T.PIER) return x > 48 ? "Kangele İskelesi" : "Daramcık İskelesi";
  if (t === T.ALLEY && x < 48) return "Keten Sokak";
  if (t === T.BRIDGE) return x > 48 ? "Sikkale" : y < 20 ? "Çarşı Köprüsü" : "Rıhtım Köprüsü";
  // the short lanes either side of the canal, north of the street
  if (t === T.QUAY && y < 9) return x < 48 ? "Sokkum Sokak" : "Amvere Çıkmazı";
  if (x >= 83) {
    if (x >= 118 && y >= 13 && y < 24) return "Amcıklı Yokuşu";
    if (x >= 106 && x < 116 && y >= 22 && y < 24) return "Amağacı Çay Bahçesi";
    if (t === T.ALLEY) return "Selvi Yokuşu";
    if (t === T.GRASS) return "Selvili Halı Saha";
    if (t === T.COBBLE) return "Pazar Caddesi";
    if (t === T.QUAY) return "Selvili Rıhtımı";
    return x >= 86 && x < 104 && y >= 13 && y < 22 ? "Selvili Pazaryeri" : "Selvili Meydanı";
  }
  if (x >= 48) {
    if (t === T.GRASS) return x < 60 ? "Amısulu Parkı" : "Değirmen Parkı";
    if (t === T.ALLEY) return "Tulumba Sokak";
    if (t === T.COBBLE) return "Değirmen Caddesi";
    if (t === T.QUAY) return y >= 24 ? "Değirmenaltı Rıhtımı" : "Kanal Boyu";
    return x >= 71 ? "Cami Avlusu" : "Karakol Meydanı";
  }
  if (t === T.QUAY) return "Rıhtım";
  if (t === T.COBBLE) return "Çarşı Sokağı";
  if (x >= 9 && x < 15.5 && y >= 13 && y < 22.5) return "Karabatak Çay Bahçesi";
  return "İskele Meydanı";
}

/** Covered ground: awnings, the fishmonger's porch and every interior. */
export function isSheltered(x: number, y: number): boolean {
  if (venueAt(x, y)) return true;
  return y >= 8 && y < 10.2 && x >= 16 && x < 42;
}

export const OPEN_HOURS: Record<string, [number, number]> = {
  cay: [7 * 60, 23 * 60 + 30],
  bakkal: [7 * 60 + 30, 23 * 60],
  lokanta: [10 * 60 + 30, 22 * 60 + 30],
};
export const isOpenAt = (id: string, tod: number): boolean => !!OPEN_HOURS[id] && tod >= OPEN_HOURS[id][0] && tod < OPEN_HOURS[id][1];
/** The small grey boxes over the doors: whose (nobody's: the city's), where they hang, which way they look (0 down the street, 1 to the right,
 *  2 all round) and how far. */
export type Goz = { id: string; ad: string; x: number; y: number; yon: 0 | 1 | 2; r: number; kimin: string };
export const GOZLER: Goz[] = [
  { id: "bakkal", ad: "Çarşı Bakkalı'nın", x: 26.5, y: 9, yon: 0, r: 5, kimin: "hatice" },
  { id: "lokanta", ad: "Rıhtım Lokantası'nın", x: 37.5, y: 9, yon: 0, r: 5, kimin: "zeki" },
  { id: "pasaj", ad: "Sahaf Pasajı'nın", x: 20.5, y: 9, yon: 0, r: 5, kimin: "nurettin" },
  { id: "eczane", ad: "Derman Eczanesi'nin", x: 8.1, y: 12.9, yon: 1, r: 5, kimin: "selin" },
  { id: "nalbur", ad: "Nalburun", x: 72.5, y: 9, yon: 0, r: 5, kimin: "hasan" },
  { id: "firin", ad: "Has Fırın'ın", x: 88.5, y: 9, yon: 0, r: 5, kimin: "kadir" },
  { id: "banka1", ad: "Meydandaki bankamatiğin", x: 31.2, y: 25, yon: 0, r: 3.4, kimin: "okan" },
  { id: "banka2", ad: "Değirmenaltı'ndaki bankamatiğin", x: 59.2, y: 25, yon: 0, r: 3.4, kimin: "okan" },
  { id: "meydan", ad: "Meydandaki", x: 21.4, y: 19.3, yon: 2, r: 6, kimin: "" },
  { id: "karakol", ad: "Karakolun", x: 57.4, y: 19, yon: 0, r: 7, kimin: "" },
];
