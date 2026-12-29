// Walking, collisions and slipping through doors. Only a player's own flat is open to them.
import type { Player, World } from "../core/types.ts";
import { KOSU, TPM, YURU } from "../core/time.ts";
import { bump } from "./stats.ts";
import { tireRate, train } from "./rpg.ts";
import { isOpen, canCross, roomAt, isGround, venueAt, isHome, homeOfTier } from "../world/district.ts";
import { rideTick } from "./street/wheels.ts";
import { legsOf } from "./body/age.ts";
import { cekHiz } from "./work/ufak.ts";

const R = 0.2;

/** The building the player's flat is in; other people's flats stay locked to them. */
let own = "marti";
export const homeId = (w: World): string => homeOfTier(w.player.home.tier);
function locked(cx: number, cy: number, nx: number, ny: number): boolean {
  if (roomAt(nx, ny) === roomAt(cx, cy)) return false;
  const v = venueAt(nx + 0.5, ny + 0.5);
  return !!v && (!!v.gizli || (isHome(v.id) && v.id !== own));
}
function canStand(x: number, y: number, cx: number, cy: number): boolean {
  const nx = Math.floor(x),
    ny = Math.floor(y);
  if (!isOpen(nx, ny)) return false;
  if (locked(cx, cy, nx, ny)) return false;
  if ((nx !== cx || ny !== cy) && !canCross(cx, cy, nx, ny)) return false;
  for (const ox of [-R, R])
    for (const oy of [-R, R]) {
      const kx = Math.floor(x + ox),
        ky = Math.floor(y + oy);
      if (kx === nx && ky === ny) continue;
      if (!isOpen(kx, ky)) return false;
      if (roomAt(kx, ky) !== roomAt(nx, ny) && !(Math.abs(kx - nx) + Math.abs(ky - ny) === 1 && canCross(nx, ny, kx, ky))) return false;
    }
  return true;
}

/** The whole footprint of a stationary player, including the edges of a doorway. */
export function canStandAt(x: number, y: number): boolean {
  return canStand(x, y, Math.floor(x), Math.floor(y));
}

/** If a wall stops the player right beside a doorway, slide them towards its centre. */
function doorAssist(w: World, axis: "x" | "y", sign: number): void {
  const p = w.player,
    cx = Math.floor(p.x),
    cy = Math.floor(p.y);
  for (const side of [0, -1, 1]) {
    const ax = axis === "y" ? cx + side : cx,
      ay = axis === "x" ? cy + side : cy;
    const bx = axis === "x" ? ax + sign : ax,
      by = axis === "y" ? ay + sign : ay;
    if (!isGround(ax, ay) || !isGround(bx, by) || roomAt(ax, ay) === roomAt(bx, by) || !canCross(ax, ay, bx, by)) continue;
    const target = (axis === "y" ? ax : ay) + 0.5,
      cur = axis === "y" ? p.x : p.y,
      step = Math.max(-0.05, Math.min(0.05, target - cur));
    const nx = axis === "y" ? p.x + step : p.x,
      ny = axis === "x" ? p.y + step : p.y;
    if (canStand(nx, ny, cx, cy)) {
      p.x = nx;
      p.y = ny;
    }
    return;
  }
}

/** Whoever finds themselves inside something (the ward used to let people out in the middle of the monument, and lives
 * saved there are stuck to this day) steps to the nearest clear place. */
function stepClear(p: Player): void {
  const cx = Math.floor(p.x),
    cy = Math.floor(p.y),
    room = roomAt(cx, cy);
  let best: [number, number] | null = null,
    bd = 99;
  for (let y = cy - 4; y <= cy + 4; y++)
    for (let x = cx - 4; x <= cx + 4; x++) {
      const d = (x + 0.5 - p.x) ** 2 + (y + 0.5 - p.y) ** 2;
      if (d < bd && isOpen(x, y) && roomAt(x, y) === room) {
        bd = d;
        best = [x + 0.5, y + 0.5];
      }
    }
  if (best) [p.x, p.y] = best;
}

export function playerTick(w: World): void {
  const p = w.player;
  p.moving = false;
  if (p.sleepUntil || p.seat || w.convo || w.fight) return;
  if (p.on !== null) return rideTick(w);
  let mx = p.mx,
    my = p.my;
  const len = Math.sqrt(mx * mx + my * my);
  if (len < 0.01) return;
  mx /= len;
  my /= len;
  const weak = p.hunger >= 95 || p.energy <= 4;
  // drink slows the legs
  const legs = p.body.alkol >= 75 ? 0.7 : p.body.alkol >= 50 ? 0.85 : 1;
  const speed = ((p.run && !weak ? KOSU : YURU) * (weak ? 0.7 : 1) * legs * legsOf(p) * (p.sok?.cek ? cekHiz(w) : 1)) / TPM;
  const cx = Math.floor(p.x),
    cy = Math.floor(p.y);
  let moved = false;
  own = homeId(w);
  if (!isOpen(cx, cy)) return stepClear(p);
  // a flat that is not yours: the door stays shut, and you are told why
  const ax = Math.floor(p.x + Math.sign(mx) * 0.6),
    ay = Math.floor(p.y + Math.sign(my) * 0.6);
  for (const [tx, ty] of [[ax, cy], [cx, ay]])
    if ((tx !== cx || ty !== cy) && isGround(tx, ty) && canCross(cx, cy, tx, ty) && locked(cx, cy, tx, ty) && (!w.toast || w.tick - w.toast.tick > 60))
      if (!venueAt(tx + 0.5, ty + 0.5)!.gizli) w.toast = { text: `${venueAt(tx + 0.5, ty + 0.5)!.name}: kapı kilitli, burası senin evin değil.`, tick: w.tick };
  if (mx) {
    if (canStand(p.x + mx * speed, p.y, cx, cy)) {
      p.x += mx * speed;
      moved = true;
    } else doorAssist(w, "x", mx > 0 ? 1 : -1);
  }
  if (my) {
    if (canStand(p.x, p.y + my * speed, Math.floor(p.x), cy)) {
      p.y += my * speed;
      moved = true;
    } else doorAssist(w, "y", my > 0 ? 1 : -1);
  }
  p.fx = mx;
  p.fy = my;
  p.moving = moved;
  if (moved && p.run) {
    p.energy = Math.max(0, p.energy - 0.002 * tireRate(p, false));
    bump(p, "guc", 0.0004);
    train(w, "beden", 0.004);
  }
}
