// Six tiles from bumper to bumper. The centre door is for getting off, the front one for getting on.
import { maskeli } from "../core/genelge.ts";
import type { Npc, World } from "../core/types.ts";
import { BIT } from "../sim/body/wear.ts";
import { EVERY, otobus } from "../sim/street/otobus.ts";
import { burasi } from "../sim/yer.ts";
import { SEMTLER, gider, kapilarOf, kayitOf } from "../world/areas/index.ts";
import { ilOf } from "../world/turkiye.ts";
import { buyukHarf } from "../world/ulke.ts";
import { CH } from "./buildings.ts";
import { FEET, FW, person } from "./folk.ts";
import { wordWidth, write } from "./font.ts";
import type { Scene } from "./frame.ts";
import { c as ink } from "./kit.ts";
import { OUT, Pix, dk, hex, lt } from "./pix.ts";
import { pic } from "./sprites.ts";

const CX = 63, CY = 46, DOORS = [CX, CX + 42];
const navy = hex("#242044"), pink = hex("#f83e8f"), ice = hex("#e6f5ff"), amber = hex("#ffbf52"), red = hex("#d32439");

/** Each city's buses have a colour of their own; the journey (ui/street/gecit.ts) is made in the same one. */
export const RENK: Record<string, string> = { istanbul: "#139ca3", ankara: "#c42f48", izmir: "#2f7ad0", varsova: "#ffcd26" };
/** What stands on the board: the stop where the ride ends, or the quarter; where a stop has several lines they take turns. */
const TABELA: Record<string, string> = { daramcik: "KANAL", kadikoy: "RIHTIM" };
function hat(w: World, at: number): [route: string, city: string] {
  const here = burasi(w), stop = kapilarOf(here).find((k) => k.tur === "durak"), to = stop ? SEMTLER.filter((s) => gider(here, stop, s)) : [],
    next = to[Math.floor(at / EVERY) % Math.max(1, to.length)];
  return [next ? (TABELA[next.id] ?? buyukHarf(next.ad, next.ilce)) : "", ilOf(kayitOf(here)?.ilce ?? "")?.id ?? "istanbul"];
}

// The route board, roof vents and people behind the glass travel as a single cached picture.
function coach(route: string, city: string, lit: boolean, snow: boolean, crowded: boolean): HTMLCanvasElement {
  const colour = RENK[city] ?? RENK.istanbul;
  return pic(`bus:${city}:${route}:${colour}:${+lit}${+snow}${+crowded}`, () => {
    const g = new Pix(128, 57), sea = hex(colour), board = Math.max(41, wordWidth(route) + 6),
      warsaw = city === "varsova", glass = lit ? hex("#ffd791") : warsaw ? hex("#37637c") : hex("#5299c6"),
      roof = snow ? ice : hex("#ffedcb");
    // A pale roof, a band of dark glass, the two colours of the quay running up the flanks.
    g.r(3, 7, 120, 40, sea).r(5, 4, 116, 45, dk(sea)).r(4, 4, 115, 16, roof).r(7, 2, 108, 2, ink.white);
    g.r(5, 16, 114, 3, dk(roof)).r(3, 19, 119, 17, navy).r(4, 36, 117, 10, sea);
    if (warsaw) {
      // Black window surround, yellow waist and the broad red skirt below it.
      g.r(4, 16, 116, 2, sea).r(4, 18, 116, 1, OUT).r(4, 36, 117, 1, lt(sea, 2));
      g.r(4, 42, 117, 6, red).r(5, 47, 116, 2, dk(red)).r(4, 42, 117, 1, lt(red));
      for (const x of [38, 50, 95]) g.r(x, 37, 1, 10, dk(sea, 1.3)).r(x + 3, 44, 3, 1, amber);
    } else {
      g.r(5, 36, 116, 2, ink.cream).r(4, 38, 116, 2, pink).r(4, 46, 117, 2, navy);
      for (const x of [29, 35, 41]) g.l(x, 44, x + 4, 40, ice).l(x + 1, 44, x + 5, 40, ice);
    }
    for (const y of [41, 43, 45]) g.r(6, y, 8, 1, dk(sea, 2));
    // Leave the full length of ŚRÓDMIEŚCIE and PRAGA-PÓŁNOC clear, even in snow.
    g.r(7, 4, board, 12, dk(sea)).r(8, 4, board - 2, 11, OUT);
    write(g, 7 + (board >> 1) - (wordWidth(route) >> 1), 5, route, amber);
    const vent = warsaw && board > 65 ? 92 : 74;
    g.r(vent + 1, 6, 18, 10, dk(roof, 2)).r(vent, 4, 18, 10, ink.white).r(vent + 2, 6, 14, 6, ink.steel);
    for (let x = vent + 3; x < vent + 16; x += 2) g.r(x, 6, 1, 5, ink.iron);
    for (const x of vent > 74 ? [] : board > 44 ? [97] : [52, 97]) {
      g.r(x, 7, 16, 6, dk(roof)).r(x + 1, 6, 14, 5, ink.white).r(x + 2, 7, 12, 3, ink.steel);
      g.r(x + 3, 8, 10, 1, ink.iron);
    }
    if (snow) {
      g.r(10, 2, 95, 2, ice).r(vent, 4, 13, 3, ice).r(vent + 11, 6, 4, 2, ice).r(106, 9, 7, 3, ice);
      if (!warsaw || board <= 43) g.r(50, 6, 9, 3, ice);
    }
    for (const [x, wide] of [[6, 13], [21, 13], [36, 15], [53, 19], [74, 9], [85, 9], [96, 18]]) {
      g.r(x, 21, wide, 13, glass).r(x, 21, 2, 12, lt(glass, 2)).r(x, 23, wide, 1, dk(glass));
      g.l(x + 2, 27, x + 6, 23, lt(glass, 1.4));
      // Seated riders; at rush hour there are people standing between them and the glass.
      if (crowded || x % 3 === 0) {
        const u = x + (wide >> 1), v = crowded && x % 2 ? 26 : 29;
        g.e(u, v, 2.5, 3, navy).r(u - 2, v + 1, 4, 2, dk(ink.orange)).r(u - 3, v + 3, 6, 31 - v, dk(x % 2 ? sea : pink, 2));
        if (crowded && wide > 12) g.e(u - 5, 30, 2.5, 3, ink.dark).r(u - 7, 32, 5, 2, ink.iron);
      }
      if (warsaw && snow) {
        // Condensation gathers around the frame, leaving the passengers visible.
        g.r(x, 21, wide, 2, ice).r(x, 23, 2, 6, ink.glass).r(x + wide - 1, 23, 1, 10, ink.steel);
        g.r(x + 2, 23, 3, 2, ink.glass).p(x + 3, 26, ice).r(x + wide - 3, 30, 2, 3, ink.glass);
      }
    }
    // Swept windscreen, mirror arm and the narrow driver's window.
    g.r(117, 5, 4, 10, navy).r(119, 7, 3, 24, navy).r(116, 6, 3, 8, ink.glass).r(118, 11, 3, 6, glass);
    g.r(116, 20, 5, 13, glass).r(117, 29, 3, 4, navy).r(120, 22, 6, 1, navy).r(124, 22, 2, 5, ink.steel);
    for (const x of [24, 84]) {
      g.e(x, 47, 8, 6, navy).e(x, 48, 6, 6, ink.dark).e(x, 48, 3.5, 3.5, ink.steel).e(x, 48, 2, 2, ink.iron);
      g.r(x - 2, 45, 4, 1, ink.white).r(x - 6, 41, 12, 1, dk(sea, 2));
    }
    g.r(3, 36, 2, 7, ink.red).r(3, 44, 5, 2, ink.steel).r(117, 44, 6, 2, ink.steel);
    g.r(119, 37, 4, 4, lit ? ink.cream : ink.glass).r(119, 35, 3, 2, amber);
    return g.line(OUT);
  });
}

/** Only the upper edge of the far door is visible. Both leaves fold up against the grab rails. */
function entrance(upper: boolean, opening: number, lit: boolean, warsaw: boolean, snow: boolean): HTMLCanvasElement {
  return pic(`busDoor${+upper}${+lit}${opening}${warsaw ? (snow ? "ws" : "w") : ""}`, () => {
    const h = upper ? 7 : 30, g = new Pix(20, h, navy), glass = lit ? amber : warsaw ? hex("#37637c") : ink.glass;
    g.r(2, 1, 16, h - 2, ink.iron);
    for (const y of [1, 4, 7]) g.r(2, upper ? y : h - y - 1, 16, 1, y === 1 ? ink.gold : ink.steel);
    for (const x of [1, 10 + opening]) {
      const w = 9 - opening;
      g.r(x, 1, w, h - 2, navy).r(x + 1, 2, w - 2, upper ? 3 : 12, glass);
      if (!upper) {
        g.r(x + 1, 15, w - 2, 9, dk(glass, 1.5)).r(x + 1, 26, w - 2, 2, warsaw ? red : pink);
        if (warsaw && snow && w > 3) g.r(x + 1, 2, w - 2, 2, ice).r(x + 1, 4, 1, 4, ink.steel);
      }
      g.r(x < 10 ? x + w - 1 : x, 2, 1, h - 5, ink.gold);
    }
    return g;
  });
}

function traveller(scene: Scene, n: Npc, x: number, y: number, upper: boolean, boarding: boolean, progress: number): void {
  const { c, season, m } = scene,
    out = boarding ? 1 - progress : progress,
    look = maskeli(m) && !(n.look.extra & BIT.maske) ? { ...n.look, extra: n.look.extra | BIT.agiz } : n.look,
    fig = person(look, { dir: boarding === upper ? 0 : 1, pose: "walk", step: Math.floor(progress * 12) % 4, winter: season[3] > 0.5 }),
    sx = x + Math.round((boarding ? 1 : -1) * (upper ? 5 : 14) * out * out) - (FW >> 1),
    sy = y + Math.round(upper ? -12 - 44 * out : 4 + 16 * out) - FEET,
    // A passenger at the far door disappears behind the roof, one at the near door under the lintel.
    top = upper ? 0 : Math.max(0, y - 29 - sy),
    end = upper ? Math.min(fig.height, y - 43 - sy) : fig.height;
  if (end <= top) return;
  c.globalAlpha = Math.min(1, out * 8, (1 - out) * 8);
  c.drawImage(fig, 0, top, FW, end - top, sx, sy + top, FW, end - top);
  c.globalAlpha = 1;
}

export function drawBus(scene: Scene, w: World, alpha: number): void {
  const bus = otobus(w, alpha);
  if (!bus) return;
  const { c, X, Y, seen, nodes, glows, bright, headlamps, mirrors, dark, wet, raining, season } = scene,
    x = X(bus.x) - CX, y = Y(bus.y) - CY,
    lit = dark > 0.18 || raining;
  if (!seen(x, y - 52, lit ? 278 : 128, 126)) return;
  const { upper, door, progress, yolcular } = bus,
    opening = door ? Math.round(7 * Math.min(1, progress * 8, (1 - progress) * 8)) : 0,
    [route, city] = hat(w, bus.at), snow = season[3] > 0.5,
    body = coach(route, city, lit, snow, bus.kalabalik),
    panels = entrance(upper, opening, lit, city === "varsova", snow),
    // At the far kerb a person waiting for the doors can be hidden from head to toe.
    dy = bus.y - w.player.y,
    cover = scene.f.showPlayer && !w.player.sleepUntil && dy > -0.1 ? Math.max(0, Math.min(1, 2.9 - dy, 3.4 - Math.abs(w.player.x - bus.x))) : 0;
  c.globalAlpha = raining ? 0.2 : 0.34;
  c.drawImage(pic("busShade", () => new Pix(128, 22).r(5, 2, 118, 18, 0x1c1034).e(64, 11, 63, 11, 0x1c1034)), x + 2, y + CY - 9);
  c.globalAlpha = 1;
  nodes.push({ d: bus.y * CH + 2, draw: () => {
    if (cover) c.globalAlpha = 1 - cover * 0.45;
    c.drawImage(body, x, y);
    if (cover) c.globalAlpha = 1;
    for (const [i, u] of DOORS.entries()) {
      if (!upper || opening) c.drawImage(panels, x + u - 10, y + (upper ? -4 : 19));
      if (door && yolcular[i]) {
        const phase = (progress - (i ? 0.14 : 0.07)) / 0.79;
        if (phase > 0 && phase < 1) traveller(scene, yolcular[i], x + u, y + CY, upper, i === 1, phase);
      }
    }
    if (wet && !door) {
      c.fillStyle = "#a9c8ed";
      for (const u of [24, 84]) for (let i = 0; i < 4; i++) {
        const a = (Math.floor(scene.t / 55) + i) % 5;
        c.fillRect(x + u - 7 - a * 2, y + 52 - a % 3, 2, 1);
      }
    }
  } });
  if (!lit) return;
  const power = Math.max(0.35, dark);
  headlamps.push([x + 123, y + CY, bus.a, 150, power]);
  bright.push([x + 8, y + 4, Math.max(39, wordWidth(route) + 4), 11], [x + 119, y + 37, 4, 4], [x + 3, y + 36, 2, 7]);
  glows.push([x + 123, y + 38, 28, "#fff0bd", power], [x + 3, y + 40, 16, "#ff4054", power], [x + 29, y + 10, 23, "#ffc04c", power * 0.7]);
  for (const u of [19, 43, 82]) glows.push([x + u, y + 27, 23, "#ffda96", power * 0.7]);
  if (opening) for (const u of DOORS) glows.push([x + u, y + (upper ? 3 : 52), 22, "#ffeab6", power * opening / 7]);
  if (wet) mirrors.push([x + 121, y + 53, 9, 42, "#fff0bd", wet * power], [x + 6, y + 53, 7, 28, "#ff4054", wet * power], [x + 55, y + 55, 88, 19, city === "varsova" ? RENK.varsova : "#3ecdc6", wet * power * 0.55]);
}
