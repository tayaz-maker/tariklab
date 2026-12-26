// Arranging a room: a thing in the hand, the floor lit where it may go, and a finger or a mouse to put it there. The room is
// the player's flat, or the shop when they are standing in it.
import type { World } from "../../core/types.ts";
import { FURN, SECOND_HAND, boxesWaiting, canPut, put, sellThing, sumOf, takeUp, tasteWord, unpackAll } from "../../sim/family/house.ts";
import { atShop, canFit, layOut, lookOf, putFix, sellFix, shopName, takeFix } from "../../sim/work/shop.ts";
import { FIX } from "../../world/work/shops.ts";
import { homeOfTier, venueAt, buildingById } from "../../world/district.ts";
import type { Frame } from "../../render/renderer.ts";
import { icon } from "../icons.ts";
import { fixPic, thingPic } from "../money/wares.ts";
import { esc } from "../esc.ts";

type Hand = { k: string; from: string | number } | null;
export const decor: { on: boolean; hand: Hand; at: [number, number] | null; said: string } = { on: false, hand: null, at: null, said: "" };
const skip = (): number => (typeof decor.hand?.from === "number" ? decor.hand.from : -1);

/** What the hand may ask of a room, whichever it is. */
type Room = {
  id: string;
  key: string;
  title: string;
  about: string;
  items: { id: number; k: string; x: number; y: number }[];
  box: string[];
  size: (k: string) => { w: number; h: number };
  name: (k: string) => string;
  worth: (k: string) => number;
  pic: (k: string) => string;
  flat: (k: string) => boolean;
  /** Things that stay where they are. */
  fast: (k: string) => boolean;
  can: (k: string, x: number, y: number, skip: number) => boolean;
  put: (from: string | number, x: number, y: number) => boolean;
  take: (id: number) => void;
  sell: (k: string, id: number) => string;
  all: () => number;
  waiting: number;
};
const roomNow = (w: World): Room => {
  const s = w.player.shop;
  if (s && atShop(w)) {
    return {
      id: s.at, key: `dk${s.rev}`, title: shopName(s), about: lookOf(s) >= 12 ? "göz alıcı" : lookOf(s) >= 6 ? "hoş" : "sade",
      items: s.fix, box: s.box, size: (k) => FIX[k], name: (k) => FIX[k].name, worth: (k) => FIX[k].price * 0.4, pic: (k) => fixPic(k), flat: () => false, fast: (k) => k === "tezgah",
      can: (k, x, y, but) => canFit(s, k, x, y, but), put: (from, x, y) => putFix(s, from, x, y), take: (id) => takeFix(s, id),
      sell: (k, id) => {
        if (id >= 0) return sellFix(w, id);
        layOut(s);
        const q = s.fix.filter((f) => f.k === k).at(-1);
        return q ? sellFix(w, q.id) : "Önce ona bir yer aç.";
      },
      all: () => layOut(s), waiting: s.box.length,
    };
  }
  const h = w.player.house;
  return {
    id: homeOfTier(w.player.home.tier), key: `ev${h.rev}`, title: "Evi düzenle", about: tasteWord(sumOf(w.player, "zevk")),
    items: h.items, box: h.box, size: (k) => FURN[k], name: (k) => FURN[k].name, worth: (k) => FURN[k].price * SECOND_HAND, pic: (k) => thingPic(k, 1), flat: (k) => !!FURN[k].flat, fast: () => false,
    can: (k, x, y, but) => canPut(w, k, x, y, but), put: (from, x, y) => put(w, from, x, y), take: (id) => takeUp(w, id), sell: (k, id) => sellThing(w, k, id), all: () => unpackAll(w), waiting: boxesWaiting(w.player),
  };
};

/** The corner to put a thing at so that it covers a cell: the first that works. */
function corner(r: Room, k: string, x: number, y: number): [number, number] | null {
  const f = r.size(k);
  for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) if (r.can(k, x - i, y - j, skip())) return [x - i, y - j];
  return null;
}
let memo = "",
  free: [number, number, boolean][] = [];
/** What the renderer needs to show the room being arranged. */
export function decorFrame(w: World): Frame["decor"] {
  const r = roomNow(w),
    k = decor.hand?.k,
    b = buildingById(r.id),
    key = `${r.key}|${k}|${skip()}|${b.id}`;
  if (key !== memo) {
    memo = key;
    free = [];
    if (k) for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) if (venueAt(x + 0.5, y + 0.5)?.id === b.id) free.push([x, y, !!corner(r, k, x, y)]);
  }
  const at = k && decor.at ? corner(r, k, ...decor.at) : null;
  return { cells: free, ghost: k && decor.at ? { k, x: at ? at[0] : decor.at[0], y: at ? at[1] : decor.at[1], ok: !!at } : null, held: typeof decor.hand?.from === "number" ? decor.hand.from : null };
}
/** A touch on the floor: put down what is in the hand, or pick up what is there. Says which sound belongs to it. */
export function decorTap(w: World, x: number, y: number): "put" | "take" | "no" | "" {
  const cx = Math.floor(x),
    cy = Math.floor(y),
    r = roomNow(w);
  decor.at = [cx, cy];
  decor.said = "";
  if (decor.hand) {
    const { k, from } = decor.hand,
      at = corner(r, k, cx, cy);
    if (!at || !r.put(from, at[0], at[1])) {
      decor.said = "Oraya olmaz: yol kapanıyor ya da yer dolu.";
      return "no";
    }
    decor.hand = typeof from === "string" && r.box.includes(from) ? decor.hand : null;
    return "put";
  }
  // whatever stands highest there comes up first; rugs last
  const i = [...r.items].sort((a, b) => Number(r.flat(a.k)) - Number(r.flat(b.k))).find((q) => {
    const f = r.size(q.k);
    return cx >= q.x && cy >= q.y && cx < q.x + f.w && cy < q.y + f.h;
  });
  if (!i) return "";
  if (r.fast(i.k)) {
    decor.said = `${r.name(i.k)} yerinde kalır.`;
    return "no";
  }
  decor.hand = { k: i.k, from: i.id };
  return "take";
}
export function decorBar(w: World): string {
  const r = roomNow(w),
    kinds = [...new Set(r.box)],
    hand = decor.hand;
  return `<div class="decor-top"><b>${esc(hand ? r.name(hand.k) : r.title)}</b><span>${decor.said ? esc(decor.said) : hand ? "Nereye? Yanan karelerden birine dokun." : kinds.length ? "Bir kutu seç ya da yerdeki bir eşyaya dokun." : r.items.length ? "Yerini değiştirmek için bir eşyaya dokun." : "Kutu yok. Tepe Mobilya'dan ya da telefondan eşya al."}</span><em>${r.about}</em></div>
    <div class="decor-list">${kinds.map((k) => `<button type="button" data-d="al:${k}" class="${hand?.from === k ? "on" : ""}" aria-label="${esc(r.name(k))}">${r.pic(k)}${r.box.filter((q) => q === k).length > 1 ? `<i>${r.box.filter((q) => q === k).length}</i>` : ""}</button>`).join("")}</div>
    <div class="menu">${hand ? `<button type="button" data-d="birak">Vazgeç</button>${typeof hand.from === "number" ? `<button type="button" data-d="kutu">Kutula</button>` : ""}<button type="button" data-d="sat">Sat · ₺${Math.round(r.worth(hand.k))}</button>` : r.waiting ? `<button type="button" data-d="hepsi">${icon("el", 1.25)}Hepsini yerleştir</button>` : ""}<button type="button" class="primary" data-d="bitti">Bitti</button></div>`;
}
/** A button of the bar. Returns true when the arranging is over. */
export function decorPress(w: World, code: string): boolean {
  const [verb, a] = code.split(":"),
    r = roomNow(w),
    hand = decor.hand;
  decor.said = "";
  if (verb === "bitti") {
    decor.hand = null;
    decor.at = null;
    return true;
  }
  if (verb === "al") decor.hand = hand?.from === a ? null : { k: a, from: a };
  else if (verb === "birak") decor.hand = null;
  else if (verb === "kutu" && hand && typeof hand.from === "number") {
    r.take(hand.from);
    decor.hand = null;
  } else if (verb === "sat" && hand) {
    decor.said = r.sell(hand.k, typeof hand.from === "number" ? hand.from : -1);
    decor.hand = null;
  } else if (verb === "hepsi") {
    const n = r.all();
    decor.said = n ? `${n} eşya yerini buldu.` : "Hiçbirine yer kalmadı.";
  }
  return false;
}
