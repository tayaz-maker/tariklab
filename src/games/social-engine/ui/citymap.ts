// Daramcık from above: the little window in the corner and the big map that opens from it. The ground is painted once
// for each size; people, marks and the player go on top.
import type { World } from "../core/types.ts";
import { BUILDINGS, H, PROPS, SERVICES, T, W, homeOfTier, tileAt, venueAt, type Building } from "../world/map.ts";
import { STYLES } from "../render/buildings.ts";
import { TRAM_STOPS } from "../sim/tram.ts";
import { iconUrl } from "./icons.ts";
import { TURFS, colourOf, rivalDef } from "../world/turf.ts";
import { meetNow } from "../sim/garage.ts";
import { vardir } from "../sim/dis.ts";
import { gorusNow, iceride, kapi } from "../sim/gorus.ts";
import { genitive } from "../core/suffix.ts";
import { minuteOf } from "../core/time.ts";

/** `goal`: the next thing to do, marked with an arrow rather than a ring. */
export type Mark = { x: number; y: number; col: string; goal?: boolean; /** A small picture in a frame instead of a ring: a friend's face, one's own scooter. */ pic?: HTMLCanvasElement };
const COL = { sea: "#2380d8", deep: "#4aa4ea", yard: "#5f9a5a", cobble: "#e0c79a", road: "#6a5f94", alley: "#8f80b4", plaza: "#e6b880", quay: "#a4b8e4", pier: "#c4864a", grass: "#5cc052", bridge: "#d8c6a0", tea: "#d8704a", rail: "#e8e4fa" };
const MARGIN = 6;
const TOP = 1; // the hills behind the street hold nothing to walk to

function paint(k: number): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = (W + MARGIN * 2) * k;
  cv.height = (H + TOP + MARGIN) * k;
  const c = cv.getContext("2d")!;
  const box = (x0: number, y0: number, x1: number, y1: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(Math.round((x0 + MARGIN) * k), Math.round((y0 + TOP) * k), Math.round((x1 - x0) * k), Math.round((y1 - y0) * k));
  };
  box(-MARGIN, -MARGIN, W + MARGIN, H + MARGIN, COL.sea);
  for (let y = 28; y < H + MARGIN; y += 3) for (let x = -MARGIN; x < W + MARGIN; x += 7) box(x + ((y * 5) % 7), y, x + ((y * 5) % 7) + 2, y + 0.4, COL.deep);
  box(-MARGIN, -MARGIN, 45, 27, COL.yard);
  box(48, -MARGIN, W + MARGIN, 27, COL.yard);
  const cols: Record<number, string> = { [T.COBBLE]: COL.cobble, [T.ALLEY]: COL.alley, [T.PLAZA]: COL.plaza, [T.QUAY]: COL.quay, [T.PIER]: COL.pier, [T.GRASS]: COL.grass, [T.BRIDGE]: COL.bridge };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const t = tileAt(x, y);
      if (cols[t]) box(x, y, x + 1, y + 1, x >= 9 && x < 16 && y >= 13 && y < 23 && t === T.PLAZA ? COL.tea : cols[t]);
    }
  box(8, 10, 45, 12, COL.road);
  box(51, 10, W, 12, COL.road);
  box(8, 10.85, W, 11.15, COL.rail);
  for (const b of BUILDINGS) {
    const st = STYLES[b.id];
    box(b.x0, b.y0, b.x1, b.y1, "#130b1b");
    box(b.x0 + 0.25, b.y0 + 0.25, b.x1 - 0.25, b.y1 - 0.25, st.top);
    box(b.x0 + 0.25, b.y1 - 1.4, b.x1 - 0.25, b.y1 - 0.25, st.wall);
  }
  for (const p of PROPS) {
    if (p.k === "tree") {
      box(Math.floor(p.x) - 0.25, Math.floor(p.y) - 0.25, Math.floor(p.x) + 1.25, Math.floor(p.y) + 1.25, "#2d6b3c");
      box(Math.floor(p.x), Math.floor(p.y) - 0.1, Math.floor(p.x) + 0.8, Math.floor(p.y) + 0.7, "#6fc46a");
    } else if (p.k === "statue") box(Math.floor(p.x), Math.floor(p.y), Math.floor(p.x) + 1, Math.floor(p.y) + 1, "#d8d2e8");
  }
  return cv;
}

const bases = new Map<number, HTMLCanvasElement>();
const base = (k: number): HTMLCanvasElement => {
  let b = bases.get(k);
  if (!b) bases.set(k, (b = paint(k)));
  return b;
};

function dots(c: CanvasRenderingContext2D, w: World, marks: Mark[], k: number, at: (x: number, y: number) => [number, number], now: number): void {
  const sq = (x: number, y: number, r: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(Math.round(x - r), Math.round(y - r), Math.round(r * 2), Math.round(r * 2));
  };
  const s = Math.max(1, k / 5);
  for (const st of TRAM_STOPS) {
    const [X, Y] = at(st.x, 9.6);
    sq(X, Y, 2.4 * s, "#130b1b");
    sq(X, Y, 1.5 * s, "#ff4fa3");
  }
  for (const n of w.npcs) {
    if (n.hidden || venueAt(n.x, n.y)) continue;
    const [X, Y] = at(n.x, n.y);
    sq(X, Y, 1.9 * s, "#130b1b");
    sq(X, Y, 1.1 * s, w.player.met[n.id] ? "#7dffb0" : "#fff2d0");
  }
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
  if (!cw || !ch) return;
  if (cv.width !== cw || cv.height !== ch) {
    cv.width = cw;
    cv.height = ch;
  }
  const k = Math.max(3, Math.round((cv.clientWidth < 180 ? 4 : 5) * dpr)),
    b = base(k),
    c = cv.getContext("2d")!,
    sx = Math.round(Math.max(0, Math.min(b.width - cw, (w.player.x + MARGIN) * k - cw / 2))),
    sy = Math.round(Math.max(0, Math.min(b.height - ch, (w.player.y + TOP) * k - ch / 2)));
  c.imageSmoothingEnabled = false;
  c.drawImage(b, sx, sy, cw, ch, 0, 0, cw, ch);
  // a mark outside the window waits at its edge
  const inside = marks.map((m) => ({ ...m, x: Math.max((sx + 7) / k - MARGIN, Math.min((sx + cw - 7) / k - MARGIN, m.x)), y: Math.max((sy + 7) / k - TOP, Math.min((sy + ch - 7) / k - TOP, m.y)) }));
  wash(c, w, (x, y) => [(x + MARGIN) * k - sx, (y + TOP) * k - sy], Math.max(1, Math.round(k / 4)), 0.55);
  dots(c, w, inside, k, (x, y) => [(x + MARGIN) * k - sx, (y + TOP) * k - sy], now);
}

/** The four quarters in their holders' colours: a wash over the ground, stronger the firmer it is held, and a line where one ends. */
const AREA: Record<string, [number, number, number, number]> = { carsi: [0, 2, 48, 20], rihtim: [0, 20, 48, 27], degirmen: [48, 2, 83, 27], selvili: [83, 2, 120, 27] };
function wash(c: CanvasRenderingContext2D, w: World, at: (x: number, y: number) => [number, number], line: number, deep = 1): void {
  for (const t of TURFS) {
    const s = w.turf[t.id],
      col = colourOf(s.who);
    if (!col) continue;
    const [x0, y0, x1, y1] = AREA[t.id],
      [ax, ay] = at(x0, y0),
      [bx, by] = at(x1, y1);
    c.globalAlpha = (0.1 + s.grip / 420) * deep;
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

/** The whole district with its names. Returns how many CSS pixels a cell takes. */
export function drawCity(cv: HTMLCanvasElement, w: World, marks: Mark[], k: number, now: number): void {
  const dpr = Math.min(2, window.devicePixelRatio || 1),
    b = base(k * dpr),
    c = cv.getContext("2d")!;
  cv.width = b.width;
  cv.height = b.height;
  cv.style.width = `${b.width / dpr}px`;
  cv.style.height = `${b.height / dpr}px`;
  c.imageSmoothingEnabled = false;
  c.drawImage(b, 0, 0);
  const at = (x: number, y: number): [number, number] => [(x + MARGIN) * k * dpr, (y + TOP) * k * dpr];
  wash(c, w, at, Math.max(2, Math.round((k * dpr) / 5)));
  c.textAlign = "center";
  c.textBaseline = "middle";
  const own = homeOfTier(w.player.home.tier);
  const tag = (x: number, y: number, text: string, bg: string, fg: string, size = 11) => {
    c.font = `800 ${size * dpr}px system-ui, sans-serif`;
    const [X, Y] = at(x, y),
      tw = c.measureText(text).width + 8 * dpr;
    c.fillStyle = "#130b1b";
    c.fillRect(X - tw / 2 - dpr, Y - (size * 0.72 + 1) * dpr, tw + 2 * dpr, (size * 1.44 + 2) * dpr);
    c.fillStyle = bg;
    c.fillRect(X - tw / 2, Y - size * 0.72 * dpr, tw, size * 1.44 * dpr);
    c.fillStyle = fg;
    c.fillText(text, X, Y + 0.5 * dpr);
  };
  BUILDINGS.forEach((bl: Building, i) => tag((bl.x0 + bl.x1) / 2, bl.y0 + (bl.y1 - bl.y0) * (i % 2 ? 0.62 : 0.3), bl.id === own ? `Evin` : SHORT[bl.id], bl.id === own ? "#ffc93f" : "#2b1d52", bl.id === own ? "#2a1604" : "#f6efff"));
  for (const [x, y, t] of [[25, 21.5, "İskele Meydanı"], [12.3, 18.2, "Çay Bahçesi"], [65.5, 17, "Park"], [96, 21.2, "Pazaryeri"], [112, 18, "Halı Saha"], [25, 31.5, "İskele"], [30, 11.9, "Çarşı Sokağı"], [70, 11.9, "Değirmen Caddesi"], [100, 11.9, "Pazar Caddesi"], [60, 25.6, "Rıhtım"],
    [43.6, 6, "Sokkum|Sokak"], [49.6, 6, "Amvere|Çıkmazı"], [118.6, 17.6, "Amcıklı|Yokuşu"], [53.3, 21.6, "Amısulu|Parkı"], [111, 23.4, "Amağacı"], [99, 34, "Kangele"], [117.4, 31, "Sikkale"], [41, 15.4, "Amgülü"], [11, 24.6, "Ampınar"], [118.4, 22.4, "Amıvar"]] as [number, number, string][]) t.split("|").forEach((line, i, l) => {
    // the later names are the smaller ones, and stand in two lines where the lane is narrow
    const size = l.length > 1 || /^(Am|Kan|Sik)/.test(line) ? 10 : 11;
    c.font = `800 ${size * dpr}px system-ui, sans-serif`;
    const [X, Y0] = at(x, y),
      Y = Y0 + (i - (l.length - 1) / 2) * 11 * dpr;
    c.lineWidth = 3 * dpr;
    c.strokeStyle = "rgba(19,11,27,0.85)";
    c.strokeText(line, X, Y);
    c.fillStyle = size === 10 ? "#ffe9a8" : "#ffffff";
    c.fillText(line, X, Y);
  });
  for (const t of TURFS) {
    const s = w.turf[t.id];
    tag(t.corner[0], t.corner[1] + 1.5, `${t.name}: ${s.who === "sen" ? "senin" : s.who ? rivalDef(s.who).name : "sahipsiz"}${s.who ? ` %${Math.round(s.grip)}` : ""}`, s.who ? colourOf(s.who) : "#cfc4ec", s.who === "keten" ? "#ffffff" : "#1a0f2c", 11);
  }
  dots(c, w, marks, k * dpr, at, now);
}
/** Which cell of the big map a point on it is. */
export function cityAt(cv: HTMLCanvasElement, clientX: number, clientY: number, k: number): [number, number] {
  const r = cv.getBoundingClientRect();
  return [(clientX - r.left) / k - MARGIN, (clientY - r.top) / k - TOP];
}
export const cityX = (x: number, k: number): number => (x + MARGIN) * k;

export type Place = { id: string; name: string; icon: string; x: number; y: number; act?: boolean };
/** Where the player can ask to be walked to. */
export function places(w: World): Place[] {
  const door = (id: string): [number, number] => {
    const b = BUILDINGS.find((q) => q.id === id)!;
    return [b.door!.in[0] + 0.5, b.door!.in[1] + 0.5];
  };
  const svc = (id: string): [number, number] => {
    const near = SERVICES.filter((s) => s.id === id).sort((a, b) => Math.abs(a.x - w.player.x) - Math.abs(b.x - w.player.x))[0];
    return [near.x, near.y];
  };
  const v = (id: string, name: string, icon: string): Place => ({ id, name, icon, x: door(id)[0], y: door(id)[1] });
  const s = (id: string, name: string, icon: string): Place => ({ id, name, icon, x: svc(id)[0], y: svc(id)[1], act: true });
  return [
    { ...v(homeOfTier(w.player.home.tier), "Evin", "hayat") },
    v("cay", "Çay ocağı", "saat"),
    v("bakkal", "Bakkal", "cep"),
    v("lokanta", "Lokanta", "pisir"),
    v("firin", "Has Fırın", "tokluk"),
    { id: "balik", name: "Balıkçı", icon: "olta", x: 29.5, y: 10.5 },
    { id: "simit", name: "Simitçi", icon: "tokluk", x: 20.5, y: 23.3 },
    { id: "olta", name: "Olta yeri", icon: "olta", x: 20.5, y: 26.4 },
    ...TURFS.map((t): Place => ({ id: `kose-${t.id}`, name: `${t.name} köşesi`, icon: "tayfa", x: t.corner[0], y: t.corner[1], act: true })),
    s("tramvay", "Tramvay durağı", "bin"),
    s("atm", "ATM", "atm"),
    s("kiralik", "Kiralık scooter", "arac"),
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
    s("muhtar", "Muhtarlık", "haber"),
    s("ibadet", "Cami", "yildiz"),
    s("halisaha", "Halı saha", "hedef"),
    s("karakol", "Karakol", "kisi"),
    { id: "pazar", name: "Pazaryeri", icon: "cep", x: 94.5, y: 17.5 },
    { id: "iskele", name: "İskele", icon: "git", x: 25.5, y: 29.5 },
  ];
}
export const placeIcon = (p: Place): string => `<img class="ico" alt="" src="${iconUrl(p.icon)}" />`;
