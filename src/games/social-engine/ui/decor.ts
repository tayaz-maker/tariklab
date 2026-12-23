// Arranging the flat: a thing in the hand, the floor lit where it may go, and a finger or a mouse to put it there.
import type { World } from "../core/types.ts";
import { FURN, boxesWaiting, canPut, cellsOf, put, sellThing, sumOf, takeUp, tasteWord, unpackAll } from "../sim/house.ts";
import { BUILDINGS, homeOfTier, venueAt } from "../world/map.ts";
import type { Frame } from "../render/renderer.ts";
import { icon } from "./icons.ts";
import { thingPic } from "./wares.ts";

type Hand = { k: string; from: string | number } | null;
export const decor: { on: boolean; hand: Hand; at: [number, number] | null; said: string } = { on: false, hand: null, at: null, said: "" };
const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const skip = (): number => (typeof decor.hand?.from === "number" ? decor.hand.from : -1);

/** The corner to put a thing at so that it covers a cell: the first that works. */
function corner(w: World, k: string, x: number, y: number): [number, number] | null {
  const f = FURN[k];
  for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) if (canPut(w, k, x - i, y - j, skip())) return [x - i, y - j];
  return null;
}
let memo = "",
  free: [number, number, boolean][] = [];
/** What the renderer needs to show the room being arranged. */
export function decorFrame(w: World): Frame["decor"] {
  const h = w.player.house,
    k = decor.hand?.k,
    b = BUILDINGS.find((q) => q.id === homeOfTier(w.player.home.tier))!,
    key = `${h.rev}|${k}|${skip()}|${b.id}`;
  if (key !== memo) {
    memo = key;
    free = [];
    if (k) for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) if (venueAt(x + 0.5, y + 0.5)?.id === b.id) free.push([x, y, !!corner(w, k, x, y)]);
  }
  const at = k && decor.at ? corner(w, k, ...decor.at) : null;
  return { cells: free, ghost: k && decor.at ? { k, x: at ? at[0] : decor.at[0], y: at ? at[1] : decor.at[1], ok: !!at } : null, held: typeof decor.hand?.from === "number" ? decor.hand.from : null };
}
/** A touch on the floor: put down what is in the hand, or pick up what is there. Says which sound belongs to it. */
export function decorTap(w: World, x: number, y: number): "put" | "take" | "no" | "" {
  const cx = Math.floor(x),
    cy = Math.floor(y),
    h = w.player.house;
  decor.at = [cx, cy];
  decor.said = "";
  if (decor.hand) {
    const { k, from } = decor.hand,
      at = corner(w, k, cx, cy);
    if (!at || !put(w, from, at[0], at[1])) {
      decor.said = "Oraya olmaz: yol kapanıyor ya da yer dolu.";
      return "no";
    }
    decor.hand = typeof from === "string" && h.box.includes(from) ? decor.hand : null;
    return "put";
  }
  // whatever stands highest there comes up first; rugs last
  const i = [...h.items].sort((a, b) => Number(!!FURN[a.k].flat) - Number(!!FURN[b.k].flat)).find((q) => cellsOf(q.k, q.x, q.y).some(([a, b]) => a === cx && b === cy));
  if (!i) return "";
  decor.hand = { k: i.k, from: i.id };
  return "take";
}
export function decorBar(w: World): string {
  const h = w.player.house,
    kinds = [...new Set(h.box)],
    hand = decor.hand;
  return `<div class="decor-top"><b>${hand ? esc(FURN[hand.k].name) : "Evi düzenle"}</b><span>${decor.said ? esc(decor.said) : hand ? "Nereye? Yanan karelerden birine dokun." : kinds.length ? "Bir kutu seç ya da yerdeki bir eşyaya dokun." : h.items.length ? "Yerini değiştirmek için bir eşyaya dokun." : "Kutu yok. Tepe Mobilya'dan ya da telefondan eşya al."}</span><em>${tasteWord(sumOf(w.player, "zevk"))}</em></div>
    <div class="decor-list">${kinds.map((k) => `<button type="button" data-d="al:${k}" class="${hand?.from === k ? "on" : ""}" aria-label="${esc(FURN[k].name)}">${thingPic(k, 1)}${h.box.filter((q) => q === k).length > 1 ? `<i>${h.box.filter((q) => q === k).length}</i>` : ""}</button>`).join("")}</div>
    <div class="menu">${hand ? `<button type="button" data-d="birak">Vazgeç</button>${typeof hand.from === "number" ? `<button type="button" data-d="kutu">Kutula</button>` : ""}<button type="button" data-d="sat">Sat · ₺${Math.round(FURN[hand.k].price * 0.45)}</button>` : boxesWaiting(w.player) ? `<button type="button" data-d="hepsi">${icon("el", 1.25)}Hepsini yerleştir</button>` : ""}<button type="button" class="primary" data-d="bitti">Bitti</button></div>`;
}
/** A button of the bar. Returns true when the arranging is over. */
export function decorPress(w: World, code: string): boolean {
  const [verb, a] = code.split(":"),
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
    takeUp(w, hand.from);
    decor.hand = null;
  } else if (verb === "sat" && hand) {
    decor.said = sellThing(w, hand.k, typeof hand.from === "number" ? hand.from : -1);
    decor.hand = null;
  } else if (verb === "hepsi") {
    const n = unpackAll(w);
    decor.said = n ? `${n} eşya yerini buldu.` : "Hiçbirine yer kalmadı.";
  }
  return false;
}
