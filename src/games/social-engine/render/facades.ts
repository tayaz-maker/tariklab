import type { World } from "../core/types.ts";
import { hash, hashStr } from "../core/rng.ts";
import { dayOf, hm, minuteOf } from "../core/time.ts";
import { HERE, BUILDINGS, CANAL, W, type Building, isOpenAt, isHome, homeOfTier, isShopRoom } from "../world/district.ts";
import { CH, CW, DOORS, type Front, type House, frontOfShop, mat, paintHouse, plate, beyond, styleOf } from "./buildings.ts";
import { DEEDS, DOOR_OF } from "../world/money/lease.ts";
import { kayitOf } from "../world/areas/index.ts";
import { ilceOf } from "../world/turkiye.ts";
import { dokuOf, siraOf } from "./doku.ts";
import { isOpenNow, shopName } from "../sim/work/shop.ts";
import { satildiMi } from "../sim/yer.ts";
import type { Scene } from "./frame.ts";
import { pic, pool } from "./sprites.ts";

/** A travel screen can paint another district while the player still lives at home. */
export function doorMat(district: string, home: boolean, vacant: boolean) {
  const city = ilceOf(kayitOf(district)?.ilce ?? "")?.il ?? "istanbul",
    title = home ? (city === "varsova" ? "DOM" : "EVİN") : vacant ? "BOŞ" : city === "varsova" ? "WEJŚCIE" : "GİRİŞ";
  return { title, key: `mat:${city}:${title}` };
}

/** What stands behind each door, by its deed. */
const FORSALE: Record<string, string[]> = Object.fromEntries(Object.keys(DEEDS).map((d) => [d, Object.keys(DOOR_OF).filter((k) => DOOR_OF[k] === d)]));

const SHOP_HOURS: Record<string, [number, number]> = {
  balik: [hm(8), hm(18, 30)], sahaf: [hm(10), hm(19)], fener: [hm(9, 30), hm(18, 30)], eczane: [hm(9), hm(19)], poyraz: [hm(10), hm(20)],
  kahve: [hm(7, 30), hm(23, 59)], berber: [hm(9), hm(19, 30)], nalbur: [hm(8, 30), hm(19)], karakol: [0, hm(23, 59)], pavyon: [hm(20, 30), hm(23, 59)],
  ruzgar: [hm(10), hm(21)], tepe: [hm(10), hm(20)],
};

// The city beyond the slice: rows to the north, columns to the west and the east.
export const BACKDROP: Building[] = [];
export function backdropOf(): void {
  BACKDROP.length = 0;
  const d = dokuOf(), rows = [-18, -11, -4], south = [27, 34, 41];
  // another city's houses are as wide as they are there, and a street goes through after every few of them
  if (d) for (const [r, gy] of (HERE.sea ? rows : [...rows, ...south]).entries()) for (const [x, en] of siraOf(d, r)) if (x + en <= CANAL[0] || x >= CANAL[1]) BACKDROP.push({ id: `bn${x}_${gy}`, name: "", x0: x, y0: gy, x1: x + en, y1: gy + (gy > 20 ? 5 : 6), floors: gy > 20 ? 2 : 3 });
  if (!d) for (const gy of [-18, -11, -4]) for (let gx = -26; gx + 6 <= W + 18; gx += 7) if (gx + 6 <= CANAL[0] || gx >= CANAL[1]) BACKDROP.push({ id: `bn${gx}_${gy}`, name: "", x0: gx, y0: gy, x1: gx + 6, y1: gy + 6, floors: 3 });
  // another quarter's streets run on past both ends of the map: its neighbours stand along them
  if (HERE.look) for (const gx of [-26, -19, -12, -5, W, W + 7, W + 14]) for (const gy of [3, 14]) BACKDROP.push({ id: `by${gx}_${gy}`, name: "", x0: gx, y0: gy, x1: gx + 7, y1: gy + 6, floors: 3 });
  else for (const gx of [-26, -19, -12, -5]) for (const gy of [4, 11, 18]) BACKDROP.push({ id: `bw${gx}_${gy}`, name: "", x0: gx, y0: gy, x1: gx + 6, y1: gy + 5, floors: 3 });
  if (!HERE.look) for (const gx of [W + 1, W + 8, W + 15]) for (const gy of [4, 11, 18]) BACKDROP.push({ id: `be${gx}_${gy}`, name: "", x0: gx, y0: gy, x1: gx + 6, y1: gy + 5, floors: 3 });
  // inland the city goes on to the south as well; on the water there is the water
  if (!d && !HERE.sea) for (const gy of south) for (let gx = -26; gx + 6 <= W + 18; gx += 7) BACKDROP.push({ id: `bs${gx}_${gy}`, name: "", x0: gx, y0: gy, x1: gx + 6, y1: gy + 5, floors: 2 });
  BACKDROP.sort((a, b) => a.y1 - b.y1);
}
backdropOf();

/** The cache belongs to one renderer. Snow on the roofs invalidates it. */
export function createFacades() {
  const houses = new Map<string, House>();
  // Residents change their lights over the day, but not the order in which
  // they switch them on. Sort each facade once per date, not once per frame.
  const panes = new WeakMap<House, { day: number; windows: House["windows"] }>();
  function litOrder(h: House, id: string, day: number): House["windows"] {
    const old = panes.get(h);
    if (old?.day === day) return old.windows;
    const seed = hashStr(id) + day;
    const windows = h.windows.filter((q) => !q.shop)
      .map((pane, i) => ({ key: hash(seed, i), pane }))
      .sort((a, b) => a.key - b.key).map((q) => q.pane);
    panes.set(h, { day, windows });
    return windows;
  }
  /** What is behind the window of a room that can be let. */
  const frontNow = (w: World, id: string): Front => {
    const s = w.player.shop;
    return !s || s.at !== id ? { st: "bos" } : { st: minuteOf(w) < s.ready ? "usta" : isOpenNow(w) ? "acik" : "kapali", kind: s.kind, name: s.name ? shopName(s) : "" };
  };
  const dressed: Record<string, string> = {}; // how each of them was painted last
  function houseOf(b: Building, stranger: boolean, snow: number, w?: World): House {
    if (w && isShopRoom(b.id)) {
      const f = frontNow(w, b.id),
        key = `${b.id}|${f.st}|${f.kind}|${f.name}`;
      if (dressed[b.id] !== key || !houses.has(b.id)) {
        // open and shut are kept side by side: twice a day is no reason to paint a house
        const was = houses.get(b.id);
        if (was && dressed[b.id]) houses.set(dressed[b.id], was);
        dressed[b.id] = key;
        const kept = houses.get(key) ?? paintHouse(b, frontOfShop(b.id, f), snow);
        houses.set(b.id, kept);
        return kept;
      }
    }
    const benim = !!w && !stranger && satildiMi(w, b.id), key = benim ? `${b.id}|benim` : b.id;
    let h = houses.get(key);
    if (!h) houses.set(key, (h = paintHouse(b, stranger ? beyond(b, hashStr(b.id)) : styleOf(b.id), snow, benim)));
    return h;
  }

  function queue(scene: Scene): void {
    const { w, t, now, m, dark, kesik, pv, season, cut, ix, iy, X, Y, c, put, seen, wet, mirrors, nodes, bright, glows, late } = scene;
    const home: Record<string, number> = {};
    if (dark > 0.08) for (const n of w.npcs) if (n.hidden && n.hidden !== "away" && n.hidden !== "tramvay" && n.act.type !== "sleep") home[n.hidden] = (home[n.hidden] ?? 0) + 1;
    const evening = now >= hm(18) || now < hm(0, 30) ? 0.4 : now < hm(2) ? 0.14 : 0.05;
    const lamps = (b: Building, h: House, stranger: boolean): void => {
      if (dark <= 0.1) return;
      const hx = h.x - ix,
        hy = h.y - iy,
        hours = SHOP_HOURS[b.id],
        open = kesik ? false : isShopRoom(b.id) ? w.player.shop?.at === b.id && isOpenNow(w) : b.venue ? b.id !== "marti" && isOpenAt(b.id, now) || (!!b.gizli && now >= hm(9) && now < hm(21)) : !!hours && now >= hours[0] && now < hours[1],
        k = Math.min(1, dark * 1.6),
        res = litOrder(h, b.id, dayOf(m)),
        lit = kesik ? (hash(hashStr(b.id) + dayOf(m), 77) < 0.45 ? 1 : 0) : stranger ? Math.round(res.length * evening) : Math.min(res.length, (isHome(b.id) && pv === b ? 0 : (home[b.id] ?? 0) * 2) + Math.round(res.length * evening * 0.7));
      c.globalAlpha = k;
      const pane = (q: House["windows"][number], col: string, r: number): void => {
        glows.push([hx + q.x + q.w / 2, hy + q.y + q.h / 2, r, col, k * 0.55]);
        if (q.isik) {
          // a landmark's window has a shape of its own
          c.drawImage(q.isik, hx + q.x, hy + q.y);
          for (const [x, y, w, h] of q.parca!) bright.push([hx + q.x + x, hy + q.y + y, w, h]);
          return;
        }
        c.fillStyle = col;
        c.fillRect(hx + q.x, hy + q.y, q.w, q.h);
        c.fillStyle = "#fff6dc";
        c.fillRect(hx + q.x + 1, hy + q.y + 1, 2, q.h - 3);
        c.fillStyle = "rgba(90,40,30,0.55)";
        if (q.w < 12) c.fillRect(hx + q.x + (q.w >> 1), hy + q.y, 1, q.h);
        bright.push([hx + q.x, hy + q.y, q.w, q.h]);
      };
      for (let i = 0; i < lit && i < res.length; i++) pane(res[i], kesik ? "#c8803a" : i % 3 ? "#ffc86a" : "#ffe08a", kesik ? 9 : 16);
      // a lit shop window: the goods show, in warm light
      if (open) for (const q of h.windows) if (q.shop) {
        c.globalAlpha = 0.3 * k;
        c.fillStyle = "#ffd27a";
        c.fillRect(hx + q.x, hy + q.y, q.w, q.h);
        c.globalAlpha = k;
        bright.push([hx + q.x - 1, hy + q.y - 1, q.w + 2, q.h + 2]);
        for (let u = 12; u < q.w; u += 34) glows.push([hx + q.x + u, hy + q.y + q.h + 4, 34, "#ffb45a", k * 0.8]);
      }
      // of the machines in the window the last one is lit, at an hour when nobody washes anything
      const son = b.gizli && !kesik && (now >= b.gizli[0] || now < b.gizli[1]) ? h.windows.filter((q) => q.shop).at(-1) : undefined;
      if (son) {
        const cx = Math.round(hx + son.x + 1 + Math.floor((son.w - 10) / 10) * 10 + 3),
          cy = Math.round(hy + son.y + son.h - 4);
        c.globalAlpha = 1;
        c.fillStyle = "#ff9a3c";
        c.fillRect(cx - 2, cy - 1, 5, 3);
        c.fillRect(cx - 1, cy - 2, 3, 5);
        c.fillStyle = scene.still || Math.floor(t / 700) % 3 ? "#ffe9a8" : "#ffd27a";
        c.fillRect(cx - 1, cy - 1, 3, 3);
        bright.push([cx - 2, cy - 2, 5, 5]);
        glows.push([cx, cy + 5, 24, "#ffb45a", k]);
      }
      const burns = isShopRoom(b.id) ? (open || (w.player.shop?.at === b.id && w.player.shop.up.tabela) ? 1 : 0.12) : b.gizli && !open ? 0.1 : open || b.venue || !hours || b.id === "eczane" ? 1 : 0.22;
      if (h.neon && !kesik) {
        c.globalAlpha = Math.min(1, dark * 2) * burns;
        c.drawImage(h.neon, hx, hy);
        if (h.sign && burns === 1) {
          const q = h.sign;
          bright.push([hx + q.x, hy + q.y, q.w, q.h]);
          glows.push([hx + q.x + q.w / 2, hy + q.y + q.h / 2 + 6, Math.max(44, q.w * 0.95), q.ink, Math.min(1, dark * 1.4)]);
          late.push(() => {
            // the tube's own haze
            c.globalCompositeOperation = "lighter";
            c.globalAlpha = 0.28 * dark;
            const p = pool(q.w * 0.8, q.ink);
            c.drawImage(p, Math.round(hx + q.x + q.w / 2 - p.width / 2), Math.round(hy + q.y + q.h / 2 - p.height / 2));
            c.globalCompositeOperation = "source-over";
            c.globalAlpha = 1;
          });
        }
      }
      c.globalAlpha = 1;
      for (const [x, y, ww, hh] of kesik ? [] : (h.parlak ?? [])) bright.push([hx + x, hy + y, ww, hh]);
      for (const [x, y, r, col] of kesik ? [] : (h.projektor ?? [])) glows.push([hx + x, hy + y, r, col, k * 0.85]);
    };
    for (const b of BACKDROP) {
      if (!seen(X(b.x0) - 14, Y(b.y0) - 20, (b.x1 - b.x0) * CW + 28, (b.y1 - b.y0) * CH + 34)) continue;
      const h = houseOf(b, true, season[3]);
      nodes.push({ d: b.y1 * CH, draw: () => {
        c.drawImage(h.cv, h.x - ix, h.y - iy);
        lamps(b, h, true);
      } });
    }
    for (const b of BUILDINGS) {
      // (a landmark is as tall as its picture)
      if (!HERE.look?.houses[b.id]?.anit && !seen(X(b.x0) - 14, Y(b.y0) - 20, (b.x1 - b.x0) * CW + 28, (b.y1 - b.y0) * CH + 34)) continue;
      const h = houseOf(b, false, season[3], w),
        a = b.venue ? cut[b.id] : 0;
      if (!seen(h.x - ix, h.y - iy, h.w, h.h)) continue;
      if (wet > 0 && dark > 0.12 && !kesik && !a && !h.neon) {
        // Narrow warm reflections under the lit windows of the upper row.
        const q = h.windows.find((pane) => pane.shop);
        if (q && (b.venue ? isOpenAt(b.id, now) : !!SHOP_HOURS[b.id] && now >= SHOP_HOURS[b.id][0] && now < SHOP_HOURS[b.id][1])) mirrors.push([h.x - ix + q.x + q.w / 2, Y(b.y1) + 2, Math.min(28, q.w), 33, "#f7ae74", wet * dark * 0.48]);
      }
      if (wet > 0 && dark > 0.12 && h.neon && h.sign && a < 0.5 && !kesik && !b.gizli) {
        const hours = SHOP_HOURS[b.id];
        if (isShopRoom(b.id) ? w.player.shop?.at === b.id && isOpenNow(w) : b.venue || !hours || b.id === "eczane" || (now >= hours[0] && now < hours[1])) mirrors.push([h.x - ix + h.sign.x + h.sign.w / 2, Y(b.y1) + 5, h.sign.w * 0.9, 62, h.sign.ink, wet * Math.min(1, dark * 1.8)]);
      }
      nodes.push({ d: b.y1 * CH, draw: () => {
        if (a >= 0.99) return;
        c.globalAlpha = 1 - a;
        c.drawImage(h.cv, h.x - ix, h.y - iy);
        c.globalAlpha = 1;
        if (a < 0.1) lamps(b, h, false);
        if (h.smoke && isOpenAt(b.id, now)) {
          for (let i = 0; i < 4; i++) {
            const u = (((t / 3600 + i / 4) % 1) + 1) % 1,
              r = 2 + Math.floor(u * 5);
            c.globalAlpha = 0.5 * (1 - u) * (1 - a);
            c.fillStyle = dark > 0.5 ? "#8f86b8" : "#ffffff";
            c.fillRect(h.x - ix + h.smoke[0] - r + Math.round(u * 16 + Math.sin(u * 8 + i) * 3), h.y - iy + h.smoke[1] - Math.round(u * 34) - r, r * 2, r * 2 - 1);
          }
          c.globalAlpha = 1;
        }
      } });
      // the mat at every door one can go in by
      const d = DOORS[b.id];
      if (d && !b.gizli && (!isHome(b.id) || homeOfTier(w.player.home.tier) === b.id)) {
        const side = !!styleOf(b.id).side,
          own = isHome(b.id),
          mine = isShopRoom(b.id) && w.player.shop?.at !== b.id,
          { key, title } = doorMat(HERE.id, own, mine),
          cv = pic(key, () => mat(title));
        nodes.push({ d: 0, draw: () => put(cv, side ? X(d[0]) + 7 : X(d[0] + 0.5) - (cv.width >> 1), side ? Y(d[1]) + 1 : Y(b.y1) + 2) });
      }
    }
    // the agent's papers beside the doors behind which something is for sale, or is the player's and to let
    if (!HERE.look) for (const id in DEEDS) {
      const q = DEEDS[id],
        word = w.player.props.some((x) => x.ask && DOOR_OF[x.id] === id) ? "KİRALIK" : FORSALE[id].some((k) => !w.player.props.some((x) => x.id === k)) ? "SATILIK" : "";
      if (!word || !seen(X(q.x) - 30, Y(q.y) - 40, 60, 40)) continue;
      const cv = pic(`kagit${word}`, () => plate(word, word === "SATILIK" ? "#c22a2a" : "#ffc93f", word === "SATILIK" ? "#fff2d0" : "#3a1f14")),
        side = !!styleOf(id).side;
      nodes.push({ d: (q.y - 0.7) * CH, draw: () => put(cv, X(q.x) - (cv.width >> 1) + (side ? 14 : 0), Y(q.y) - (side ? 12 : 27)) }); // (it hangs on the wall: whoever stands there stands before it)
    }
  }

  return { queue, clear: () => {
    houses.clear();
    for (const id in dressed) delete dressed[id];
  } };
}
