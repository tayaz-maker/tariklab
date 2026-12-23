// Pictures that leave the game: one card of the finished campaign, and its whole
// century as a short film (GIF). The page loads this file only when somebody asks
// for a picture, and the encoder only for the film. Everything is drawn here, on
// the player's own device; nothing is sent anywhere.
import { t, num } from "./i18n.js";
import { portraitSVG } from "./portrait.js";
import { crestSVG } from "./tamga.js";
import { iconPath } from "./icons.js";
import { PLAYER, NEEDED_VOTES, bestSkill, ilsOf, isCapital, land, landRow, ownersIn, person } from "./state.js";
import { endWords, reignsOf } from "./sheets.js";
import { epithetName } from "./describe.js";

export const CARD = { w: 1080, h: 1350 };
/** The film shrinks until it fits: some message apps refuse anything bigger. */
export const FILM_SIZES = [
  [480, 600],
  [400, 500],
  [320, 400],
];
export const FILM_LIMIT = 2_000_000;
/** A story told in free play can be centuries long; the film never has more pictures than this. */
const MOST_YEARS = 120;
export const ADDRESS = "tariklab.com/oyna/hanedanian";

const HEAD = "Alegreya, Georgia, serif",
  TEXT = '"Alegreya Sans", "Segoe UI", sans-serif',
  FELT = "#17211c",
  PAPER = "#f1e6ca",
  PAPER2 = "#e6d7b2",
  INK = "#21170d",
  INK2 = "#5d4a33",
  CREAM = "#f4e9cf",
  CREAM2 = "#c8bd9f",
  MADDER = "#a02d25",
  SAFFRON = "#e2ad33";

/* ---- small tools ---- */
const canvasOf = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.round(w), height: Math.round(h) });
/** Lets the page breathe when a long job has held it for a while; goes on in a hidden tab too. */
let held = 0;
async function breath() {
  if (performance.now() - held < 24) return;
  await new Promise((done) => {
    const late = setTimeout(done, 120);
    requestAnimationFrame(() => setTimeout(() => (clearTimeout(late), done()), 0));
  });
  held = performance.now();
}
async function pictureOf(svg) {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.includes("xmlns=") ? svg : svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '))}`;
  await image.decode();
  return image;
}
/** The woven band of the game, as a pattern of the given height. */
async function kilimOf(ctx, h) {
  const url = getComputedStyle(document.documentElement).getPropertyValue("--kilim").match(/url\("?(data:[^"]+)"?\)/)?.[1];
  if (!url) return MADDER;
  const image = new Image();
  image.src = url;
  await image.decode();
  const tile = canvasOf((44 / 12) * h, h);
  tile.getContext("2d").drawImage(image, 0, 0, tile.width, tile.height);
  return ctx.createPattern(tile, "repeat");
}
async function fonts() {
  await Promise.all([`900 40px ${HEAD}`, `800 40px ${HEAD}`, `500 16px ${TEXT}`, `700 16px ${TEXT}`, `800 16px ${TEXT}`].map((font) => document.fonts.load(font, "AĞİŞğışźł 0123")));
}
/** Writes one line, smaller if it would not fit; returns its width. */
function write(ctx, text, x, y, { size, weight = 800, family = TEXT, color = INK, align = "left", room = Infinity, spacing = 0 }) {
  let px = size;
  const set = () => {
    ctx.font = `${weight} ${px}px ${family}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${spacing * px}px`;
  };
  set();
  while (ctx.measureText(text).width > room && px > 7) {
    px -= 0.5;
    set();
  }
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  const width = ctx.measureText(text).width;
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  return width;
}
/** Breaks a sentence into lines that fit, about equally long: no last word stands alone. */
function lines(ctx, text, room, font) {
  ctx.font = font;
  const cut = (width) => {
    const out = [];
    let line = "";
    for (const word of text.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > width) {
        out.push(line);
        line = word;
      } else line = next;
    }
    return [...out, line];
  };
  let best = cut(room);
  for (let width = room - 6; best.length > 1 && width > room / 2; width -= 6) {
    const next = cut(width);
    if (next.length > best.length) break;
    best = next;
  }
  return best;
}
function sign(ctx, name, x, y, size, color, width = 2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.stroke(new Path2D(iconPath(name)));
  ctx.restore();
}
const portrait = (s, p, age, size) => portraitSVG(p, { age: Math.max(0, age), rank: "ruler", fine: bestSkill(s, p), color: s.houses[PLAYER].color, size, uid: `share${p.id}-${age}` });

/* ---- the country ---- */
/** What the map needs to know, for any row of owners. Forts are left out: only the borders of a year are on record. */
function viewOf(s, owners, { forts = false } = {}) {
  const places = land(s);
  return {
    houses: Object.fromEntries(Object.values(s.houses).map((h) => [h.id, { name: h.name, color: h.color, tamga: h.tamga, player: h.id === PLAYER }])),
    ils: s.ils.map((il, i) => ({ name: places[i].name, owner: owners[i], fort: forts ? il.fort : 0, capital: !!owners[i] && s.houses[owners[i]].capital === i && (!forts || isCapital(s, il)), unrest: false, badge: null })),
  };
}

/* ---- the card ---- */
/** The end of the campaign on one sheet, 1080 by 1350 points. */
export async function makeCard(s, map) {
  await fonts();
  const { w: W, h: H } = CARD,
    sheet = canvasOf(W, H),
    ctx = sheet.getContext("2d"),
    own = s.houses[PLAYER],
    words = endWords(s);
  ctx.scale(2, 2);
  const w = W / 2,
    h = H / 2,
    kilim = await kilimOf(ctx, 9),
    band = (y) => {
      ctx.save();
      ctx.translate(0, y);
      ctx.fillStyle = kilim;
      ctx.fillRect(0, 0, w, 9);
      ctx.restore();
    };
  const top = 72,
    mapHeight = 356,
    low = top + 9 + mapHeight,
    year = s.result.year;

  // The country as it stands at the end.
  const still = map.sheet(w, mapHeight, 2);
  still.show(viewOf(s, s.ils.map((il) => il.owner), { forts: true }));
  ctx.drawImage(still.canvas, 0, top + 9, w, mapHeight);

  // The house, how long its story was and how far it came.
  ctx.fillStyle = FELT;
  ctx.fillRect(0, 0, w, top);
  ctx.drawImage(await pictureOf(crestSVG(own, 132)), 20, 10, 44, (44 * 40) / 34);
  const score = t("share.score", { votes: s.result.votes, ils: ilsOf(s, PLAYER).length }),
    right = Math.max(
      write(ctx, t("end.turning", { year }), w - 22, 37, { size: 28, weight: 900, family: HEAD, color: SAFFRON, align: "right" }),
      write(ctx, score, w - 22, 56, { size: 15, weight: 500, color: CREAM2, align: "right" }),
    );
  write(ctx, own.name, 77, 37, { size: 31, family: HEAD, color: CREAM, room: w - 77 - 44 - right });
  write(ctx, t("share.filmTitle"), 77, 56, { size: 15, weight: 500, color: CREAM2, room: w - 77 - 44 - right });
  band(top);

  // What became of it.
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, low, w, h - low);
  band(low);
  const wide = write(ctx, words.title, 22, low + 51, { size: 40, weight: 900, family: HEAD, color: words.win ? MADDER : INK, room: w - 80 });
  if (words.win) sign(ctx, "heir", 30 + wide, low + 22, 32, "#b9811a", 2.4);
  const told = lines(ctx, words.line, w - 44, `500 17px ${TEXT}`).slice(0, 2);
  told.forEach((line, i) => write(ctx, line, 22, low + 74 + i * 20, { size: 17, weight: 500, room: w - 44 }));

  // Everybody who led the house, one after the other.
  const all = reignsOf(s),
    row = all.length > 8 ? [all[0], null, ...all.slice(-6)] : all,
    column = Math.min(104, (w - 24) / row.length),
    size = Math.min(56, column - 9),
    y = low + 74 + told.length * 20 - 5;
  for (const [i, reign] of row.entries()) {
    const x = 12 + i * column + (column - size) / 2,
      middle = x + size / 2;
    if (!reign) {
      write(ctx, "…", middle, y + size * 0.75, { size: 26, color: INK2, align: "center" });
      continue;
    }
    const { p, from, to } = reign;
    ctx.drawImage(await pictureOf(portrait(s, p, to - p.born, size * 4)), x, y, size, size * 1.22);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x, y, size, size * 1.22);
    // A byname that would have to be tiny is left out.
    ctx.font = `800 11px ${TEXT}`;
    const full = p.epithet ? epithetName(p) : p.name;
    write(ctx, ctx.measureText(full).width > column - 5 ? p.name : full, middle, y + size * 1.22 + 14, { size: 13, align: "center", room: column - 5 });
    write(ctx, `${from}–${to}`, middle, y + size * 1.22 + 26.5, { size: 11.5, weight: 500, color: INK2, align: "center" });
  }

  // Where to try it: the same code gives the same country.
  ctx.fillStyle = FELT;
  ctx.fillRect(0, h - 30, w, 30);
  const address = write(ctx, ADDRESS, w - 22, h - 10, { size: 15, weight: 800, color: SAFFRON, align: "right" });
  write(ctx, t("share.try", { code: s.seed }), 22, h - 10, { size: 15, weight: 500, color: CREAM, room: w - 60 - address });
  return new Promise((done, fail) => sheet.toBlob((blob) => (blob ? done(blob) : fail(new Error("card"))), "image/png"));
}

/* ---- the film ---- */
/** The years on record: owners, ruler, votes. Saves from before the record started know only their last years. */
export function filmYears(s) {
  const last = s.result.year,
    rows = s.history.filter((h) => h.o && h.y <= last).map((h) => ({ year: h.y, row: h.o, ruler: h.r, votes: h.v?.[PLAYER] || 0 }));
  const end = { year: last, row: landRow(s), ruler: s.houses[PLAYER].ruler || rows[rows.length - 1]?.ruler || null, votes: s.result.votes };
  if (rows.length && rows[rows.length - 1].year === last) rows[rows.length - 1] = end;
  else rows.push(end);
  if (rows.length <= MOST_YEARS) return rows;
  return Array.from({ length: MOST_YEARS }, (_, i) => rows[Math.round((i * (rows.length - 1)) / (MOST_YEARS - 1))]);
}

/** Draws any year of the film; the parts that did not change keep their points, so they cost nothing in the file. */
async function filmStage(s, map, [w, h]) {
  await fonts();
  const own = s.houses[PLAYER],
    sheet = canvasOf(w, h),
    ctx = sheet.getContext("2d", { willReadFrequently: true }),
    k = w / 480,
    W = 480,
    H = 600,
    head = 46,
    stripTop = 472,
    still = map.sheet(w, Math.round((stripTop - head) * k), 1),
    words = endWords(s),
    faces = new Map();
  const kilim = await kilimOf(ctx, 8),
    crest = await pictureOf(crestSVG(own, 96));
  const band = (y) => {
    ctx.save();
    ctx.translate(0, y);
    ctx.fillStyle = kilim;
    ctx.fillRect(0, 0, W, 8);
    ctx.restore();
  };
  const faceAt = async (id, year) => {
    const p = person(s, id);
    if (!p) return null;
    // A ruler grows old in steps of four years.
    const age = Math.max(0, Math.round((year - p.born) / 4) * 4),
      key = `${id}|${age}`;
    if (!faces.has(key)) {
      const small = canvasOf(80 * k, 97.6 * k);
      small.getContext("2d").drawImage(await pictureOf(portrait(s, p, age, 176)), 0, 0, small.width, small.height);
      faces.set(key, small);
    }
    return faces.get(key);
  };
  let drawn = "";
  const country = (row, fresh = []) => {
    const y = Math.round(head * k);
    if (drawn !== row) still.show(viewOf(s, ownersIn(s, row)));
    drawn = row;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(still.canvas, 0, y);
    if (fresh.length) still.light(ctx, fresh, y);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    band(head);
    band(stripTop);
  };
  const strip = async ({ year, ruler, votes }) => {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, stripTop + 8, W, H - stripTop - 8);
    const face = await faceAt(ruler, year),
      p = person(s, ruler),
      left = 112;
    if (face) ctx.drawImage(face, 16, stripTop + 18, 80, 97.6);
    write(ctx, t("end.turning", { year }), left, stripTop + 54, { size: 41, weight: 900, family: HEAD, color: MADDER });
    if (p) write(ctx, p.epithet && p.died && year >= p.died ? epithetName(p) : p.name, left, stripTop + 82, { size: 24, color: INK, room: W - left - 20 });
    // Votes fill the bar towards the crown.
    const x = left,
      y = stripTop + 97,
      wide = W - left - 52,
      full = Math.min(1, votes / NEEDED_VOTES);
    ctx.fillStyle = PAPER2;
    ctx.fillRect(x, y, wide, 12);
    ctx.fillStyle = own.color;
    ctx.fillRect(x, y, wide * full, 12);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, wide, 12);
    sign(ctx, "heir", x + wide + 7, y - 9, 26, full >= 1 ? MADDER : INK2, 2.2);
  };
  const ending = async () => {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, stripTop + 8, W, H - stripTop - 8);
    const face = await faceAt(words.ruler?.id, s.result.year);
    if (face) ctx.drawImage(face, 16, stripTop + 18, 80, 97.6);
    write(ctx, words.title, 112, stripTop + 54, { size: 38, weight: 900, family: HEAD, color: words.win ? MADDER : INK, room: W - 128 });
    write(ctx, t("share.sum", { house: own.name, year: num(s.result.year) }), 112, stripTop + 80, { size: 20, weight: 700, color: INK, room: W - 128 });
    write(ctx, ADDRESS, 112, stripTop + 106, { size: 18, weight: 800, color: MADDER, room: W - 128 });
  };
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = FELT;
  ctx.fillRect(0, 0, W, head);
  ctx.drawImage(crest, 13, 5, 30, (30 * 40) / 34);
  const name = write(ctx, own.name, W - 14, 31, { size: 21, weight: 800, color: SAFFRON, align: "right", room: 170 });
  write(ctx, t("share.filmTitle"), 54, 31, { size: 23, family: HEAD, color: CREAM, room: W - 54 - 30 - name });
  return { ctx, w, h, low: Math.round(stripTop * k), country, strip, ending };
}

/** Turns points into places on the palette. Every shade is looked up once for the whole film. */
function matcher(palette) {
  const known = new Int16Array(65536).fill(-1);
  return (point) => {
    const r = point & 255,
      g = (point >> 8) & 255,
      b = (point >> 16) & 255,
      key = ((r & 248) << 8) | ((g & 252) << 3) | (b >> 3);
    if (known[key] >= 0) return known[key];
    let best = 0,
      near = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const [x, y, z] = palette[i],
        far = (x - r) ** 2 + (y - g) ** 2 + (z - b) ** 2;
      if (far < near) {
        near = far;
        best = i;
      }
    }
    return (known[key] = best);
  };
}

/**
 * The film: every year one picture. step(0..1) reports how far it is; signal stops it.
 * Returns { blob, w, h, frames }.
 */
export async function makeFilm(s, map, { step = () => {}, signal = null, sizes = FILM_SIZES, limit = FILM_LIMIT } = {}) {
  const { GIFEncoder, quantize } = await import("./gifenc-1.0.3.esm.js"),
    years = filmYears(s),
    rest = async () => {
      await breath();
      if (signal?.aborted) throw new DOMException("stopped", "AbortError");
    };
  for (const [round, size] of sizes.entries()) {
    const stage = await filmStage(s, map, size),
      { ctx, w, h, low } = stage,
      points = (y = 0) => new Uint32Array(ctx.getImageData(0, y, w, h - y).data.buffer);
    await rest();

    // One palette for the whole film, taken from its beginning, middle and end; the last place stays free for "see-through".
    const samples = [];
    for (const row of [years[0], years[years.length >> 1], years[years.length - 1]]) {
      stage.country(row.row);
      await stage.strip(row);
      points().forEach((point, i) => i % 3 || samples.push(point));
      await rest();
    }
    const palette = quantize(new Uint8Array(new Uint32Array(samples).buffer), 255, { format: "rgb565" }),
      match = matcher(palette),
      clear = 255,
      gif = GIFEncoder(),
      shown = new Uint8Array(w * h),
      out = new Uint8Array(w * h);
    while (palette.length < 256) palette.push([0, 0, 0]);
    let first = true;
    /** Adds the sheet as it is now, from line y down. What stayed the same is written as see-through and costs almost nothing. */
    const shoot = (delay, y = 0) => {
      out.fill(clear);
      const now = points(y);
      for (let i = 0, at = y * w; i < now.length; i++, at++) {
        const place = match(now[i]);
        if (first || shown[at] !== place) shown[at] = out[at] = place;
      }
      gif.writeFrame(out, w, h, { palette: first ? palette : null, delay, repeat: 0, dispose: 1, transparent: !first, transparentIndex: clear });
      first = false;
    };

    const pace = Math.max(100, Math.min(240, Math.round(11000 / years.length / 10) * 10));
    let last = null,
      lit = false;
    for (const [i, row] of years.entries()) {
      // A province that changed hands lights up for the year it did.
      const fresh = last === null ? [] : [...row.row].flatMap((mark, il) => (mark === last[il] ? [] : [il])),
        moved = last === null || fresh.length > 0 || lit;
      if (moved) stage.country(row.row, fresh);
      lit = fresh.length > 0;
      last = row.row;
      await stage.strip(row);
      shoot(i === 0 ? 900 : pace, moved ? 0 : low);
      step((i + 1) / (years.length + 1));
      if (gif.bytesView().length > limit && round < sizes.length - 1) break;
      await rest();
    }
    if (lit) stage.country(last);
    await stage.ending();
    shoot(3400);
    gif.finish();
    if (gif.bytesView().length <= limit || round === sizes.length - 1) return { blob: new Blob([gif.bytes()], { type: "image/gif" }), w, h, frames: years.length + 1 };
  }
}

/** The words that travel with the picture. */
export function shareText(s) {
  const words = endWords(s);
  return `${words.title} ${words.line}\n${t("share.try", { code: s.seed })}\n${new URL("/oyna/hanedanian", location.origin)}`;
}
