// Pictures of what is for sale: the vehicle, the garment on the one who would wear it, the chair, the haircut. Each is
// the same picture the street draws, at twice its own size.
import type { Garment, Look, World } from "../../core/types.ts";
import { MUDURLER } from "../../world/money/mudur.ts";
import { L } from "../../world/kisi.ts";
import { ROAD } from "../../sim/street/wheels.ts";
import { BETTER, FURN } from "../../sim/family/house.ts";
import { CLOTHES, WEAR, lookIn } from "../../sim/body/wear.ts";
import { FACE, FH, FW, figure, portrait } from "../../render/folk.ts";
import { isThing, thing } from "../../render/things.ts";
import { sight } from "../../render/wheels.ts";
import { iconUrl } from "../icons.ts";

const kept = new Map<string, string>();
const img = (key: string, cls: string, make: () => HTMLCanvasElement, k = 2): string => {
  let u = kept.get(key);
  if (!u) {
    const cv = make();
    kept.set(key, (u = `<img class="pic ${cls}" alt="" width="${cv.width * k}" height="${cv.height * k}" src="${cv.toDataURL()}" />`));
  }
  return u;
};
export const carPic = (k: string, col: number): string => img(`car${k}${col}`, "car", () => sight(k, col, 0.4).all);
export const thingPic = (k: string, size = 2): string =>
  FURN[k] || k === "yatak" || k === "kanepe" ? img(`t${k}${size}`, "thing", () => thing(k === "yatak" ? "yatak2" : k === "kanepe" ? "kanepe2" : k, 0).cv, size) : `<img class="pic thing" alt="" width="48" height="48" src="${iconUrl(BETTER[k] ? (k === "alarm" ? "alarm" : "kilit") : "el")}" />`;
/** What stands in a shop, or hangs in it: `kind` for the colours of a trade. */
export const fixPic = (k: string, size = 1): string => img(`d${k}${size}`, "thing", () => thing(isThing(`dk.${k}`) ? `dk.${k}` : k, 3).cv, size);
const lookKey = (L: Look): string => Object.values(L).join(",");
export const figurePic = (L: Look, size = 2): string => img(`f${lookKey(L)}${size}`, "fig", () => {
  // the empty margin round a figure is for its umbrella; a card has no use for it
  const cv = document.createElement("canvas"),
    all = figure(L, { dir: 0, pose: "idle", step: 0 }).canvas();
  cv.width = 26;
  cv.height = 40;
  cv.getContext("2d")!.drawImage(all, (FW - 26) >> 1, FH - 42, 26, 40, 0, 0, 26, 40);
  return cv;
}, size);
/** The player in one more garment. */
export function clothPic(w: World, g: Pick<Garment, "k" | "col">, size = 2): string {
  const c = w.player.closet,
    id = -1;
  return figurePic(lookIn({ ...c, has: [...c.has, { k: g.k, col: g.col, id }] }, { ...c.on, [CLOTHES[g.k].slot]: id, ...(CLOTHES[g.k].slot === "ust" ? { dis: null } : {}) }), size);
}
/** The picture that belongs to a counter's action, or nothing. */
export function ware(w: World, svc: string, id: string): string {
  const [verb, a, b] = id.split(":"),
    p = w.player;
  if ((svc === "sube" && verb === "go" && a === "sube") || (svc.startsWith("sube:") && verb === "ac")) {
    const manager = MUDURLER.find((m) => m.id === (verb === "ac" ? a : b));
    if (manager) return img("sube." + manager.id, "face", () => portrait(L(manager.look)).canvas());
  }
  if (ROAD.has(svc)) return verb === "al" || verb === "kirala" ? carPic(a, 1) : "";
  if (svc === "mobilya") return verb === "esya" ? thingPic(a) : "";
  if (!WEAR.has(svc)) return "";
  if (verb === "giysi") return clothPic(w, { k: a, col: Number(b) });
  if (verb === "takim") return figurePic({ ...p.closet.base, top: 0, bottom: 3, extra: p.closet.base.extra | 64 });
  if (verb === "kes" || verb === "boya") {
    const L: Look = { ...p.look, ...(verb === "kes" ? { style: Number(a) } : { style: p.closet.base.style, hair: Number(a) }) };
    return img(`p${lookKey(L)}`, "face", () => portrait(L).canvas());
  }
  return "";
}
export { FACE };
