// Daramcık from above: the little window in the corner and the big map that opens from it. The ground is painted once
// for each size; people, marks and the player go on top.
import type { World } from "../core/types.ts";
import { CANAL, HERE, TRAM_XS, isOpen, roomAt, isHere, isHome, BUILDINGS, H, PROPS, SERVICES, T, W, homeOfTier, tileAt, venueAt, type Building, buildingById } from "../world/district.ts";
import { beginMap, fit, mapHit, type Bounds, type Destination } from "./map-layout.ts";
import { wayTo } from "../sim/path.ts";
import { hash } from "../core/rng.ts";
import { CH, CW, styleOf } from "../render/buildings.ts";
import { type Frame, type Renderer, createRenderer } from "../render/renderer.ts";
import { thing } from "../render/things.ts";
import { OZEL_KAPI, mekanBul, ozelBul } from "../world/areas/index.ts";
import { KISA, SIMGE } from "../world/areas/kapida.ts";
import { disarida, evdenUzak } from "../sim/yer.ts";
import { allHere } from "../core/late.ts";
import { type Nokta, cikis, noktalar, uzaklik } from "../sim/street/isaret.ts";
import { isaretPic, isaretUrl } from "../render/durak.ts";
import { ISARET } from "../world/street/isaret.ts";
import { YER_TURU, type YerTuru, neresi } from "../world/street/neresi.ts";
import { iconCanvas, iconUrl } from "./icons.ts";
import { esc } from "./esc.ts";
import { TURFS, colourOf, rivalDef } from "../world/crime/turf.ts";
import { meetNow } from "../sim/street/garage.ts";
import { vardir } from "../sim/play/dis.ts";
import { gorusNow, iceride, kapi } from "../sim/crime/gorus.ts";
import { genitive } from "../core/suffix.ts";
import { START_MIN, TPM, dayOf, hm, minuteOf, dateOf } from "../core/time.ts";
import { seasonShown } from "../core/season.ts";

/** `goal`: the next thing to do, marked with an arrow rather than a ring. */
export type Mark = { x: number; y: number; col: string; goal?: boolean; /** A small picture in a frame instead of a ring: a friend's face, one's own scooter. */ pic?: HTMLCanvasElement };
const COL = { sea: "#18539c", deep: "#122c6a", yard: "#21344b", cobble: "#bf8765", road: "#352950", alley: "#5a4b83", plaza: "#ebad6c", quay: "#7e91c1", pier: "#c4864a", grass: "#329968", bridge: "#d8c6a0", tea: "#c55445", rail: "#d8d5ef" };
const MARGIN = 6;
// The map frame includes the tallest spire and the far bank at Haydarpaşa.
export const TOP = 6, BOTTOM = 4;
const DIK = CH / CW; // a cell is as much lower than it is wide as in the street itself
const TOPLAM = H + TOP + BOTTOM;

function paint(k: number): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = (W + MARGIN * 2) * k;
  cv.height = Math.round(TOPLAM * k * DIK);
  const c = cv.getContext("2d")!;
  const box = (x0: number, y0: number, x1: number, y1: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(Math.round((x0 + MARGIN) * k), Math.round((y0 + TOP) * k * DIK), Math.round((x1 + MARGIN) * k) - Math.round((x0 + MARGIN) * k), Math.round((y1 + TOP) * k * DIK) - Math.round((y0 + TOP) * k * DIK));
  };
  // The same shore at both scales. All the masonry, reflections and roof tiles are baked into the map.
  const wide = k >= 12;
  const own = !HERE.look;
  box(-MARGIN, -MARGIN, W + MARGIN, H + MARGIN, HERE.sea ? COL.sea : COL.yard);
  if (HERE.sea) {
  box(-MARGIN, 33, W + MARGIN, H + MARGIN, "#143e83");
  box(-MARGIN, 37, W + MARGIN, H + MARGIN, COL.deep);
  for (let y = 27; y < H + MARGIN; y++) for (let x = -MARGIN; x < W + MARGIN; x += 3) {
    const n = Math.floor(hash(x + 100, y) * 10000), a = x + (n % 25) / 10;
    if (n % 3) box(a, y + 0.4, a + 0.3 + (n % 13) / 10, y + 0.6, y < 30 && n % 2 ? "#7de7e4" : y < 34 ? "#3184c9" : "#215499");
    if (wide && !(n % 5)) box(a + 0.3, y + 0.75, a + 1, y + 0.9, "#529fce");
  }
    // the land, on either side of the canal if there is one
    box(-MARGIN, -MARGIN, CANAL[0] < 0 ? W + MARGIN : CANAL[0], 27, COL.yard);
    if (CANAL[0] >= 0) box(CANAL[1], -MARGIN, W + MARGIN, 27, COL.yard);
    box(-MARGIN, 27, W + MARGIN, 27.6, "#111e46");
    box(-MARGIN, 27.6, W + MARGIN, 27.8, "#55d1dc");
  }
  const cols: Record<number, string> = { [T.COBBLE]: COL.cobble, [T.ALLEY]: COL.alley, [T.PLAZA]: COL.plaza, [T.QUAY]: COL.quay, [T.PIER]: HERE.look?.tasIskele ? COL.quay : COL.pier, [T.GRASS]: COL.grass, [T.BRIDGE]: COL.bridge };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const t = tileAt(x, y);
      if (cols[t]) box(x, y, x + 1, y + 1, own && x >= 9 && x < 16 && y >= 13 && y < 23 && t === T.PLAZA ? COL.tea : cols[t]);
      if (!wide || !cols[t]) continue;
      if (t === T.PIER && !HERE.look?.tasIskele) {
        box(x, y, x + 1, y + 0.14, "#794856");
        box(x, y + 0.16, x + 1, y + 0.28, "#f9ca79");
      } else if (t === T.GRASS) {
        if (hash(x, y) < 0.33) box(x, y, x + 0.3, y + 0.3, "#71d379");
      } else {
        const v = (y % 2) * 0.5;
        box(x, y, x + 1, y + 0.09, "#26173a25");
        box(x + v, y, x + v + 0.09, y + 1, "#26173a1c");
      }
    }
  // A gold ring around the statue and the sleepers on the tram line.
  if (wide && own) for (let y = -42; y <= 42; y++) {
    const a = Math.round(Math.sqrt(42 * 42 - y * y) / 2) / 5, b = 18 + y / 10;
    for (const x of [25 - a, 25 + a]) box(x - 0.14, b, x + 0.14, b + 0.23, "#fce199");
  }
  if (TRAM_XS.length) {
  // (Daramcık's goes over a bridge; another one's runs from end to end)
  const from = own ? 8 : 2,
    to = own ? W : W - 2;
  if (own) box(8, 10, 45, 12, COL.road);
  box(own ? 51 : from, 10, to, 12, COL.road);
  if (wide) {
    for (let x = from; x < to; x++) box(x, 10.35, x + 0.25, 11.65, "#725385");
    for (const y of [10.52, 11.28]) box(from, y, to, y + 0.18, COL.rail);
  } else box(from, 10.85, to, 11.15, COL.rail);
  }
  // a landmark is on the map as itself, only small: its foot in the middle of the south edge of its plot
  const small = (name: string, x: number, y: number, mid: boolean): void => {
    const th = thing(name),
      ww = (th.g.w / CW) * k,
      hh = (th.g.h / CW) * k;
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    c.drawImage(th.cv, Math.round((x + MARGIN) * k - (mid ? ww / 2 : 0)), Math.round((y + TOP) * k * DIK - hh), Math.round(ww), Math.round(hh));
    c.imageSmoothingEnabled = false;
  };
  for (const b of BUILDINGS) {
    const st = styleOf(b.id);
    if (st.anit) {
      const front = tileAt((b.x0 + b.x1) >> 1, b.y1);
      box(b.x0, b.y0, b.x1, b.y1, front === T.PLAZA || front === T.QUAY ? COL.plaza : COL.grass);
      small(st.anit, (b.x0 + b.x1) / 2, b.y1, true);
      continue;
    }
    if (wide) box(b.x0 + 0.4, b.y0 + 0.3, b.x1 + 0.4, b.y1 + 0.45, "#19112d69");
    box(b.x0, b.y0, b.x1, b.y1, "#130b1b");
    box(b.x0 + 0.25, b.y0 + 0.25, b.x1 - 0.25, b.y1 - 0.25, st.top);
    box(b.x0 + 0.25, b.y1 - 1.4, b.x1 - 0.25, b.y1 - 0.25, st.wall);
    if (!wide) continue;
    box(b.x0 + 0.25, b.y0 + 0.25, b.x1 - 0.25, b.y0 + 0.45, "#fff5bf96");
    for (let y = b.y0 + 0.9; y < b.y1 - 1.6; y += st.roof === "tile" ? 0.55 : 1.2)
      box(b.x0 + 0.25, y, b.x1 - 0.25, y + 0.13, "#220f3642");
    box(b.x0 + 0.25, b.y1 - 1.55, b.x1 - 0.25, b.y1 - 1.28, st.trim);
    for (let x = b.x0 + 0.6; x + 0.65 < b.x1 - 0.25; x += 1.2) {
      box(x, b.y1 - 1.14, x + 0.65, b.y1 - 0.42, "#2e194a");
      box(x, b.y1 - 1.07, x + 0.5, b.y1 - 0.62, "#ffe288");
    }
    if (b.door) {
      const x = b.door.in[0];
      box(x, b.y1 - 1.3, x + 1, b.y1, "#190d2e");
      box(x, b.y1 - 1.45, x + 1, b.y1 - 1.25, "#7affe3");
    }
  }
  for (const d of HERE.look?.decor ?? []) if ((HERE.look!.resimler?.[d.k]?.w ?? 0) >= 100) small(d.k, d.x, d.y, false);
  for (const p of PROPS) {
    if (p.k === "tree") {
      const x = Math.floor(p.x), y = Math.floor(p.y);
      box(x + 0.15, y + 0.6, x + 1.5, y + 1.45, "#28143f48");
      box(x - 0.25, y, x + 1.25, y + 1, "#102638");
      box(x, y - 0.25, x + 1, y + 1.25, "#102638");
      box(x, y, x + 1, y + 1, "#198460");
      box(x, y, x + 0.75, y + 0.65, "#80da62");
      if (wide) box(x + 0.15, y, x + 0.5, y + 0.3, "#cbef79");
    } else if (p.k === "statue") box(Math.floor(p.x), Math.floor(p.y), Math.floor(p.x) + 1, Math.floor(p.y) + 1, "#d8d2e8");
  }
  return cv;
}

/**
 * The map is the street itself, seen from further away: the same houses, trees, stones and water, painted by the same hand (render/renderer.ts) at noon on
 * a dry day with nobody about. It is painted in strips, a strip at a time, because a whole quarter at once would hold up a telephone; until a strip is there
 * the plain drawing above shows in its place.
 */
const SERIT = 6, // cells in a strip: twenty-two strips from end to end
  EN = W + MARGIN * 2;
let resim: { n: number; key: string; cv: HTMLCanvasElement; r: Renderer | null; tuval: HTMLCanvasElement | null; next: number } | null = null;
const bos: Frame = { at: (_, x, y) => [x, y], alpha: 0, target: null, showPlayer: false, floats: [], quiet: true, plain: true, posed: { x: -90, y: -90, r: 0, who: "" } };

/** One more strip of it. Says whether there is anything left to paint. */
export function haritaCiz(w: World): boolean {
  // a map half painted in autumn and opened again in the snow begins anew: summer and winter do not stand side by side on it
  const m = minuteOf(w), { mo, d } = dateOf(m), key = `${HERE.n}|${Math.floor(dayOf(m) / 10)}|${seasonShown(mo, d).map((v) => Math.round(v * 4)).join("")}`;
  if (resim?.key !== key) {
    const cv = resim?.cv ?? document.createElement("canvas"), tuval = document.createElement("canvas");
    cv.width = EN * CW;
    cv.height = TOPLAM * CH;
    resim = { n: HERE.n, key, cv, tuval, r: createRenderer(tuval, [SERIT * CW, TOPLAM * CH]), next: 0 };
    bases.clear();
  }
  const q = resim;
  if (!q.r) return false;
  const oglen: World = { ...w, npcs: [], chats: [], cats: [], tick: (dayOf(m) * 1440 + hm(12, 30) - START_MIN) * TPM, weather: { ...w.weather, kind: "clear", from: 0, to: 0 } };
  q.r.draw(oglen, { x: q.next * SERIT - MARGIN + SERIT / 2, y: (H + BOTTOM - TOP) / 2 + 11 / CH, zoom: 1 }, 4000, bos);
  const c = q.cv.getContext("2d")!;
  c.drawImage(q.tuval!, q.next * SERIT * CW, 0);
  // Update only the new strip. Repainting the provisional map on every HUD tick
  // used to draw every house and tree twenty-two times on entering a district.
  for (const [scale, b] of bases) {
    const x = Math.round(q.next * SERIT * scale), end = Math.round((q.next + 1) * SERIT * scale);
    const ctx = b.getContext("2d")!;
    ctx.imageSmoothingEnabled = scale < CW;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(q.tuval!, x, 0, end - x, b.height);
  }
  if (++q.next * SERIT < EN) return true;
  // nothing of the workshop is kept
  q.tuval!.width = q.tuval!.height = 0;
  q.r = q.tuval = null;
  return false;
}

const bases = new Map<number, HTMLCanvasElement>();
let drawn = -1;
const base = (k: number): HTMLCanvasElement => {
  if (drawn !== HERE.n) bases.clear();
  drawn = HERE.n;
  let b = bases.get(k);
  if (b) return b;
  const var_ = resim?.n === HERE.n ? Math.min(EN, resim.next * SERIT) : 0;
  bases.set(k, (b = paint(k)));
  if (var_) {
    const c = b.getContext("2d")!, en = Math.round(var_ * k);
    c.imageSmoothingEnabled = k < CW;
    c.imageSmoothingQuality = "high";
    c.drawImage(resim!.cv, 0, 0, var_ * CW, TOPLAM * CH, 0, 0, en, b.height);
  }
  return b;
};

/** Keep the true location visible when two stops cannot share a badge. */
type Pin = { q: Nokta; r: Bounds };
function stops(c: CanvasRenderingContext2D, pins: Pin[], z: number, at: (x: number, y: number) => [number, number]): void {
  for (const { q, r } of pins) {
    const [x, y] = at(q.x, q.y);
    if (x < 0 || y < 0 || x >= c.canvas.width || y >= c.canvas.height || (Math.abs(x - r.x) < r.rx && Math.abs(y - r.y) < r.ry)) continue;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(r.x, r.y);
    c.lineWidth = 3 * z;
    c.strokeStyle = "#130b1b";
    c.stroke();
    c.lineWidth = z;
    c.strokeStyle = "#ffffff";
    c.stroke();
    square(c)(x, y, 2 * z, ISARET[q.tur].renk);
  }
  for (const { q, r } of pins) {
    const cv = isaretPic(q.tur), x = Math.round(r.x - (cv.width * z) / 2), y = Math.round(r.y - (cv.height * z) / 2);
    c.fillStyle = "#130b1b";
    c.fillRect(x - z, y - z, (cv.width + 2) * z, (cv.height + 2) * z);
    c.drawImage(cv, x, y, cv.width * z, cv.height * z);
  }
}
const square = (c: CanvasRenderingContext2D) => (x: number, y: number, r: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x - r), Math.round(y - r), Math.round(r * 2), Math.round(r * 2));
};
function neighbours(c: CanvasRenderingContext2D, w: World, k: number, at: (x: number, y: number) => [number, number]): void {
  const sq = square(c);
  const s = Math.max(1, k / 5);
  for (const n of w.npcs) {
    if (n.hidden || venueAt(n.x, n.y)) continue;
    const [X, Y] = at(n.x, n.y);
    sq(X, Y, 1.9 * s, "#130b1b");
    sq(X, Y, 1.1 * s, w.player.met[n.id] ? "#7dffb0" : "#fff2d0");
  }
}
function dots(c: CanvasRenderingContext2D, w: World, marks: Mark[], k: number, at: (x: number, y: number) => [number, number], now: number): void {
  const sq = square(c);
  const s = Math.max(1, k / 5);
  const beat = Math.floor(now / 260) % 2;
  for (const m of marks) {
    const [X, Y] = at(m.x, m.y),
      r = (4 + beat) * s;
    if (m.pic) {
      const z = Math.round(7 * Math.max(1, Math.round(s)));
      sq(X, Y, z + 2 * s, "#130b1b");
      sq(X, Y, z + s, m.col);
      sq(X, Y, z, "#2a1d52");
      c.drawImage(m.pic, Math.round(X - z), Math.round(Y - z), z * 2, z * 2);
      continue;
    }
    c.strokeStyle = m.col;
    c.lineWidth = 2 * s;
    if (m.goal) {
      // an arrow standing on its point, with a dark line round it
      for (const [grow, col] of [[1.2 * s, "#130b1b"], [0, m.col]] as [number, string][]) {
        c.fillStyle = col;
        for (let j = 0; j < 6; j++) c.fillRect(Math.round(X - j * s - grow), Math.round(Y - (j + 1 + beat) * s - grow), Math.round((j * 2 + 1) * s + grow * 2), Math.ceil(s + grow * 2));
      }
      continue;
    }
    c.strokeRect(Math.round(X - r), Math.round(Y - r), Math.round(r * 2), Math.round(r * 2));
  }
  const [X, Y] = at(w.player.x, w.player.y);
  sq(X, Y, 4.4 * s, "#130b1b");
  sq(X, Y, 3.4 * s, "#ffffff");
  sq(X, Y, 2.2 * s, "#ff4fa3");
}

/** The corner window: the streets round the player, `k` pixels a cell. */
export function drawMini(cv: HTMLCanvasElement, w: World, marks: Mark[], now: number): void {
  const dpr = Math.min(2, window.devicePixelRatio || 1),
    cw = Math.round(cv.clientWidth * dpr),
    ch = Math.round(cv.clientHeight * dpr);
  // what was on it in another quarter is not shown for a moment when it comes out again
  if (cv.dataset.n !== `${HERE.n}`) cv.width = 1;
  cv.dataset.n = `${HERE.n}`;
  if (!cw || !ch) return;
  if (cv.width !== cw || cv.height !== ch) {
    cv.width = cw;
    cv.height = ch;
  }
  const k = Math.max(3, Math.round((cv.clientWidth < 180 ? 4 : 5) * dpr)),
    b = base(k),
    c = cv.getContext("2d")!,
    sx = Math.round(Math.max(0, Math.min(b.width - cw, (w.player.x + MARGIN) * k - cw / 2))),
    sy = Math.round(Math.max(0, Math.min(b.height - ch, (w.player.y + TOP) * k * DIK - ch / 2)));
  c.imageSmoothingEnabled = false;
  c.drawImage(b, sx, sy, cw, ch, 0, 0, cw, ch);
  // a mark outside the window waits at its edge
  const at = (x: number, y: number): [number, number] => [(x + MARGIN) * k - sx, (y + TOP) * k * DIK - sy];
  wash(c, w, at, Math.max(1, Math.round(k / 4)), 0.55);
  neighbours(c, w, k, at);
  const inside = marks.map((m) => {
    const pad = Math.ceil(m.pic ? 7 * Math.round(k / 5) + k * 0.4 : Math.max(1, k / 5) * (m.goal ? 9 : 7));
    return { ...m, x: Math.max((sx + pad) / k - MARGIN, Math.min((sx + cw - pad) / k - MARGIN, m.x)), y: Math.max((sy + pad) / k / DIK - TOP, Math.min((sy + ch - pad) / k / DIK - TOP, m.y)) };
  });
  if (allHere()) {
    const z = Math.max(1, Math.round(dpr)), [px, py] = at(w.player.x, w.player.y);
    const pins: Pin[] = [], occupied: Bounds[] = [{ x: px, y: py, rx: k, ry: k }];
    for (const m of inside) {
      const [x, y] = at(m.x, m.y);
      const pad = m.pic ? 7 * Math.round(k / 5) + k * 0.4 : k * 1.25;
      occupied.push({ x, y: y - (m.goal ? k * 0.7 : 0), rx: pad, ry: pad });
    }
    // A closer stop keeps its spot. Distant exits line up along the edge instead
    // of painting each other out at the same corner.
    for (const q of [...noktalar(w)].sort((a, b) => uzaklik(w, a) - uzaklik(w, b))) {
      const [x, y] = at(q.x, q.y);
      if (!cikis(q) && (x < 0 || y < 0 || x >= cw || y >= ch)) continue;
      const r = fit(occupied, cw, ch, { x, y, rx: 10 * z, ry: 9 * z });
      if (!r) continue;
      occupied.push(r);
      pins.push({ q, r });
    }
    stops(c, pins, z, at);
  }
  dots(c, w, inside, k, at, now);
}

/** The four quarters in their holders' colours: a wash over the ground, stronger the firmer it is held, and a line where one ends. */
const AREA: Record<string, [number, number, number, number]> = { carsi: [0, 2, 48, 20], rihtim: [0, 20, 48, 27], degirmen: [48, 2, 83, 27], selvili: [83, 2, 120, 27] };
function wash(c: CanvasRenderingContext2D, w: World, at: (x: number, y: number) => [number, number], line: number, deep = 1): void {
  if (disarida(w)) return;
  for (const t of TURFS) {
    const s = w.turf[t.id],
      col = colourOf(s.who);
    if (!col) continue;
    const [x0, y0, x1, y1] = AREA[t.id],
      [ax, ay] = at(x0, y0),
      [bx, by] = at(x1, y1);
    c.globalAlpha = (0.07 + s.grip / 680) * deep;
    c.fillStyle = col;
    c.fillRect(ax, ay, bx - ax, by - ay);
    c.globalAlpha = 0.95;
    for (let x = ax; x < bx; x += line * 4) {
      c.fillRect(x, ay, line * 2, line);
      c.fillRect(x, by - line, line * 2, line);
    }
    for (let y = ay; y < by; y += line * 4) {
      c.fillRect(ax, y, line, line * 2);
      c.fillRect(bx - line, y, line, line * 2);
    }
    c.globalAlpha = 1;
  }
}
const SHORT: Record<string, string> = { marti: "Martı", sahaf: "Pasaj", bakkal: "Bakkal", balik: "Balıkçı", lokanta: "Lokanta", fener: "Fener", kose: "Köşe Han", kosk: "Köşk", sokhane: "Sokhane", amhane: "Amhane", eczane: "Eczane", cay: "Çay Ocağı", poyraz: "Poyraz", pavyon: "Pavyon", kahve: "Kıraathane", berber: "Berber", nalbur: "Nalbur", ruzgar: "Rüzgâr", tepe: "Tepe", karakol: "Karakol", cami: "Cami", firin: "Fırın", hamam: "Hamam", muhtar: "Muhtar", lale: "Lale", selvi: "Selvi", cinar: "Çınar", han: "Yokuş Han" };

/** What every house of the street is, worked out once for a street: from what stands at its counters and doors, and from its name. */
let evler: { n: number; l: Record<string, ReturnType<typeof neresi>> } = { n: -1, l: {} };
export function binaTuru(bl: Building): ReturnType<typeof neresi> {
  if (evler.n !== HERE.n) evler = { n: HERE.n, l: {} };
  return (evler.l[bl.id] ??= ((s) => neresi(bl.name, s, s.flatMap((id) => mekanBul(id)?.tur ?? []), isHome(bl.id) || bl.residential))(
    SERVICES.filter((q) => isHere(q) && q.x > bl.x0 - 0.3 && q.x < bl.x1 + 0.3 && q.y > bl.y0 - 0.2 && q.y < bl.y1 + 1.2).map((q) => q.id)));
}
/** The key to the colours of the houses. */
export const haritaAnahtar = (): string => {
  const var_ = new Set(BUILDINGS.map((b) => binaTuru(b).tur));
  return `<div class="harita-anahtar" role="note" aria-label="Renklerin anlamı">${(Object.keys(YER_TURU) as YerTuru[]).filter((k) => var_.has(k)).map((k) => `<span><i style="background:${YER_TURU[k].renk}"><img class="ico" alt="" src="${iconUrl(YER_TURU[k].ikon)}" /></i>${YER_TURU[k].ad}</span>`).join("")}</div>`;
};
/** A stop name can contain "Camii" or "Saray". It is still a stop. */
const serviceType: Record<string, YerTuru> = {
  tramvay: "resmi", iskele: "resmi", motor: "resmi", kangele: "resmi", emlak: "ev",
  sandal: "keyif", pota: "keyif", olta: "keyif", cesme: "keyif", yokus: "keyif",
  sokkum: "keyif", amvere: "keyif", sikkale: "kultur", ozel: "alis",
};
export function groupOf(q: Place): YerTuru | "" {
  if (q.id === "ev" || (q.name === "Evin" && isHome(q.id))) return "";
  const key = q.id.replace(/^s\d+-/, "");
  return q.tur ?? serviceType[key] ?? neresi(q.name, [key]).tur;
}
/** Everywhere one can ask to be walked to, by what it is. */
export function yerDugme(w: World): string {
  const l = places(w), kap = groupOf,
    dugme = (q: Place): string => `<button data-place="${q.id}">${placeIcon(q)}${esc(q.name)}</button>`,
    ev = l.filter((q) => !kap(q));
  return `${ev.length ? `<div class="place-row">${ev.map(dugme).join("")}</div>` : ""}${(Object.keys(YER_TURU) as YerTuru[]).map((k) => {
    const g = l.filter((q) => kap(q) === k);
    return g.length ? `<h3>${YER_TURU[k].ad}</h3><div class="place-row">${g.map(dugme).join("")}</div>` : "";
  }).join("")}`;
}

/** The whole district with its names. Returns how many CSS pixels a cell takes. */
export function drawCity(cv: HTMLCanvasElement, w: World, marks: Mark[], k: number, now: number): void {
  const dpr = Math.min(2, window.devicePixelRatio || 1),
    b = base(k * dpr),
    c = cv.getContext("2d")!;
  cv.width = b.width;
  cv.height = b.height;
  cv.style.width = `${b.width / dpr}px`;
  cv.style.height = `${cv.height / dpr}px`;
  c.imageSmoothingEnabled = false;
  c.drawImage(b, 0, 0);
  const at = (x: number, y: number): [number, number] => [(x + MARGIN) * k * dpr, (y + TOP) * k * dpr * DIK];
  wash(c, w, at, Math.max(2, Math.round((k * dpr) / 5)));
  c.textAlign = "center";
  c.textBaseline = "middle";
  const own = homeOfTier(w.player.home.tier);
  // The player, the stops and the goal take priority over the names.
  const occupied: Bounds[] = [], hits = beginMap(cv);
  function reserve(x: number, y: number, r: number): void {
    const [a, b] = at(x, y);
    occupied.push({ x: a, y: b, rx: r * dpr, ry: r * dpr });
  }
  const dur = allHere() ? noktalar(w) : [], z = Math.max(1, Math.round(1.5 * dpr));
  neighbours(c, w, k * dpr, at);
  reserve(w.player.x, w.player.y, k);
  for (const m of marks) reserve(m.x, m.y - (m.goal ? 0.7 : 0), m.pic ? 7 * Math.round(k * dpr / 5) / dpr + k * 0.4 : k * 1.25);
  const pins = dur.map((q) => {
    const [x, y] = at(q.x, q.y);
    const r = fit(occupied, cv.width, cv.height, { x, y, rx: 10 * z, ry: 9 * z })!;
    occupied.push(r);
    hits.push({ ...r, to: { x: q.x, y: q.y, act: true } });
    return { q, r };
  });
  function label(x: number, y: number, width: number, height: number, to?: Destination): [number, number] {
    const [a, b] = at(x, y);
    const r = fit(occupied, cv.width, cv.height, { x: a, y: b, rx: width / 2 + 2 * dpr, ry: height / 2 + 2 * dpr })!;
    occupied.push(r);
    if (to) hits.push({ ...r, to });
    return [r.x, r.y];
  }
  const tag = (x: number, y: number, text: string, bg: string, fg: string, size = 11, ikon = "", to?: Destination) => {
    c.font = `800 ${size * dpr}px system-ui, sans-serif`;
    // (a picture before the word says what it is)
    const pay = ikon ? 16 * dpr : 0, tw = Math.ceil((c.measureText(text).width + pay) / 2 + 4 * dpr) * 2,
      [X, Y] = label(x, y, tw, size * 1.44 * dpr, to);
    c.fillStyle = "#130b1b";
    c.fillRect(X - tw / 2 - dpr, Y - (size * 0.72 + 1) * dpr, tw + 2 * dpr, (size * 1.44 + 2) * dpr);
    c.fillStyle = bg;
    c.fillRect(X - tw / 2, Y - size * 0.72 * dpr, tw, size * 1.44 * dpr);
    c.fillStyle = "#ffffff47";
    c.fillRect(X - tw / 2, Y - size * 0.72 * dpr, tw, dpr);
    c.fillStyle = fg;
    c.fillText(text, X + pay / 2, Y + 0.5 * dpr);
    if (ikon) c.drawImage(iconCanvas(ikon), Math.round(X - tw / 2 + 2 * dpr), Math.round(Y - 8 * dpr), 16 * dpr, 16 * dpr);
  };
  // the way out has its name on the map before anything else has
  for (const q of dur) if (cikis(q)) tag(q.x, q.y, q.ad, ISARET[q.tur].renk, "#ffffff", 11, "", { x: q.x, y: q.y, act: true });
  const kisaAd = (bl: Building): string => HERE.look?.short?.[bl.id] ?? SHORT[bl.id] ?? bl.name;
  BUILDINGS.forEach((bl: Building, i) => {
    const q = binaTuru(bl), evin = bl.id === own;
    tag((bl.x0 + bl.x1) / 2, styleOf(bl.id).anit ? bl.y1 + 0.35 : bl.y0 + (bl.y1 - bl.y0) * (i % 2 ? 0.62 : 0.3), evin ? "Evin" : q.ne ? `${kisaAd(bl)} · ${q.ne}` : kisaAd(bl), evin ? "#ffc93f" : YER_TURU[q.tur].renk, evin ? "#2a1604" : "#ffffff", 11, evin ? "hayat" : q.ikon, buildingTarget(bl, own));
  });
  for (const [x, y, t] of HERE.look?.labels ?? [[25, 21.5, "İskele Meydanı"], [12.3, 18.2, "Çay Bahçesi"], [65.5, 17, "Park"], [96, 21.2, "Pazaryeri"], [112, 18, "Halı Saha"], [25, 31.5, "İskele"], [30, 11.9, "Çarşı Sokağı"], [70, 11.9, "Değirmen Caddesi"], [100, 11.9, "Pazar Caddesi"], [60, 25.6, "Rıhtım"],
    [43.6, 6, "Sokkum|Sokak"], [49.6, 6, "Amvere|Çıkmazı"], [118.6, 17.6, "Amcıklı|Yokuşu"], [53.3, 21.6, "Amısulu|Parkı"], [111, 23.4, "Amağacı"], [99, 34, "Kangele"], [117.4, 31, "Sikkale"], [41, 15.4, "Amgülü"], [11, 24.6, "Ampınar"], [118.4, 22.4, "Amıvar"]] as [number, number, string][]) {
    // a house that has its name on it is not told again beside it
    if (BUILDINGS.some((bl) => kisaAd(bl) === t && x > bl.x0 - 3 && x < bl.x1 + 3)) continue;
    const lines = t.split("|"), size = lines.length > 1 || /^(Am|Kan|Sik)/.test(t) ? 10 : 11;
    c.font = `800 ${size * dpr}px system-ui, sans-serif`;
    const [X, Y] = label(x, y, Math.max(...lines.map((s) => c.measureText(s).width)), lines.length * 11 * dpr, { x, y });
    c.lineWidth = 3.5 * dpr;
    c.strokeStyle = "#1e0d38";
    c.fillStyle = size === 10 ? "#ffe9a8" : "#ffffff";
    lines.forEach((line, i) => {
      const top = Y + (i - (lines.length - 1) / 2) * 11 * dpr;
      c.strokeText(line, X, top);
      c.fillText(line, X, top);
    });
  }
  if (!disarida(w)) for (const t of TURFS) {
    const s = w.turf[t.id];
    tag(t.corner[0], t.corner[1] + 1.5, `${t.name}: ${s.who === "sen" ? "senin" : s.who ? rivalDef(s.who).name : "sahipsiz"}${s.who ? ` %${Math.round(s.grip)}` : ""}`, s.who ? colourOf(s.who) : "#cfc4ec", s.who === "keten" ? "#ffffff" : "#1a0f2c", 11, "", { x: t.corner[0], y: t.corner[1], act: true });
  }
  stops(c, pins, z, at);
  dots(c, w, marks, k * dpr, at, now);
}
/** The stop whose sign is under a finger on the big map. */
export const durakAt = (w: World, x: number, y: number): Nokta | undefined => (allHere() ? noktalar(w) : []).filter((q) => Math.abs(q.x - x) < 1.3 && Math.abs(q.y - y) < 1.2).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
/** The stops as buttons: the picture of the sign, the name and how far it is; whatever takes one out of the quarter first, the nearest before the rest. */
export const durakDugme = (w: World): string => {
  const l = allHere() ? noktalar(w) : [], tram = l.filter((q) => q.tur === "tramvay" && !cikis(q)).sort((a, b) => uzaklik(w, a) - uzaklik(w, b))[0];
  return [...l.filter(cikis).sort((a, b) => uzaklik(w, a) - uzaklik(w, b)), ...(tram ? [tram] : []), ...l.filter((q) => q.tur === "scooter").slice(0, 1)]
    .map((q) => `<button data-durak="${q.id}"><img class="ico isaret" alt="" src="${isaretUrl(q.tur)}" /><span>${esc(q.ad.replace(" tramvay durağı", ""))}<small>${ISARET[q.tur].yazi.toLocaleLowerCase("tr").replace(/^./, (c) => c.toLocaleUpperCase("tr"))} · ${Math.round(uzaklik(w, q))}\u00a0m</small></span></button>`).join("");
};
/** Which cell of the big map a point on it is. */
export function cityAt(cv: HTMLCanvasElement, clientX: number, clientY: number, k: number): [number, number] {
  const r = cv.getBoundingClientRect();
  const scale = Math.min(2, window.devicePixelRatio || 1) * k;
  return [((clientX - r.left) * cv.width) / r.width / scale - MARGIN, ((clientY - r.top) * cv.height) / r.height / scale / DIK - TOP];
}
export const cityX = (x: number, k: number): number => (x + MARGIN) * k;
export const cityY = (y: number, k: number): number => (y + TOP) * k * DIK;

/** A name can be several cells from its door. A closed private entrance is
 * reached from outside, without trying to walk through a locked wall. */
export function buildingTarget(b: Building, own: string): Destination {
  if (b.door) {
    const [x, y] = b.gizli || (isHome(b.id) && b.id !== own) ? b.door.out : b.door.in;
    return { x: x + 0.5, y: y + 0.5 };
  }
  const counter = SERVICES.find((q) => q.id !== "tramvay" && q.id !== "kapi" && q.id !== "atm" && q.id !== "kiralik"
    && q.x >= b.x0 && q.x < b.x1 && q.y >= b.y0 && q.y <= b.y1 + 1);
  if (counter) return { x: counter.x, y: counter.y, act: true };
  if (b.res) return { x: b.res[0] + 0.5, y: b.res[1] + 0.5 };
  return { x: Math.floor((b.x0 + b.x1) / 2) + 0.5, y: b.y1 + 0.5 };
}

/** A terrace or an isolated yard can have open paving and still have no way in. */
export function reachable(w: World, to: Destination): Destination | undefined {
  const p = w.player, gx = Math.floor(to.x), gy = Math.floor(to.y);
  const reaches = (x: number, y: number) => isOpen(x, y) && ((Math.floor(p.x) === x && Math.floor(p.y) === y) || wayTo(p.x, p.y, x, y).length > 0);
  if (reaches(gx, gy)) return to;
  let best: Destination | undefined, dist = Infinity;
  for (let r = 1; r <= 12 && r - 1 < dist; r++) {
    for (let y = gy - r; y <= gy + r; y++) for (let x = gx - r; x <= gx + r; x++) {
      if (Math.max(Math.abs(x - gx), Math.abs(y - gy)) !== r || roomAt(x, y)) continue;
      const d = Math.hypot(x + 0.5 - to.x, y + 0.5 - to.y);
      if (d >= dist || !reaches(x, y)) continue;
      best = { x: x + 0.5, y: y + 0.5 };
      dist = d;
    }
  }
  return best;
}

export function mapTarget(cv: HTMLCanvasElement, w: World, clientX: number, clientY: number, k: number): Destination | undefined {
  const [x, y] = cityAt(cv, clientX, clientY, k), hit = mapHit(cv, clientX, clientY);
  if (hit) return reachable(w, hit);
  const q = durakAt(w, x, y);
  if (q) return { x: q.x, y: q.y, act: true };
  const b = BUILDINGS.find((b) => x >= b.x0 && x < b.x1 && y >= b.y0 && y < b.y1);
  return reachable(w, b ? buildingTarget(b, homeOfTier(w.player.home.tier)) : { x, y });
}

export type Place = { id: string; name: string; icon: string; x: number; y: number; act?: boolean; /** What it is, where its name would not say it. */ tur?: YerTuru };
/** Where the player can ask to be walked to. */
export function places(w: World): Place[] {
  const ev = evdenUzak(w) ? undefined : buildingById(homeOfTier(w.player.home.tier)).door!.in;
  if (disarida(w)) return [
    ...(ev ? [{ id: "ev", name: "Evin", icon: "hayat", x: ev[0] + 0.5, y: ev[1] + 0.5 }] : []),
    ...BUILDINGS.filter((b) => b.door && !isHome(b.id)).map((b): Place => ({ id: b.id, name: b.name, icon: binaTuru(b).ikon, tur: binaTuru(b).tur, ...buildingTarget(b, homeOfTier(w.player.home.tier)) })),
    ...SERVICES.filter((s) => isHere(s) && s.id !== "kapi").map((s, i): Place => { const q = mekanBul(s.id), z = ozelBul(s.id); return { id: `s${i}-${s.id}`, name: q ? `${q.ad} · ${KISA[q.tur]}` : z ? `Özel mülk · ${z.kisa}` : s.label, icon: q ? SIMGE[q.tur] : z ? "anahtar" : s.id === "tramvay" ? "bin" : neresi(s.label, [s.id]).ikon, tur: q ? neresi("", [], [q.tur]).tur : z ? "alis" : undefined, x: s.x, y: s.y, act: true }; }),
  ];
  const door = (id: string): [number, number] => {
    const b = buildingById(id);
    return [b.door!.in[0] + 0.5, b.door!.in[1] + 0.5];
  };
  const svc = (id: string): [number, number] => {
    const near = SERVICES.filter((s) => s.id === id).sort((a, b) => Math.abs(a.x - w.player.x) - Math.abs(b.x - w.player.x))[0];
    return [near.x, near.y];
  };
  const v = (id: string, name: string, icon: string): Place => ({ id, name, icon, x: door(id)[0], y: door(id)[1] });
  const s = (id: string, name: string, icon: string): Place => ({ id, name, icon, x: svc(id)[0], y: svc(id)[1], act: true });
  return [
    ...(ev ? [v(homeOfTier(w.player.home.tier), "Evin", "hayat")] : []),
    v("cay", "Çay ocağı", "cay"),
    v("bakkal", "Bakkal", "cep"),
    v("lokanta", "Lokanta", "pisir"),
    v("firin", "Has Fırın", "tokluk"),
    { id: "balik", name: "Balıkçı", icon: "olta", x: 29.5, y: 10.5 },
    { id: "simit", name: "Simitçi", icon: "tokluk", x: 20.5, y: 23.3 },
    { id: "olta", name: "Olta yeri", icon: "olta", x: 20.5, y: 26.4 },
    ...TURFS.map((t): Place => ({ id: `kose-${t.id}`, name: `${t.name} köşesi`, icon: "tayfa", x: t.corner[0], y: t.corner[1], act: true })),
    s("atm", "ATM", "atm"),
    s("galeri", "Oto galeri", "arac"),
    s("benzin", "Benzinci", "benzin"),
    s("kaporta", "Tulumba Kaporta", "arac"),
    s("garaj", "Han Garajları", "kilit"),
    ...(w.player.golge?.depo ? [s("sandik", "Köprü altı deposu", "kilit")] : []),
    ...(meetNow(minuteOf(w)) ? [s("bulusma", "Araç buluşması", "yildiz")] : []),
    ...(gorusNow(w) ? [s("gorus", "Görüş minibüsü", "bin")] : []),
    ...iceride(w).flatMap((h): Place[] => {
      const at = kapi(w, h.id);
      return at ? [{ id: `hane-${h.id}`, name: `${genitive(w.npcs.find((n) => n.id === h.id)?.title ?? "Biri")} evi`, icon: "zil", x: at[0], y: at[1] + 0.4 }] : [];
    }),
    s("pasaj", "Sahaf Pasajı", "kitap"),
    s("eczane", "Eczane", "saglik"),
    s("saglik", "Doktor, dişçi", "saglik"),
    s("giyim", "Değirmen Giyim", "dolap"),
    s("mobilya", "Tepe Mobilya", "koltuk"),
    s("terzi", "Terzi Arif", "dolap"),
    s("berber", "Berber Cemil", "kisi"),
    s("kahve", "Kıraathane", "zar"),
    s("salon", "Değirmen Spor Salonu", "demir"),
    s("program", "Köşk: sinema, tiyatro", "afis"),
    s("kutup", "Kütüphane", "kitap"),
    s("jeton", "Jeton: bilardo, atari, internet", "istaka"),
    s("pota", "Selvili Potası", "top"),
    s("sandal", "Sandalcı Dursun", "kurek"),
    s("hurda", "Hurdacı Cabbar: çekçek", "cekcek"),
    s("acente", "Rüzgâr Turizm: kaçamak, tatil", "bavul"),
    s("nalbur", "Değirmen Nalburiye: çanta", "kilit"),
    ...(vardir("deste", minuteOf(w)) ? [s("deste", "Gazete destesi", "haber")] : []),
    ...(vardir("luna", minuteOf(w)) ? [s("luna", "Yaz Lunaparkı", "cark")] : []),
    ...(vardir("kar", minuteOf(w)) ? [s("kar", "Meydanda kar", "kar")] : []),
    s("gece", "Yıldız Pavyon", "ay"),
    s("sokhane", "Sokhane", "ay"),
    s("amhane", "Amhane", "anahtar"),
    s("cicekci", "Amgülü Çiçekçilik", "cicek"),
    s("agac", "Amağacı Çay Bahçesi", "cay"),
    s("amivar", "Amıvar Tekel", "cep"),
    s("cesme", "Ampınar Çeşmesi", "yagmur"),
    { id: "amisulu", name: "Amısulu Parkı", icon: "pati", x: 53.5, y: 22.5 },
    { id: "yokus", name: "Amcıklı Yokuşu", icon: "git", x: 119, y: 18 },
    { id: "sokkum", name: "Sokkum Sokak", icon: "git", x: 43.5, y: 7.5 },
    { id: "amvere", name: "Amvere Çıkmazı", icon: "git", x: 49.5, y: 7.5 },
    s("sikkale", "Sikkale", "bayrak"),
    s("kangele", "Kangele İskelesi", "olta"),
    s("motor", "Kangele Motoru", "bin"),
    s("hamam", "Çifte Hamam", "yagmur"),
    { id: "ozel", name: `Özel mülk · ${OZEL_KAPI.kisa}`, icon: "anahtar", x: OZEL_KAPI.x, y: OZEL_KAPI.y, act: true },
    s("muhtar", "Muhtarlık", "haber"),
    s("ibadet", "Cami", "yildiz"),
    s("halisaha", "Halı saha", "hedef"),
    s("karakol", "Karakol", "kisi"),
    { id: "pazar", name: "Pazaryeri", icon: "cep", x: 94.5, y: 17.5 },
    { id: "iskele", name: "İskele", icon: "git", x: 25.5, y: 29.5 },
  ];
}
export const placeIcon = (p: Place): string => `<img class="ico" alt="" src="${iconUrl(p.icon)}" />`;
