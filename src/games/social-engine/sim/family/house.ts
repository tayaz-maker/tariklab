// The flat as a place of one's own. Things are chosen in the shop or on the telephone, come up the stairs the next
// morning in boxes and are put where the player wants them: they take up the floor, so a flat can be made well or made
// badly. What stands there changes the nights (comfort), what a guest makes of the place (taste), what there is to do
// in the evening, and what somebody with a crowbar would like to carry down again.
import { remember } from "../people/memory.ts";
import { rumour } from "../people/gossip.ts";
import { turfAt } from "../../world/crime/turf.ts";
import type { ConvoOpt, House, Npc, Placed, Player, World } from "../../core/types.ts";
import { DAY, clockText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { pick2, rint2, rnd2 } from "../../core/rng.ts";
import { HERE, W, blockAt, buildingById, comfortOf, fixedAt, homeOfTier, homeSpots, evYeri, isGround, roomAt, setFurniture, SPOTS, venueAt } from "../../world/district.ts";
import { accusative } from "../../core/suffix.ts";
import { bump, unwind } from "../stats.ts";
import { hold } from "../body/vice.ts";
import { train } from "../rpg.ts";
import { say } from "../people/npc.ts";
import { startFight } from "../crime/fight.ts";
import { sender, text as sms } from "../phone.ts";
import { clean } from "../body/wear.ts";
import { madeOf } from "../money/estate.ts";
import { nextOrder, sitDown } from "../work/orders.ts";
import { CRAFTS, craftOf } from "../../world/work/orders.ts";
import type { View } from "../money/finance.ts";
import { spend } from "../money/purse.ts";
import { powerOn, waterOn } from "../money/bills.ts";
import { allHere } from "../../core/late.ts";
import { bekci, kovdu } from "../people/kopek.ts";
import { kaleBekler, kaleSoz, soyuldu } from "../people/edebiyat.ts";
import { kapiTehlike } from "../street/meclis.ts";
import { evdenGider } from "../body/saat.ts";

export type Furn = {
  name: string;
  price: number;
  /** Cells across and down; `flat` things are walked over. */
  w: number;
  h: number;
  flat?: boolean;
  /** Comfort, taste, and how much a burglar likes it. */
  rahat: number;
  zevk: number;
  goz: number;
  /** One line on what it is good for. */
  not: string;
  /** What the key does beside it, and the minutes that takes. */
  use?: [string, number];
};
export const FURN: Record<string, Furn> = {
  tv: { name: "Televizyon", price: 950, w: 1, h: 1, rahat: 2, zevk: 1, goz: 4, not: "Akşamları dizi, misafire film.", use: ["Televizyon izle", 45] },
  berjer: { name: "Berjer koltuk", price: 480, w: 1, h: 1, rahat: 3, zevk: 2, goz: 0, not: "Otur, ayağını uzat, dünya beklesin.", use: ["Otur, soluklan", 20] },
  hali: { name: "Kök boya halı", price: 350, w: 2, h: 2, flat: true, rahat: 1, zevk: 3, goz: 1, not: "Odanın ortasına; üstünde yürünür." },
  lamba: { name: "Ayaklı lamba", price: 140, w: 1, h: 1, rahat: 1, zevk: 2, goz: 0, not: "Akşamı sıcak ışığa boyar." },
  bitki: { name: "Deve tabanı", price: 60, w: 1, h: 1, rahat: 1, zevk: 2, goz: 0, not: "Susuz da yaşar, sevgisiz de. Ama az." },
  kitaplik: { name: "Kitaplık", price: 280, w: 1, h: 1, rahat: 1, zevk: 2, goz: 0, not: "Okudukça Zihin açılır.", use: ["Kitap oku", 45] },
  masa: { name: "Çalışma masası", price: 420, w: 2, h: 1, rahat: 1, zevk: 1, goz: 1, not: "Günde bir yazı işi yetişir; kalem para getirir.", use: ["Yazı işi al", 60] },
  radyo: { name: "Lambalı radyo", price: 120, w: 1, h: 1, rahat: 1, zevk: 2, goz: 1, not: "Türkü çalar, havayı söyler.", use: ["Radyoyu aç", 15] },
  pikap: { name: "Pikap ve plaklar", price: 540, w: 1, h: 1, rahat: 1, zevk: 4, goz: 3, not: "Misafir plaklara bakar, sana başka bakar.", use: ["Plak koy", 20] },
  akvaryum: { name: "Akvaryum", price: 380, w: 1, h: 1, rahat: 2, zevk: 3, goz: 1, not: "Üç balık, sıfır dert.", use: ["Balıkları seyret", 15] },
  sovale: { name: "Şövalede tablo", price: 220, w: 1, h: 1, rahat: 0, zevk: 4, goz: 2, not: "Cansu'nun iskeledeki vapuru. İmzası ters." },
  halter: { name: "Ağırlık sehpası", price: 650, w: 2, h: 1, rahat: 0, zevk: 0, goz: 2, not: "Kaldırdıkça Beden büyür.", use: ["Ağırlık çalış", 40] },
  camasir: { name: "Çamaşır makinesi", price: 1100, w: 1, h: 1, rahat: 1, zevk: 0, goz: 2, not: "Bütün dolabı yıkar. Sıkarken yürür.", use: ["Çamaşır yıka", 60] },
  bilgisayar: { name: "Masaüstü bilgisayar", price: 1450, w: 1, h: 1, rahat: 0, zevk: 1, goz: 4, not: "Tasarım ve yazılım siparişi bunda yapılır.", use: ["Bilgisayarı aç", 60] },
  konsol: { name: "Oyun konsolu", price: 1180, w: 1, h: 1, rahat: 1, zevk: 1, goz: 4, not: "Televizyonun altına. İki kol, bir kavga sebebi.", use: ["Oyun oyna", 0] },
  dikis: { name: "Dikiş makinesi", price: 620, w: 1, h: 1, rahat: 0, zevk: 1, goz: 2, not: "Dikiş siparişi bunda yapılır. Gece çalışmaz; komşu var.", use: ["Makinenin başına geç", 60] },
  tezgahcik: { name: "Tamir tezgâhı", price: 380, w: 2, h: 1, rahat: 0, zevk: 0, goz: 1, not: "Tamir siparişi bunda yapılır. Vidalar kavanozda, kavanoz kapaksız.", use: ["Tezgâhın başına geç", 60] },
  bolme: { name: "Ara duvar", price: 90, w: 1, h: 1, rahat: 0, zevk: 0, goz: 0, not: "Üçü yan yana bir oda eder. Kapı senin hayal gücün." },
  saz: { name: "Bağlama ve taburesi", price: 190, w: 1, h: 1, rahat: 0, zevk: 2, goz: 2, not: "Çalarsan müzik, çalmazsan süs. İkisi de olur.", use: ["Saza uzan", 0] },
  boya: { name: "Şövale ve boya takımı", price: 165, w: 1, h: 1, rahat: 0, zevk: 2, goz: 0, not: "Üstünde ne varsa son yaptığındır.", use: ["Boyaların başına geç", 0] },
  saksi: { name: "Balkon saksıları", price: 70, w: 2, h: 1, rahat: 1, zevk: 2, goz: 0, not: "Dört saksı, bir güğüm. Toprağı içinde.", use: ["Saksılara bak", 0] },
  daktilo: { name: "Eski daktilo", price: 140, w: 1, h: 1, rahat: 0, zevk: 2, goz: 1, not: "Şeridi yeni, “ğ”si takılıyor. Her cümlede bir kere düşünmene yarar.", use: ["Daktilonun başına geç", 0] },
  orgu: { name: "Örgü sepeti", price: 35, w: 1, h: 1, rahat: 1, zevk: 1, goz: 0, not: "İki şiş, bir sepet. Yünü pazardan; sabrı evden.", use: ["Şişleri eline al", 0] },
  foto: { name: "Makine ve karanlık köşe", price: 230, w: 1, h: 1, rahat: 0, zevk: 2, goz: 3, not: "Boynuna asılan bir makine, evde bir kırmızı ışık. Perdeyi iyi kapat.", use: ["Kırmızı ışığı yak", 0] },
  durbun: { name: "Dürbün, sehpasıyla", price: 95, w: 1, h: 1, rahat: 0, zevk: 1, goz: 2, not: "Kuşlar için. Komşu sorarsa: kuşlar için.", use: ["Defteri aç", 0] },
  kedi: { name: "Kedi minderi", price: 45, w: 1, h: 1, flat: true, rahat: 1, zevk: 1, goz: 0, not: "Serersen gelen olur." },
};
/** What work comes to which of these: a desk, a computer, a sewing machine, a bench. */
export const CRAFT_TOOLS: Record<string, string[]> = CRAFTS.reduce<Record<string, string[]>>((v, c) => ({ ...v, [c.tool]: [...(v[c.tool] ?? []), c.id] }), {});
/** What takes the place of something already in the flat, or goes on the door. */
export const BETTER: Record<string, { name: string; price: number; rahat: number; zevk: number; not: string }> = {
  yatak: { name: "Ortopedik yatak", price: 1400, rahat: 5, zevk: 1, not: "Eskisinin yerine; uyku uykuya benzer." },
  kanepe: { name: "Köşeli kanepe", price: 900, rahat: 3, zevk: 3, not: "Eskisinin yerine; misafir kalkmak istemez." },
  kilit: { name: "Çelik kapı ve kilit", price: 240, rahat: 0, zevk: 0, not: "Hırsız kolay kapıyı sever." },
  alarm: { name: "Hırsız alarmı", price: 520, rahat: 0, zevk: 0, not: "Bütün apartman uyanır; hırsız da." },
};
/** What the shop gives back for something used. */
export const SECOND_HAND = 0.45;
export const emptyHouse = (): House => ({ items: [], box: [], up: {}, next: 1, rev: 1, orders: [], used: {}, doing: null, guest: null });

const homeOf = (p: Player): string => homeOfTier(p.home.tier);
export const atHome = (w: World): boolean => venueAt(w.player.x, w.player.y)?.id === homeOf(w.player);
export const cellsOf = (k: string, x: number, y: number): [number, number][] => {
  const f = FURN[k],
    out: [number, number][] = [];
  for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) out.push([x + i, y + j]);
  return out;
};
export const sumOf = (p: Player, what: "rahat" | "zevk" | "goz"): number =>
  // what has given up neither pleases nor eases; what one has painted oneself hangs beside what was bought, and up to three tin cups stand on a shelf
  p.house.items.reduce((s, i) => s + (what !== "goz" && p.ev?.boz.some((q) => q.id === i.id) ? 0 : FURN[i.k][what]), what === "zevk" ? (p.hobi?.resim ?? []).reduce((s, r) => s + (r.as ? 1 + Math.round(r.q * 3) : 0), 0) + Math.min(3, (p.dis?.kupa ?? []).filter((q) => q.yer === 1).length) : 0) + (what === "goz" ? 0 : Object.keys(p.house.up).reduce((s, k) => s + (BETTER[k]?.[what] ?? 0), 0) + madeOf(p, what));
/** Whether a corner of the flat has been walled off: three pieces side by side make a room. */
export const divided = (p: Player): boolean => {
  const at = new Set(p.house.items.filter((i) => i.k === "bolme").map((i) => i.y * W + i.x));
  return [...at].some((q) => (at.has(q + 1) && at.has(q + 2)) || (at.has(q + W) && at.has(q + 2 * W)) || (at.has(q + 1) && at.has(q + 1 + W)) || (at.has(q + W) && at.has(q + W + 1)));
};
/** What spoils a night at home: whatever drips and rattles, dust sheets, and the floor nobody has seen for weeks. */
export const homeTrouble = (p: Player): number => {
  const own = p.props.find((q) => q.id === p.home.prop),
    bad = (own ? own.faults : p.house.faults) ?? [];
  return bad.length * 0.5 + ((own ? own.work : p.house.work) ? 1.5 : 0) + Math.max(0, ((p.house.dirt ?? 0) - 45) / 40);
};
/** How good a night the flat gives: the flat itself, what has been made of it, and what is wrong with it. */
export const homeComfort = (p: Player): number => Math.max(0, comfortOf(p.home.tier) + Math.min(3, sumOf(p, "rahat") / 5) + (divided(p) ? 0.5 : 0) - homeTrouble(p));
/** Bare, homely, a pleasure, a talking point. */
export const tasteWord = (v: number): string => (v >= 20 ? "dergilik" : v >= 12 ? "zevkli" : v >= 5 ? "derli toplu" : "çıplak");

let last: World | null = null,
  lastRev = -1,
  lastHome = "",
  lastHere = -1;
/** Tell the map what stands in the player's flat. Called before every step: two lives in one page do not share a sofa. */
export function furnish(w: World): void {
  const h = w.player.house,
    home = homeOf(w.player);
  if (last === w && lastRev === h.rev && lastHome === home && lastHere === HERE.n) return;
  last = w;
  lastRev = h.rev;
  lastHome = home;
  lastHere = HERE.n;
  if (HERE.id !== evYeri()) return; // it stands where one lives, and that is somewhere else
  setFurniture(h.items.flatMap((i) => (FURN[i.k].flat ? [] : cellsOf(i.k, i.x, i.y).map(([x, y]) => y * W + x))));
}

/** The cells that must stay free, whatever is put where: the way in and the places from which things are used. */
function kept(home: string): [number, number][] {
  const s = homeSpots(home),
    d = buildingById(home).door!;
  return [d.in, ...[s.cook, `${home}.dolap`, `${home}.misafir`].flatMap((id): [number, number][] => (SPOTS[id] ? [[SPOTS[id].cx, SPOTS[id].cy]] : []))];
}
/** Whether a thing can stand there: on free floor, clear of the doorway, and leaving a way to everything else. */
export function canPut(w: World, k: string, x: number, y: number, skip = -1): boolean {
  const p = w.player,
    home = homeOf(p),
    f = FURN[k];
  if (!f) return false;
  const cells = cellsOf(k, x, y),
    must = kept(home),
    others = p.house.items.filter((i) => i.id !== skip),
    taken = new Set(others.filter((i) => !FURN[i.k].flat).flatMap((i) => cellsOf(i.k, i.x, i.y).map(([a, b]) => b * W + a))),
    rugs = new Set(others.filter((i) => FURN[i.k].flat).flatMap((i) => cellsOf(i.k, i.x, i.y).map(([a, b]) => b * W + a)));
  for (const [a, b] of cells) {
    if (venueAt(a + 0.5, b + 0.5)?.id !== home || !isGround(a, b)) return false;
    if (fixedAt(a, b)) return false;
    if (f.flat ? rugs.has(b * W + a) : taken.has(b * W + a) || must.some(([i, j]) => i === a && j === b)) return false;
  }
  if (f.flat) return true;
  // walk the room as it would be, from the door
  for (const [a, b] of cells) taken.add(b * W + a);
  const room = roomAt(must[0][0], must[0][1]),
    free = (a: number, b: number): boolean => roomAt(a, b) === room && isGround(a, b) && !fixedAt(a, b) && !taken.has(b * W + a),
    seen = new Set<number>([must[0][1] * W + must[0][0]]),
    todo: [number, number][] = [must[0]];
  while (todo.length) {
    const [a, b] = todo.pop()!;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = (b + j) * W + a + i;
      if (seen.has(n) || !free(a + i, b + j)) continue;
      seen.add(n);
      todo.push([a + i, b + j]);
    }
  }
  const near = (a: number, b: number): boolean => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => seen.has((b + j) * W + a + i)),
    s = homeSpots(home),
    bed = SPOTS[s.bed],
    seat = SPOTS[s.seat];
  if (must.some(([a, b]) => !seen.has(b * W + a))) return false;
  if (!near(bed.cx, bed.cy) && !near(bed.cx + 1, bed.cy)) return false;
  if (!near(seat.cx, seat.cy)) return false;
  return [...others, { id: skip, k, x, y }].every((i) => FURN[i.k].flat || cellsOf(i.k, i.x, i.y).some(([a, b]) => near(a, b)));
}
/** Put something down: out of a box, or from where it stands to somewhere else. */
export function put(w: World, from: string | number, x: number, y: number): boolean {
  const h = w.player.house;
  if (typeof from === "number") {
    const i = h.items.find((q) => q.id === from);
    if (!i || !canPut(w, i.k, x, y, i.id)) return false;
    i.x = x;
    i.y = y;
  } else {
    const n = h.box.indexOf(from);
    if (n < 0 || !canPut(w, from, x, y)) return false;
    h.box.splice(n, 1);
    h.items.push({ id: h.next++, k: from, x, y });
    w.player.done.furnished = (w.player.done.furnished ?? 0) + 1;
  }
  h.rev++;
  furnish(w);
  return true;
}
/** Anything carried out of the flat must leave the same space as packing it up. */
export function takeOut(w: World, id: number): Placed | null {
  const h = w.player.house,
    i = h.items.find((q) => q.id === id);
  if (!i) return null;
  h.items = h.items.filter((q) => q !== i);
  h.rev++;
  furnish(w);
  return i;
}
/** Back into its box. */
export function takeUp(w: World, id: number): string | null {
  const i = takeOut(w, id);
  if (!i) return null;
  w.player.house.box.push(i.k);
  return i.k;
}
/** The whole flat into boxes: on the day of a move. */
export function packUp(w: World): void {
  const h = w.player.house;
  h.box.push(...h.items.map((i) => i.k));
  h.items = [];
  h.guest = null;
  // the rented flat's own troubles, and the colour of its walls, stay with it
  Object.assign(h, { faults: [], work: null, look: {}, dirt: 0, bag: null });
  h.rev++;
  furnish(w);
}
/** A good place for each box, for whoever does not care where: tall things to the back and the corners, everything
 * else along the walls, rugs in the middle, and room left to walk. */
export function unpackAll(w: World): number {
  const h = w.player.house,
    b = buildingById(homeOf(w.player)),
    tall = new Set(["kitaplik", "lamba", "sovale", "bitki"]);
  let n = 0;
  for (const k of [...h.box].sort((a, c) => Number(!!FURN[a].flat) - Number(!!FURN[c].flat) || Number(tall.has(c)) - Number(tall.has(a)))) {
    const f = FURN[k];
    let best: [number, number] | null = null,
      cost = 1e9;
    for (let y = b.y0; y < b.y1; y++)
      for (let x = b.x0; x < b.x1; x++) {
        if (!canPut(w, k, x, y)) continue;
        const side = Math.min(x - b.x0, b.x1 - (x + f.w)),
          back = y - b.y0,
          front = b.y1 - (y + f.h),
          crowd = h.items.filter((i) => !FURN[i.k].flat && Math.abs(i.x - x) <= 1 && Math.abs(i.y - y) <= 1).length,
          // nothing tall in front of the bed, the stove or another piece: it would only be hidden behind it
          hides = tall.has(k) && y > b.y0 && blockAt(x, y - 1) ? 8 : 0,
          v = f.flat
            ? Math.hypot(x + f.w / 2 - (b.x0 + b.x1) / 2, y + f.h / 2 - (b.y0 + b.y1) / 2)
            : Math.min(side, back, front) * 5 + crowd * 1.4 + hides + (tall.has(k) ? back * 1.3 : 0) + (front === 0 ? 1.5 : 0);
        if (v < cost - 1e-9) {
          cost = v;
          best = [x, y];
        }
      }
    if (best && put(w, k, best[0], best[1])) n++;
  }
  return n;
}
/** If the player is left standing inside something, they step to the nearest free cell of the room. */
export function stepClear(w: World): void {
  const p = w.player,
    cx = Math.floor(p.x),
    cy = Math.floor(p.y),
    room = roomAt(cx, cy);
  if (!blockAt(cx, cy) && fitsHere(p.x, p.y, room)) return;
  let bd = 99,
    to: [number, number] | null = null;
  for (let y = cy - 5; y <= cy + 5; y++)
    for (let x = cx - 5; x <= cx + 5; x++) {
      if (roomAt(x, y) !== room || blockAt(x, y) || !isGround(x, y)) continue;
      const d = Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y);
      if (d < bd) {
        bd = d;
        to = [x + 0.5, y + 0.5];
      }
    }
  if (to) [p.x, p.y] = to;
}
const fitsHere = (x: number, y: number, room: number): boolean => [-0.2, 0.2].every((a) => [-0.2, 0.2].every((b) => roomAt(Math.floor(x + a), Math.floor(y + b)) === room && !blockAt(Math.floor(x + a), Math.floor(y + b))));

// ---- buying and selling -----------------------------------------------------------------------------------
const payAny = (p: Player, v: number): boolean => spend(p, v, "eşya") !== null;
export const nameOfThing = (k: string): string => FURN[k]?.name ?? BETTER[k]?.name ?? k;
/** Order something: paid now, carried up tomorrow morning. */
/** `senet`: against six notes (sim/family/vefa.ts), nothing is paid today. */
export function order(w: World, k: string, senet = false): string {
  const p = w.player,
    h = p.house,
    f = FURN[k] ?? BETTER[k];
  if (!f) return "Öyle bir şey satmıyoruz.";
  if (BETTER[k] && (h.up[k] || h.orders.some((o) => o.k === k))) return "Ondan zaten var.";
  if (h.items.length + h.box.length + h.orders.length >= 24) return "Eve sığmaz; önce bir şeyleri elden çıkar.";
  if (!senet && !payAny(p, f.price)) return `${f.name} ${tl(f.price)}; hesabında ve cebinde o kadar yok.`;
  h.orders.push({ k, m: (dayOf(minuteOf(w)) + 1) * DAY + hm(10, 30) });
  p.done.ordered = (p.done.ordered ?? 0) + 1;
  return `Sipariş alındı: ${f.name}, ${tl(f.price)}. Yarın 10:30'da kapında.`;
}
/** Sell one out of its box, or off the floor. */
export function sellThing(w: World, k: string, id = -1): string {
  const h = w.player.house;
  if (id >= 0) takeUp(w, id);
  const n = h.box.lastIndexOf(k);
  if (n < 0) return "";
  h.box.splice(n, 1);
  const v = Math.round(FURN[k].price * SECOND_HAND);
  w.player.money = r2(w.player.money + v);
  return `Eskici ${FURN[k].name.toLocaleLowerCase("tr")} için ${tl(v)} saydı. "Merdivenden ben indiririm, sen üzülme."`;
}
export const shopOpen = (m: number): boolean => todOf(m) >= hm(10) && todOf(m) < hm(20);
/** The shop's window: also what the telephone shows. */
export function houseView(w: World): View {
  const p = w.player,
    h = p.house,
    m = minuteOf(w);
  return {
    title: "Tepe Mobilya", sub: "Tepe Apartmanı'nın altı. Sahibi Hicran Hanım: \"Taksit yok, tatlı söz var. Tanıdığa senet.\" 10:00–20:00.",
    lines: [["Cebindeki", tl(p.money)], ["Bankada", tl(p.fin.bank)], ["Evin", `${tasteWord(sumOf(p, "zevk"))} · rahatlık ${sumOf(p, "rahat")}`]],
    closed: shopOpen(m) ? undefined : "Kapalı",
    groups: shopOpen(m)
      ? [
        { title: "Eşya", note: "Ertesi sabah kapına gelir; nereye koyacağına sen karar verirsin.", actions: Object.entries(FURN).map(([k, f]) => ({ id: `esya:${k}`, label: `${f.name} · ${tl(f.price)}` })) },
        { title: "Yenisiyle değiştir", actions: Object.entries(BETTER).map(([k, f]) => ({ id: `esya:${k}`, label: `${f.name} · ${tl(f.price)}`, off: h.up[k] ? "var" : h.orders.some((o) => o.k === k) ? "yolda" : undefined })) },
      ]
      : [],
  };
}

// ---- an evening in ----------------------------------------------------------------------------------------------
/** What the key does beside something: the thing, if it is good for anything and within reach. */
export function thingNear(w: World): { i: Placed; label: string; d: number } | null {
  const p = w.player;
  if (!p.house.items.length || !atHome(w)) return null;
  let best: { i: Placed; label: string; d: number } | null = null;
  for (const i of p.house.items) {
    const f = FURN[i.k];
    if (!f.use) continue;
    const d = Math.hypot(Math.max(i.x - p.x, 0, p.x - (i.x + f.w)), Math.max(i.y - p.y, 0, p.y - (i.y + f.h)));
    const o = i.k in CRAFT_TOOLS ? nextOrder(w, i.k) : undefined;
    if (d < 0.75 && (!best || d < best.d)) best = { i, label: p.ev?.boz.some((q) => q.id === i.id) ? `${f.name} bozuk · bak` : o ? `Siparişe otur · ${craftOf(o.craft).name}` : f.use[0], d };
  }
  return best;
}
/** What does nothing without a socket that is alive. */
const PLUGGED = new Set(["tv", "bilgisayar", "camasir", "pikap", "radyo", "dikis"]);
export function doThing(w: World, id: number): string {
  const p = w.player,
    h = p.house,
    i = h.items.find((q) => q.id === id),
    f = i && FURN[i.k];
  if (!i || !f?.use) return "";
  if (p.ev?.boz.some((q) => q.id === i.id)) return `${f.name} bozuk. Defter › Hayat › Evdeki bozuklar; önce fiş.`;
  if (!f.use[1]) return "";
  if (PLUGGED.has(i.k) && !powerOn(p)) return "Düğmeye bastın. Elektrik yok; düğme de bunu biliyordu.";
  if (i.k === "camasir" && !waterOn(p)) return "Makine döner de suyu nereden bulsun.";
  if (i.k in CRAFT_TOOLS) {
    const o = nextOrder(w, i.k);
    if (o) return sitDown(w, o.id);
    if (i.k !== "masa") return CRAFT_TOOLS[i.k].some((k) => p.free.on.includes(k)) ? "Bekleyen sipariş yok. Telefon çalar; hep makarna suyu kaynarken çalar." : "Bununla para kazanılır: telefonunda İş Kapısı, Evden.";
  }
  if (i.k === "masa" && h.used.masa === dayOf(minuteOf(w))) return "Bugünkü yazı gitti; gerisi yarın. Boş sayfa bekler.";
  if (i.k === "halter" && p.energy < 20) return "Demir seni kaldırır bu hâlde. Biraz dinlen.";
  h.doing = i.k;
  hold(w, "ev", f.use[1]);
  return "";
}
/** Whatever was being done at home has run its time. */
export function houseDone(w: World): string {
  const p = w.player,
    h = p.house,
    k = h.doing ?? "",
    day = dayOf(minuteOf(w)),
    first = h.used[k] !== day;
  h.doing = null;
  h.used[k] = day;
  unwind(p, day);
  if (k === "film") return guestFilm(w);
  if (k === "tv") {
    bump(p, "moral", first ? 3 : 0.8);
    return pick2(w, ["Dizide herkes herkese baktı. İki saatlik bakışın kırk beş dakikasını gördün.", "Haberleri izledin; sonra belgesele kaçtın. Penguenler iyi.", "Yarışmada adam başkenti bilemedi, sen bildin. Kimse duymadı."]);
  }
  if (k === "berjer") {
    p.energy = Math.min(100, p.energy + 4);
    bump(p, "moral", first ? 1.5 : 0.3);
    return "Ayaklarını uzattın. Yirmi dakika kimse senden bir şey istemedi.";
  }
  if (k === "kitaplik") {
    train(w, "zihin", first ? 7 : 2);
    bump(p, "moral", first ? 1.2 : 0.3);
    return pick2(w, ["Kırk sayfa. Kahraman hâlâ trende.", "Kenarına biri kurşunkalemle \"evet!\" yazmış. Sen de katıldın.", "Bölüm bitti; bir bölüm daha, dedin, uykun geldi."]);
  }
  if (k === "masa") {
    const pay = 6 + Math.round(p.rpg.attr.zihin * 1.4) + rint2(w, 0, 3); // an hour of it is an hour of any other work at home
    p.fin.bank = r2(p.fin.bank + pay);
    p.energy = Math.max(0, p.energy - 7);
    train(w, "zihin", 6);
    p.done.wrote = (p.done.wrote ?? 0) + 1;
    return `Yazıyı yolladın: hesabına ${tl(pay)} yattı. Editör bir virgülü değiştirip altına kendi adını yazacak.`;
  }
  if (k === "radyo") {
    bump(p, "moral", first ? 2 : 0.5);
    const t = w.weather,
      m = minuteOf(w);
    return t.kind === "rain" && t.to > m ? `Türküden sonra hava durumu: ${t.from > m ? `${clockText(t.from)} gibi yağış başlıyor` : `yağış ${clockText(t.to)} gibi kesilecek`}.` : "Türküden sonra hava durumu: bugün yağış yok. Sonra yine türkü.";
  }
  if (k === "pikap") {
    bump(p, "moral", first ? 3.5 : 0.8);
    return pick2(w, ["İğne cızırdadı, sonra oda genişledi.", "A yüzü bitti. Kalkıp çevirmek de bir çeşit ibadet.", "Alt kattan tavana vurdular: ses için değil, tempo için."]);
  }
  if (k === "akvaryum") {
    bump(p, "moral", first ? 1.8 : 0.4);
    return "Üç balık on beş dakikada aynı yolu kırk kere gitti. Hiçbiri şikâyetçi değil.";
  }
  if (k === "halter") {
    p.energy = Math.max(2, p.energy - 15);
    p.hunger = Math.min(100, p.hunger + 7);
    train(w, "beden", first ? 9 : 3);
    bump(p, "guc", first ? 0.7 : 0.2);
    p.closet.kir = Math.min(100, p.closet.kir + 8);
    return "Son tekrar titreyerek geldi ama geldi. Aşağı kat ışığı yaktı.";
  }
  if (k === "camasir") {
    clean(p);
    return "Makine sıkarken mutfağa kadar yürüdü, geri ittin. Dolaptaki her şey tertemiz; bir çorap kayıp.";
  }
  return "";
}

// ---- guests ---------------------------------------------------------------------------------------------------------
export const VISIT_AT = 25;
/** They have come and found the player at home. */
export function welcome(w: World, n: Npc): string {
  const p = w.player,
    h = p.house,
    z = sumOf(p, "zevk"),
    best = [...h.items].sort((a, b) => FURN[b.k].zevk - FURN[a.k].zevk)[0];
  h.guest = { who: n.id, until: minuteOf(w) + 80, did: [] };
  n.act.until = Math.max(n.act.until, minuteOf(w) + 80);
  p.done.guest = (p.done.guest ?? 0) + 1;
  like(n, 5 + Math.min(6, z / 3));
  bump(p, "sosyallik", 1);
  if (z >= 12) bump(p, "itibar", 0.8);
  remember(w, n, "misafir", z >= 12 ? 5 : 3);
  rumour(w, "ev", "sen", z >= 12 ? `${p.name} evini öyle bir döşemiş ki, ${n.title} anlata anlata bitiremiyor.` : `${p.name}, ${accusative(n.title)} evinde ağırlamış.`, z >= 12 ? 3 : 2, [n.id]);
  const line = z >= 20 ? "Burada fotoğraf çekerler." : z >= 12 ? "Ne güzel yapmışsın evi." : z >= 5 ? "Derli toplu, sıcacık." : "Yeni mi taşındın? Yankı var da.";
  return `"${line}${best && z >= 5 ? ` Bu ${FURN[best.k].name.toLocaleLowerCase("tr")} yeni mi?` : ""}" ${n.title} ayakkabılarını kapının yanına dizdi.`;
}
function like(n: Npc, v: number): void {
  n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v));
}
/** What can be offered to whoever is sitting there. */
export function guestOptions(w: World, n: Npc): ConvoOpt[] {
  const p = w.player,
    g = p.house.guest;
  if (!g || g.who !== n.id || !atHome(w)) return [];
  const has = (k: string): boolean => p.house.items.some((i) => i.k === k),
    o: ConvoOpt[] = [];
  if (!g.did.includes("cay")) o.push({ id: "misafir:cay", label: "Çay koy" });
  if (!g.did.includes("yemek") && (p.inv.erzak ?? 0) >= 2) o.push({ id: "misafir:yemek", label: "Sofrayı kur" });
  if (!g.did.includes("film") && has("tv")) o.push({ id: "misafir:film", label: "Bir film açalım mı?" });
  if (!g.did.includes("plak") && has("pikap")) o.push({ id: "misafir:plak", label: "Bir plak seç" });
  return o;
}
export function guestChoose(w: World, what: string): boolean {
  const p = w.player,
    g = p.house.guest,
    c = w.convo,
    n = g && w.npcs.find((q) => q.id === g.who);
  if (!g || !c || !n || g.did.includes(what)) return false;
  g.did.push(what);
  if (what === "cay") {
    like(n, 2);
    bump(p, "moral", 1);
    c.text = pick2(w, ["Çay demini aldı. \"Şekersiz… Yok yok, bir tane koy.\"", "İnce belli iki bardak, bir tabak bisküvi. Gerisi laf.", "\"Çayın Rıza Usta'nınkine benziyor.\" Bu büyük laf."]);
  } else if (what === "yemek") {
    p.inv.erzak -= 2;
    if (p.inv.erzak <= 0) delete p.inv.erzak;
    p.hunger = Math.max(0, p.hunger - 45);
    n.hunger = Math.max(0, n.hunger - 50);
    like(n, 6);
    bump(p, "itibar", 0.6);
    p.done.cooked = (p.done.cooked ?? 0) + 1;
    c.text = `Tabaklar iki kere doldu. ${n.title} ekmeği sosa bandı, konuşmayı kesti. Bundan iyi övgü olmaz.`;
  } else if (what === "plak") {
    like(n, 4);
    bump(p, "moral", 3);
    c.text = `${n.title} plakları parmak ucuyla karıştırdı, birini çekti. "Bunu en son on yedi yaşında dinlemiştim."`;
  } else if (what === "film") {
    p.house.doing = "film";
    hold(w, "ev", 70);
    return true;
  }
  return true;
}
function guestFilm(w: World): string {
  const p = w.player,
    g = p.house.guest,
    n = g && w.npcs.find((q) => q.id === g.who);
  bump(p, "moral", 4);
  if (!n) return "Film bitti.";
  like(n, 5);
  return `Film bitti. ${n.title} sonunu baştan söylemişti; yine de ikiniz de şaşırdınız.`;
}

// ---- once a minute -----------------------------------------------------------------------------------------------------
export function houseMinute(w: World, m: number): void {
  const p = w.player,
    h = p.house,
    tod = todOf(m);
  const come = h.orders.filter((o) => m >= o.m);
  if (come.length && p.held !== "cezaevi" && p.held !== "tutuklu" && p.held !== "asker") {
    h.orders = h.orders.filter((o) => m < o.m);
    for (const o of come) {
      if (BETTER[o.k]) h.up[o.k] = 1;
      else h.box.push(o.k);
    }
    h.rev++;
    const names = come.map((o) => nameOfThing(o.k)),
      boxes = come.some((o) => FURN[o.k]);
    sms(w, "mobilya", `Teslim edildi: ${names.join(", ")}.${boxes ? " Kutular kapının yanında; evdeyken “Evi düzenle” ile yerleştir." : " Usta takıp gitti."}`, { kind: "hos" });
  }
  if (h.guest) {
    const n = w.npcs.find((q) => q.id === h.guest!.who);
    if (!n || m > h.guest.until || (m > h.guest.until - 60 && !atHome(w))) h.guest = null;
  }
  // the hours when somebody might try the door: the dead of night, and an afternoon when nobody is in
  if (tod === hm(3, 40) || tod === hm(15, 20)) burglar(w, m);
}
const homeDoor = (p: Player): [number, number] => {
  const b = buildingById(homeOf(p));
  return b.door ? b.door.out : [b.x0, b.y1];
};
/** The odds that somebody tries the door at one of the two hours. */
export function burglarOdds(w: World): number {
  const p = w.player,
    v = sumOf(p, "goz");
  if (v < 3) return 0;
  return Math.min(0.045, 0.004 + v * 0.0024) * (p.house.up.kilit ? 0.35 : 1) * (p.law.racon >= 40 ? 0.4 : 1) * (w.turf[turfAt(...homeDoor(p))].who === "sen" ? 0.5 : 1) * (w.yapi && allHere() ? kapiTehlike(w) : 1) * (p.edeb && allHere() ? kaleBekler(w) : 1);
}
function burglar(w: World, m: number): void {
  const p = w.player,
    h = p.house,
    home = atHome(w);
  const r = rnd2(w),
    odds = burglarOdds(w),
    kale = allHere() ? kaleBekler(w) : 1;
  if (r >= odds) {
    // a friend with an umbrella was there before them
    if (kale < 1 && r < odds / kale) {
      if (home) w.toast = { text: kaleSoz(), tick: w.tick };
      else sms(w, "not", kaleSoz());
      p.done.kale = (p.done.kale ?? 0) + 1;
    }
    return;
  }
  // somebody at the door who does not ask who it is
  if (allHere() && bekci(w) < 1 && rnd2(w) >= bekci(w)) {
    const said = kovdu(w);
    if (home) w.toast = { text: said, tick: w.tick };
    else sms(w, "not", said);
    p.done.kovdu = (p.done.kovdu ?? 0) + 1;
    return;
  }
  if (h.up.alarm && rnd2(w) < 0.8) {
    if (home) w.toast = { text: "Alarm çaldı! Merdivende koşan ayak sesleri; kapı sağlam.", tick: w.tick };
    else sms(w, "karakol", "Evinizdeki alarm çaldı, ekip yönlendirildi. Kapıda zorlama izi var, içeri girilmemiş.");
    bump(p, "moral", -1);
    return;
  }
  // somebody asleep may wake to a sound that is not the house
  if (home && !p.held && (!p.sleepUntil || rnd2(w) < 0.3 + p.rpg.attr.irade * 0.04)) {
    p.sleepUntil = 0;
    p.done.burglarMet = (p.done.burglarMet ?? 0) + 1;
    w.toast = { text: "Kapıda bir tıkırtı. Holde, elinde çuvalla biri duruyor.", tick: w.tick };
    startFight(w, { name: "Maskeli hırsız", skill: 3 + rint2(w, 0, 2), armed: rnd2(w) < 0.3 ? 1 : 0 }, "hirsiz", false);
    return;
  }
  const had = h.items.map((i) => ({ id: i.id, v: FURN[i.k].price })),
    lost = steal(w, rint2(w, 1, 2)),
    wrist = allHere() ? evdenGider(w) : "";
  if (p.edeb && allHere()) soyuldu(w, had.filter((q) => !h.items.some((i) => i.id === q.id)).reduce((v, q) => v + q.v * 0.4, 0));
  if (wrist) lost.push(wrist);
  if (!lost.length) return;
  bump(p, "moral", -7);
  w.toast = home ? { text: `Sabah kapı aralıktı. ${lost.join(", ")} yok.`, tick: w.tick } : w.toast;
  sms(w, "karakol", `Evinizde hırsızlık ihbarı: ${lost.join(", ").toLocaleLowerCase("tr")}. Tutanak tutuldu; bulunursa haber verilir.`);
  say(w, m, `${p.name} soyulmuş; ${lost[0].toLocaleLowerCase("tr")} gitmiş diyorlar. Herkes kilidine baktı.`);
}
/** The things most worth carrying off go first. */
export function steal(w: World, n: number): string[] {
  const h = w.player.house,
    list = [...h.items].filter((i) => FURN[i.k].goz > 0).sort((a, b) => FURN[b.k].goz - FURN[a.k].goz || a.id - b.id).slice(0, n);
  if (!list.length) return [];
  h.items = h.items.filter((i) => !list.includes(i));
  h.rev++;
  furnish(w);
  return list.map((i) => FURN[i.k].name);
}
/** How a struggle in the hall ended. */
export function burglarOver(w: World, won: boolean): string {
  const p = w.player;
  if (won) {
    bump(p, "itibar", 3);
    bump(p, "moral", 3);
    train(w, "sokak", 6);
    say(w, minuteOf(w), `${p.name} evine giren hırsızı kendi elleriyle polise teslim etmiş.`);
    return "Çuval yerde kaldı, hırsız polise. Komşular sahanlıkta alkışladı; biri çay getirdi.";
  }
  const lost = steal(w, 1);
  bump(p, "moral", -5);
  return lost.length ? `Kaçtı; ${lost[0].toLocaleLowerCase("tr")} de onunla gitti.` : "Kaçtı. Elinde bir çuval, içinde hiçbir şey.";
}
/** Whether one of the street's cats is asleep on the cushion: most nights, and when it rains. */
export function catOn(w: World): boolean {
  if (!w.player.house.items.some((i) => i.k === "kedi")) return false;
  const m = minuteOf(w),
    tod = todOf(m);
  return (w.weather.kind === "rain" && m >= w.weather.from && m < w.weather.to) || tod < hm(7) || tod >= hm(20, 30) || (dayOf(m) * 7) % 5 === 1;
}
export const guestName = (w: World): string => (w.player.house.guest ? sender(w, w.player.house.guest.who) : "");
export const boxesWaiting = (p: Player): number => p.house.box.length;
