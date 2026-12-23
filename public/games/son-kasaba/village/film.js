// "24 ayda köyüm": the whole campaign as a short film. Every month is painted again from
// the page the save kept of it, at dusk, when a lit window means that somebody is home.
// Everything happens on the player's own device; nothing is sent anywhere.
import { ENDINGS } from "../data.js";
import { escapeHtml as h } from "../../next-wave/shared/runtime.js";
import { readPage, sceneOf } from "./album.js";
import { mover } from "./homes.js";
import { ground, mainRoad } from "./plan.js";
import { paintVillage, viewFor } from "./picture.js";
import { boardsFor, count, filmTitle, monthName, nameOf, newsKnown, pageNews, reader, say, upper, PEOPLE, PLATE } from "./words.js";

/** The film shrinks until it fits: some message apps refuse anything bigger. */
export const FILM_SIZES = [
  [480, 600],
  [400, 500],
  [320, 400],
];
export const FILM_LIMIT = 3_000_000;
export const ADDRESS = "tariklab.com/oyna/son-koy-manager";
const FONT = '"Overpass", "Segoe UI", sans-serif',
  SIGN = "#1f61b6",
  LAMP = "#ffd27c";

/* ---- what the film tells ---- */
/** Each season has one look here, so that what changes from month to month is the village. */
const LOOKS = [2, 5, 8, 11];
export const lookOf = (month) => LOOKS[Math.floor(((month - 1) % 12) / 3)];
/** How much a month's news is worth a longer look. */
const WORTH = { signed: 9, teacher: 9, gone: 8, back: 7, stage: 6, closed: 6, opened: 6, breakdown: 5, festival: 4, event: 3, road: 3, repaired: 2, unanswered: 2 };
const MOST_NEWS = 7;
const PACE = { title: 1500, blend: 90, month: 280, news: 900, end: 4200 };

/** The shots of the film, in order: the title, every month on record, the end. */
export function filmPlan(s) {
  const pages = s.album,
    people = pages.map((p) => readPage(p.r).population),
    ranked = pages
      .map((p, i) => ({ i, worth: i && newsKnown(p.h) ? WORTH[p.h.split(":")[0]] || 1 : 0 }))
      .filter((x) => x.worth > 1)
      .sort((a, b) => b.worth - a.worth || a.i - b.i),
    told = [];
  for (const { i } of ranked) if (told.length < MOST_NEWS && told.every((j) => Math.abs(i - j) > 1)) told.push(i);
  const last = pages.length - 1,
    months = pages[last].m - pages[0].m;
  return {
    months,
    start: people[0],
    now: people[last],
    people,
    shots: [
      { kind: "title", upTo: 0, month: pages[0].m + 1, delay: PACE.title },
      ...pages.slice(1).map((p, k) => {
        const i = k + 1,
          news = told.includes(i) ? p.h : "";
        return { kind: "month", upTo: i, month: p.m, news, delay: news ? PACE.news : PACE.month };
      }),
      { kind: "end", upTo: last, month: pages[last].m + 1, delay: PACE.end },
    ],
  };
}
/** What became of us, in one line. */
export function filmEnd({ start, now }, lang = reader()) {
  const n = { a: count(start, lang), b: count(now, lang) };
  return say(
    now < start
      ? ["{a} kişiydik, {b} kişi kaldık.", "There were {a} of us. {b} are left.", "Było nas {a}. Zostało {b}."]
      : now > start
        ? ["{a} kişiydik, {b} kişi olduk.", "There were {a} of us. Now we are {b}.", "Było nas {a}. Teraz jest nas {b}."]
        : ["{a} kişiydik, hâlâ {b} kişiyiz.", "There were {a} of us. There still are.", "Było nas {a}. I tyle samo zostało."],
    n,
    lang,
  );
}

/* ---- small tools ---- */
const canvasOf = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.round(w), height: Math.round(h) });
/** Lets the page breathe when a long job has held it for a while; goes on in a hidden tab too. */
let held = 0;
async function breath() {
  if (performance.now() - held < 20) return;
  await new Promise((done) => {
    const late = setTimeout(done, 120);
    requestAnimationFrame(() => setTimeout(() => (clearTimeout(late), done()), 0));
  });
  held = performance.now();
}
/** Writes one line, smaller if it would not fit; returns its width. */
function write(ctx, text, x, y, { size, weight = 800, color = "#fff", align = "left", room = Infinity, shade = 0 }) {
  let px = size;
  const set = () => (ctx.font = `${weight} ${px}px ${FONT}`);
  set();
  while (ctx.measureText(text).width > room && px > 8) {
    px -= 0.5;
    set();
  }
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  if (shade) {
    ctx.fillStyle = `rgba(16,16,44,${shade})`;
    ctx.fillText(text, x + size * 0.045, y + size * 0.055);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  return ctx.measureText(text).width;
}
function lines(ctx, text, room, font) {
  ctx.font = font;
  const out = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > room) {
      out.push(line);
      line = word;
    } else line = next;
  }
  return [...out, line];
}
function plank(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/* ---- one picture ---- */
const W = 480,
  H = 600;
/** The wide road sign at the bottom: the name, how many we are, and how it went. */
function drawSign(ctx, { name, people, start, months, upTo, first, end }) {
  const [x, y, w, tall] = [14, 486, W - 28, 94];
  ctx.fillStyle = "#8d979c";
  ctx.fillRect(x + 62, y + tall - 2, 9, H - y - tall + 2);
  ctx.fillRect(x + w - 71, y + tall - 2, 9, H - y - tall + 2);
  ctx.fillStyle = end === "ghost" ? "#4f6679" : SIGN;
  plank(ctx, x, y, w, tall, 9);
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3;
  plank(ctx, x + 4.5, y + 4.5, w - 9, tall - 9, 6);
  ctx.stroke();
  const left = x + 20,
    room = 178;
  if (end === "sold") write(ctx, say(["ŞİRKET ARAZİSİ", "COMPANY LAND", "TEREN FIRMY"]), left, y + 25, { size: 14, weight: 900, color: LAMP, room });
  write(ctx, upper(name), left, y + (end === "sold" ? 50 : 44), { size: end === "sold" ? 24 : 32, weight: 800, room });
  const now = people[upTo];
  write(ctx, `${say(PEOPLE)} ${count(now)}`, left, y + 76, { size: 23, weight: 700, room });
  // The line of people, month after month.
  const [gx, gy, gw, gh] = [x + 222, y + 18, w - 246, tall - 36],
    most = Math.max(...people) + 20,
    least = Math.min(...people) - 20,
    X = (i) => gx + (months ? (i / months) * gw : 0),
    Y = (n) => gy + gh - ((n - least) / (most - least)) * gh,
    from = first;
  ctx.strokeStyle = "#8fb1d6";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(gx, Y(start));
  ctx.lineTo(gx + gw, Y(start));
  ctx.stroke();
  ctx.setLineDash([]);
  const at = (i) => [X(from[i] - from[0]), Y(people[i])];
  ctx.beginPath();
  for (let i = 0; i <= upTo; i++) ctx.lineTo(...at(i));
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3.5;
  ctx.lineJoin = ctx.lineCap = "round";
  if (upTo) ctx.stroke();
  ctx.beginPath();
  ctx.arc(...at(upTo), 6, 0, 6.2832);
  ctx.fillStyle = LAMP;
  ctx.fill();
}
/** Trucks with a whole household on them: out when people leave, in when they come. */
function removals(b, change, turn) {
  const many = Math.min(3, Math.floor((Math.abs(change) + 9) / 12)),
    way = change < 0 ? 1 : -1;
  for (let i = 0; i < many; i++) {
    const x = way * (((turn * 23 + i * 21) % 78) - 39),
      y = mainRoad(x) + (way > 0 ? -1.7 : 1.9),
      at = b.at(x, y, Math.max(-0.35, ground(x, y)) + 0.1),
      s = b.size(y) * 1.25;
    mover(b, at, s, y, way);
    b.glow([at[0] + way * s * 4.4, at[1] - s * 0.9], s * 4.5, 0.9, "255,240,200");
  }
}
/** Where the camera of the 3D village stands: the name of the hill above, the road above the sign. */
const STAND = { at: [2, 25, -48], far: 214, yaw: 0, high: 9.5, tall: 0.3, wide: 0.262, sway: 0, free: { x0: 0, y0: 0.13, x1: 1, y1: 0.8 } };
/** The village of one shot: photographed where there is a 3D village, painted where there is none. */
async function village(s, plan, shot, [w, h], rest, photograph) {
  const scene = sceneOf(s.album.slice(0, shot.upTo + 1), lookOf(shot.month)),
    people = plan.people[shot.upTo],
    words = { ...boardsFor(s.name), plate: [upper(s.name), `${say(PLATE.people)} ${count(people)}`] },
    taken = photograph?.({ target: { scene, hour: "dusk", words }, w, h, shot: STAND, trucks: [shot.kind === "month" ? people - plan.people[shot.upTo - 1] : 0, shot.upTo] });
  if (taken) {
    await rest();
    return taken;
  }
  const sheet = canvasOf(w, h),
    ctx = sheet.getContext("2d", { willReadFrequently: true }),
    steps = paintVillage(ctx, {
      w,
      h,
      view: { ...viewFor(w, h, { skyShare: 0.29, half: 66 }), front: -82, x: -1 },
      hour: "dusk",
      scene,
      words,
      still: true,
      withSky: true,
    });
  for (;;) {
    const { done, value } = steps.next();
    if (done) {
      if (shot.kind === "month") removals(value.brush, plan.people[shot.upTo] - plan.people[shot.upTo - 1], shot.upTo);
      return sheet;
    }
    await rest();
  }
}
function drawShot(ctx, s, plan, shot, picture, k) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(picture, 0, 0);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  // Evening comes down a little deeper behind the words.
  const g = ctx.createLinearGradient(0, 0, 0, shot.kind === "end" ? 215 : 165);
  g.addColorStop(0, "rgba(22,20,58,.62)");
  g.addColorStop(0.55, "rgba(22,20,58,.4)");
  g.addColorStop(1, "rgba(22,20,58,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 215);
  const shade = 0.55;
  if (shot.kind === "title") {
    // The number stays with its word. One row leaves the hill with its letters free, where the words allow it.
    const title = filmTitle(plan.months).replace(/(\d) /, "$1\u00a0"),
      size = lines(ctx, title, W - 44, `900 56px ${FONT}`).length > 1 ? 62 : 56,
      rows = lines(ctx, title, W - 44, `900 ${size}px ${FONT}`);
    rows.forEach((row, i) => write(ctx, row, 22, 72 + i * 60, { size, weight: 900, room: W - 44, shade }));
  } else if (shot.kind === "month") {
    write(ctx, monthName(shot.month), 22, 66, { size: 54, weight: 900, room: 330, shade });
    write(ctx, `${count(shot.month)}/24`, W - 22, 66, { size: 26, weight: 800, align: "right", shade });
    if (shot.news) {
      const before = plan.people[shot.upTo - 1];
      write(ctx, pageNews(shot.news, plan.people[shot.upTo] - before), 23, 98, { size: 22, weight: 700, color: LAMP, room: W - 46, shade });
    }
  } else {
    const title = s.ended ? nameOf(ENDINGS[s.ending.id]) : filmTitle(plan.months),
      rows = lines(ctx, title, W - 44, `900 48px ${FONT}`);
    rows.forEach((row, i) => write(ctx, row, 22, 62 + i * 47, { size: 48, weight: 900, room: W - 44, shade }));
    const y = 62 + rows.length * 47 - 12;
    write(ctx, filmEnd(plan), 23, y, { size: 24, weight: 700, room: W - 46, shade });
    write(ctx, ADDRESS, 23, y + 29, { size: 19, weight: 700, color: LAMP, room: W - 46, shade });
  }
  drawSign(ctx, { name: s.name, people: plan.people, start: plan.start, months: Math.max(1, plan.months), upTo: shot.upTo, first: s.album.map((p) => p.m), end: shot.kind === "end" && s.ended ? s.ending.id : "" });
}

/* ---- the film ---- */
/** Turns points into places on the palette; every shade is looked up once. */
function matcher(palette) {
  const known = new Int16Array(65536).fill(-1);
  return (r, g, b) => {
    const key = ((r & 248) << 8) | ((g & 252) << 3) | (b >> 3);
    if (known[key] >= 0) return known[key];
    let best = 0,
      near = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const [x, y, z] = palette[i],
        far = (x - r) ** 2 * 0.9 + (y - g) ** 2 * 1.3 + (z - b) ** 2 * 0.8;
      if (far < near) {
        near = far;
        best = i;
      }
    }
    return (known[key] = best);
  };
}
/** Points this close to what is on the screen already stay as they are (sum of squares). */
const SAME = 90;

/**
 * The film: every month one picture. step(0..1, canvas) reports how far it is; signal stops it.
 * Returns { blob, w, h, frames, seconds }.
 */
export async function makeFilm(s, { step = () => {}, signal = null, sizes = FILM_SIZES, limit = FILM_LIMIT, photograph = null } = {}) {
  const { GIFEncoder, quantize } = await import("../../../vendor/gifenc/gifenc-1.0.3.esm.js"),
    plan = filmPlan(s),
    rest = async () => {
      await breath();
      if (signal?.aborted) throw new DOMException("stopped", "AbortError");
    };
  await Promise.all(["700 20px Overpass", "800 20px Overpass", "900 20px Overpass"].map((font) => document.fonts.load(font, "AĞİŞğışźł 0123")));
  for (const [round, [w, h]] of sizes.entries()) {
    const sheet = canvasOf(w, h),
      ctx = sheet.getContext("2d", { willReadFrequently: true }),
      gif = GIFEncoder(),
      clear = 255,
      shown = new Uint8ClampedArray(w * h * 4),
      out = new Uint8Array(w * h);
    let look = 0,
      palette = null,
      match = null,
      first = true,
      tooBig = false;
    /** Adds the sheet as it is now. What stayed the same is written as see-through and costs almost nothing. */
    const shoot = (data, delay) => {
      for (let p = 0, at = 0; p < data.length; p += 4, at++) {
        const place = match(data[p], data[p + 1], data[p + 2]),
          [r, g, b] = palette[place];
        if (!first && (shown[p] - r) ** 2 + (shown[p + 1] - g) ** 2 + (shown[p + 2] - b) ** 2 < SAME) out[at] = clear;
        else {
          out[at] = place;
          shown[p] = r;
          shown[p + 1] = g;
          shown[p + 2] = b;
        }
      }
      gif.writeFrame(out, w, h, { palette, delay, repeat: 0, dispose: 1, transparent: !first, transparentIndex: clear });
      first = false;
      frames++;
    };
    let frames = 0,
      last = null;
    for (const [i, shot] of plan.shots.entries()) {
      const picture = await village(s, plan, shot, [w, h], rest, photograph),
        turning = look && look !== lookOf(shot.month);
      drawShot(ctx, s, plan, shot, picture, w / W);
      const { data } = ctx.getImageData(0, 0, w, h);
      // A new season brings its own colours; the last place stays free for "see-through".
      if (look !== lookOf(shot.month)) {
        look = lookOf(shot.month);
        const some = new Uint8Array(Math.ceil((w * h) / 2) * 4);
        for (let p = 0, q = 0; p < data.length; p += 8, q += 4) some.set(data.subarray(p, p + 4), q);
        palette = quantize(some, 255, { format: "rgb565" });
        while (palette.length < 256) palette.push([0, 0, 0]);
        match = matcher(palette.slice(0, 255));
        await rest();
      }
      // The old season shines through the new one for a moment.
      if (turning) {
        const c = last.getContext("2d");
        c.globalAlpha = 0.5;
        c.drawImage(picture, 0, 0);
        drawShot(ctx, s, plan, shot, last, w / W);
        shoot(ctx.getImageData(0, 0, w, h).data, PACE.blend);
        await rest();
      }
      last = picture;
      shoot(data, shot.delay);
      step((i + 1) / plan.shots.length, sheet);
      tooBig = gif.bytesView().length > limit;
      if (tooBig && round < sizes.length - 1) break;
      await rest();
    }
    if (tooBig && round < sizes.length - 1) continue;
    gif.finish();
    return { blob: new Blob([gif.bytes()], { type: "image/gif" }), w, h, frames, seconds: plan.shots.reduce((sum, shot) => sum + shot.delay, 0) / 1000 };
  }
}
/** The words that travel with the film. */
export function shareText(s) {
  const plan = filmPlan(s);
  return `${s.ended ? nameOf(ENDINGS[s.ending.id]) : filmTitle(plan.months)}. ${filmEnd(plan)}\n${new URL("/oyna/son-koy-manager", location.origin)}`;
}
const fileName = (s) =>
  `${
    s.name
      .toLocaleLowerCase("tr")
      .replace(/ı/g, "i")
      .normalize("NFD")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .replace(/ +/g, "-") || "koyum"
  }-${filmPlan(s).months}-ay.gif`;

/* ---- the window ---- */
/** Opens the film's window and starts to make it; closing the window stops the work. */
export function filmDialog(s, { photograph = null } = {}) {
  const T = (...row) => h(say(row)),
    stop = new AbortController(),
    box = document.createElement("dialog"),
    plan = filmPlan(s),
    title = filmTitle(plan.months),
    told = `${s.ended ? `${nameOf(ENDINGS[s.ending.id])}. ` : ""}${filmEnd(plan)}`;
  box.className = "film";
  box.setAttribute("aria-label", title);
  box.innerHTML = `<div class="film-body"><h2>${h(title)}</h2><div class="film-picture"><div class="film-progress"><p role="status">${T("Aylar çiziliyor…", "Painting the months…", "Maluję miesiące…")}</p><progress max="1" value="0" aria-label="${T("Hazırlanıyor", "Getting ready", "Przygotowanie")}"></progress></div></div><p class="film-told">${h(told)}</p><p>${T("Her ay köyün akşam hâli. Yanan her pencere, evde birinin olduğunu gösterir.", "The village at dusk, month by month. Every lit window means somebody is home.", "Wieś o zmierzchu, miesiąc po miesiącu. Każde zapalone okno to ktoś w domu.")}</p><div class="film-tools"></div><p class="hint">${T("GIF yalnızca senin cihazında hazırlanır.", "The GIF is made on your own device only.", "GIF powstaje tylko na twoim urządzeniu.")}</p></div><button type="button" class="film-close" aria-label="${T("Kapat", "Close", "Zamknij")}">×</button>`;
  document.body.append(box);
  let url = "";
  box.addEventListener("close", () => {
    stop.abort();
    if (url) URL.revokeObjectURL(url);
    box.remove();
  });
  box.querySelector(".film-close").addEventListener("click", () => box.close());
  // A click beside the window closes it.
  box.addEventListener("click", (e) => e.target === box && box.close());
  box.showModal();
  const screen = box.querySelector(".film-picture"),
    waiting = box.querySelector(".film-progress"),
    bar = box.querySelector("progress"),
    tools = box.querySelector(".film-tools");
  const ready = makeFilm(s, {
    signal: stop.signal,
    photograph,
    step(done, sheet) {
      bar.value = done;
      if (!sheet.isConnected) {
        screen.querySelector("canvas")?.remove();
        sheet.setAttribute("aria-hidden", "true");
        screen.prepend(sheet);
      }
    },
  })
    .then((film) => {
      const file = new File([film.blob], fileName(s), { type: "image/gif" }),
        text = shareText(s);
      url = URL.createObjectURL(film.blob);
      const picture = Object.assign(new Image(), { src: url, alt: `${title}. ${told}`, width: film.w, height: film.h });
      screen.replaceChildren(picture);
      box.dataset.ready = `${film.w}x${film.h}`;
      const canShare = Boolean(navigator.canShare?.({ files: [file] })) && matchMedia("(pointer: coarse)").matches;
      tools.innerHTML = `${canShare ? `<button type="button" class="primary" data-film="share">${T("Paylaş", "Share", "Udostępnij")}</button>` : ""}<a class="film-save${canShare ? "" : " primary"}" download="${h(file.name)}" href="${url}">${T("GIF'i indir", "Download the GIF", "Pobierz GIF")}</a><small>${h(`${film.w}×${film.h}, ${(film.blob.size / 1_000_000).toLocaleString({ tr: "tr-TR", en: "en-GB", pl: "pl-PL" }[reader()], { maximumFractionDigits: 1 })} MB`)}</small>`;
      // Closing the share menu is an answer; a menu that refuses the file is not.
      tools.querySelector('[data-film="share"]')?.addEventListener("click", () =>
        navigator.share({ files: [file], text }).catch((error) => {
          if (error?.name !== "AbortError") tools.querySelector("a").click();
        }),
      );
      return film;
    })
    .catch((error) => {
      if (error?.name === "AbortError") return null;
      waiting.innerHTML = `<p role="alert">${T("GIF hazırlanamadı. Köyün duruyor; pencereyi kapatıp yeniden dene.", "The GIF could not be made. Your village is safe; close this window and try again.", "Nie udało się zrobić GIF-a. Wieś jest bezpieczna; zamknij okno i spróbuj ponownie.")}</p>`;
      screen.replaceChildren(waiting);
      return null;
    });
  return { box, ready };
}
