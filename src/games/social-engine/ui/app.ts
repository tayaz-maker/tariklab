import type { Look, World } from "../core/types.ts";
import { CHAPTERS, GOALS, goalMet, nextGoal } from "../sim/goals.ts";
import { DAY, DAY_NAMES, START_MIN, TPM, clockText, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { tl } from "../core/money.ts";
import { STAT_KEYS, STAT_LABELS, grade } from "../sim/stats.ts";
import { PARENT, serviceAct, serviceView } from "../sim/services.ts";
import { bodyLine } from "../sim/vice.ts";
import { netWorth } from "../sim/finance.ts";
import { BUILDINGS, PROPS, T, W, H, areaName, homeOfTier, isOpen, tileAt, venueAt } from "../world/map.ts";
import { createWorld, DEFAULT_LOOK } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { FERRIES } from "../sim/ferry.ts";
import { LANDLORD, dative, findTarget, interact, talkChoose, talkEnd, type Target } from "../sim/player.ts";
import { FAITHS, ORIGINS, PEOPLE, RENT } from "../world/people.ts";
import { steerTo } from "../sim/autopilot.ts";
import { OLD_SAVE, listSlots, readSlot, slotOk, writeSlot, type Storage } from "../sim/save.ts";
import { BIO } from "../world/lines.ts";
import { brawlPose, createRenderer, type View } from "../render/renderer.ts";
import { heatStars, heatWord } from "../sim/crime.ts";
import { TRAM_FARE, TRAM_STOPS, rideX } from "../sim/tram.ts";
import { isWinter, showSeason } from "../core/season.ts";
import { createAudio } from "./audio.ts";
import { drawPerson, drawPortrait } from "../render/people.ts";
import { HAIR, SKIN, TOPS, BOTTOMS, PAL } from "../render/palette.ts";
import { STYLES } from "../render/buildings.ts";
import { MOVE_LABELS, fightAct, fightClose, fightMoves, moveChance, startFight, type Move } from "../sim/fight.ts";
import { STORY_NAMES, STORY_PEOPLE, epilogue, isHarsh, setHarsh, storyLine } from "../sim/story.ts";
import { ATTRS, ATTR_LABELS, PERKS, START_CAP, TRAITS, TRAIT_COUNT, attrNeed, freePoints, learnPerk, levelNeed, loadText, perkBlock, startAttrs } from "../sim/rpg.ts";
import type { Attr } from "../core/types.ts";

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const TICK_MS = 1000 / TPM;
const qa = new URLSearchParams(location.search).get("qa") === "1";

// ---- storage that never throws (private mode, blocked storage) -----------------------------
const memory = new Map<string, string>();
const store: Storage = {
  getItem(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return memory.get(k) ?? null;
    }
  },
  setItem(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch {
      memory.set(k, v);
    }
  },
  removeItem(k) {
    try {
      localStorage.removeItem(k);
    } catch {
      memory.delete(k);
    }
  },
};

// ---- state -------------------------------------------------------------------------------
const canvas = $<HTMLCanvasElement>("view");
// One picture: the painted 2D view. (A lit WebGL view was removed in December 2026: on the owner's Apple M2 it held
// 29 frames a second with 100 ms stalls where this view holds 60.) The old graphics choice is forgotten.
const renderer = createRenderer(canvas);
try {
  store.removeItem("tariklab.social-engine.gfx");
} catch {
  /* storage may be closed */
}
const attract: World = createWorld(20261129, "", DEFAULT_LOOK);
for (let i = 0; i < 10.4 * 60 * TPM; i++) step(attract); // the title plays over an early evening
let world: World | null = null;
let mode: "title" | "play" = "title";
let paused = false;
let panel: string | null = null;
let speed = 1;
let acc = 0;
let last = performance.now();
const view: View = { x: 24, y: 17, zoom: 1.4 };
// the player's own zoom: the wheel, a trackpad pinch, the + and − keys and the buttons all move `zoomGoal`;
// the camera eases towards it, and the choice is kept on this device
const ZOOM_KEY = "tariklab.social-engine.zoom",
  ZOOM_MIN = 0.6,
  ZOOM_MAX = 2;
const clampZoom = (z: number): number => Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z));
let zoomGoal = clampZoom(Number(store.getItem(ZOOM_KEY)) || 1);
let zoomUser = zoomGoal;
let zoomSaveAt = 0;
function zoomTo(z: number): void {
  zoomGoal = clampZoom(z);
  clearTimeout(zoomSaveAt);
  zoomSaveAt = window.setTimeout(() => store.setItem(ZOOM_KEY, zoomGoal.toFixed(3)), 300);
}
let zoomMood = 1;
// photograph mode: the game stands still while the player picks the hour, the weather, the season and the frame
let photo: { tod: number; weather: "clear" | "cloudy" | "rain"; season: number; x: number; y: number; zoom: number; save: boolean; people: boolean } | null = null;
const PHOTO_SEASONS: [number, number][] = [[0, 0], [4, 22], [7, 15], [10, 28], [1, 15]];
const photoKeys = new Set<string>();
const prev = new Map<string, [number, number]>();
const keys = new Set<string>();
let auto: [number, number] | null = null;
let cam: [number, number, number] | null = null; // QA: a fixed camera for screenshots
let target: Target | null = null;
let lastHud = 0;
let lastArea = "";
let areaUntil = 0;
let toastTick = -1;
let toastUntil = 0;
let typed = { text: "", shown: 0, at: 0, key: "" };
/** The fight as the panel last drew it. */
let fightSeen = { round: -1, hp: 0, foe: 0 };
let lastAutosaveHour = -1;
/** Rough language (18+) is off unless the player turned it on. */
const HARSH_KEY = "tariklab.social-engine.harsh";
try {
  setHarsh(localStorage.getItem(HARSH_KEY) === "1");
} catch {
  /* no storage: stays off */
}
let look: Look = { ...DEFAULT_LOOK };
/** The creator's role-playing choices: two traits and where the free points went. */
let picked: string[] = [];
let spend: Record<Attr, number> = { irade: 0, beden: 0, zihin: 0, karizma: 0, sokak: 0, maske: 0 };
const spent = (): number => ATTRS.reduce((s, a) => s + spend[a], 0);
const errors: string[] = [];
const drawMs: number[] = [];
const floats: { text: string; x: number; y: number; born: number; col: string }[] = [];
window.addEventListener("error", (e) => errors.push(String(e.message)));
window.addEventListener("unhandledrejection", (e) => errors.push(String(e.reason)));

const current = (): World => (mode === "play" && world ? world : attract);

function remember(w: World): void {
  prev.set("player", [w.player.x, w.player.y]);
  for (const n of w.npcs) if (!n.hidden) prev.set(n.id, [n.x, n.y]);
  for (const c of w.cats) prev.set(c.id, [c.x, c.y]);
}

function applyInput(w: World): void {
  const p = w.player;
  const x = Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft"));
  const y = Number(keys.has("KeyS") || keys.has("ArrowDown")) - Number(keys.has("KeyW") || keys.has("ArrowUp"));
  if (x || y) auto = null;
  if (auto) {
    if (steerTo(w, auto[0], auto[1], true) || p.seat || p.sleepUntil || w.convo) {
      auto = null;
      p.mx = p.my = 0;
    }
    return;
  }
  // screen axes to world axes: right is +x −y, down is +x +y
  p.mx = x + y;
  p.my = y - x;
  p.run = keys.has("ShiftLeft") || keys.has("ShiftRight");
}

// ---- photograph mode --------------------------------------------------------------------

function photoOpen(): void {
  if (!world) return;
  closePanel();
  paused = true;
  photo = { tod: todOf(minuteOf(world)), weather: world.weather.kind === "rain" ? "cloudy" : world.weather.kind, season: 0, x: world.player.x, y: world.player.y, zoom: 1, save: false, people: true };
  document.body.classList.add("in-photo");
  $("photo").hidden = false;
  photoSync();
}

function photoClose(): void {
  if (!photo) return;
  photo = null;
  photoKeys.clear();
  showSeason(0, 0);
  paused = false;
  document.body.classList.remove("in-photo");
  $("photo").hidden = true;
}

function photoSync(): void {
  if (!photo) return;
  $<HTMLInputElement>("photo-tod").value = String(photo.tod);
  $("photo-clock").textContent = `${String(Math.floor(photo.tod / 60)).padStart(2, "0")}:${String(photo.tod % 60).padStart(2, "0")}`;
  for (const b of $("photo-weather").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.w === photo.weather));
  for (const b of $("photo-season").querySelectorAll("button")) b.setAttribute("aria-pressed", String(Number(b.dataset.s) === photo.season));
  $("photo-people").setAttribute("aria-pressed", String(photo.people));
  const [mo, d] = PHOTO_SEASONS[photo.season];
  showSeason(mo, d);
}

/** Hand the player the picture on screen as a PNG file. Runs straight after a draw, while the frame is still there. */
function photoSave(): void {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `daramcik-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, "image/png");
}

$("photo-tod").addEventListener("input", (e) => {
  if (!photo) return;
  photo.tod = Number((e.target as HTMLInputElement).value);
  photoSync();
});
$("photo-weather").addEventListener("click", (e) => {
  const w0 = (e.target as HTMLElement).dataset?.w;
  if (!photo || !w0) return;
  photo.weather = w0 as "clear" | "cloudy" | "rain";
  photoSync();
});
$("photo-season").addEventListener("click", (e) => {
  const s0 = (e.target as HTMLElement).dataset?.s;
  if (!photo || s0 === undefined) return;
  photo.season = Number(s0);
  photoSync();
});
$("photo-save").addEventListener("click", () => {
  if (photo) photo.save = true;
});
$("photo-people").addEventListener("click", () => {
  if (!photo) return;
  photo.people = !photo.people;
  photoSync();
});
$("photo-exit").addEventListener("click", photoClose);
document.addEventListener("keyup", (e) => photoKeys.delete(e.code));

// ---- main loop -----------------------------------------------------------------------------
const audio = createAudio();
// browsers only allow sound after the player has done something
for (const ev of ["pointerdown", "keydown"]) window.addEventListener(ev, () => audio.boot(), { passive: true });

function frame(now: number): void {
  const dt = Math.min(250, now - last);
  last = now;
  const w = current();
  const sleeping = mode === "play" && w.player.sleepUntil > 0,
    riding = mode === "play" && rideX(w) !== null,
    // waiting at the stop for the car: the clock runs on quickly, but not so fast the car is missed
    waiting = mode === "play" && w.player.held === "tramvay" && !riding,
    // a match is worth watching: it runs at ten times, not at the ninety of a night's sleep
    playing = mode === "play" && w.player.held === "halisaha";
  if (!paused || mode === "title") {
    acc += dt * (riding ? 2 : waiting ? 20 : playing ? 10 : sleeping ? 90 : speed);
    let n = 0;
    while (acc >= TICK_MS && n < 240) {
      remember(w);
      if (mode === "play") applyInput(w);
      step(w);
      acc -= TICK_MS;
      n++;
    }
    if (n === 240) acc = 0;
  }
  const alpha = paused && mode === "play" ? 1 : Math.min(1, acc / TICK_MS);
  const at = (id: string, x: number, y: number): [number, number] => {
    const p = prev.get(id);
    if (!p || Math.abs(p[0] - x) + Math.abs(p[1] - y) > 1.5) return [x, y];
    return [p[0] + (x - p[0]) * alpha, p[1] + (y - p[1]) * alpha];
  };
  const base = Math.max(1.05, Math.min(2.4, window.innerHeight / 620));
  zoomUser += (zoomGoal - zoomUser) * (1 - Math.exp(-dt / 90));
  if (Math.abs(zoomGoal - zoomUser) < 1e-3) zoomUser = zoomGoal;
  view.zoom = base * zoomUser;
  if (mode === "play") {
    let [x, y] = at("player", w.player.x, w.player.y);
    // the camera has a mind: it leans in on a conversation and frames both speakers, comes closer indoors,
    // and looks a little ahead of someone walking
    const talkTo = w.convo ? w.npcs.find((q) => q.id === w.convo!.npc) : undefined,
      inside = !!venueAt(w.player.x, w.player.y),
      onTram = rideX(w),
      fightPose = w.fight ? brawlPose(w, x, y, now) : null,
      mood = fightPose ? 1.55 : onTram !== null ? 1.12 : talkTo ? 1.17 : inside ? 1.09 : 1;
    zoomMood += (mood - zoomMood) * (1 - Math.exp(-dt / 420));
    view.zoom *= zoomMood;
    if (fightPose) {
      // a fight is framed between the two; on a phone the panel takes the lower half, so the street sits higher
      x = (x + fightPose.foe[0]) / 2;
      y = (y + fightPose.foe[1]) / 2;
      // the fighters sit in the middle of what the panel and the HUD leave open: beside the panel on a wide
      // screen, between the HUD and the panel on a phone (one CSS pixel is view.zoom world pixels)
      const card = document.querySelector("#panel > .fight")?.getBoundingClientRect(),
        hudLow = document.querySelector(".side")?.getBoundingClientRect().bottom ?? 0;
      if (card && card.height > 0) {
        if (card.left > innerWidth * 0.4) x += (innerWidth / 2 - card.left / 2) / (40 * view.zoom);
        else y += (innerHeight / 2 - (Math.max(0, hudLow) + card.top) / 2) / (30 * view.zoom);
      }
    } else if (onTram !== null) {
      // on the tram the camera rides with the car and the street goes by
      x = onTram;
      y = 10.8;
    } else if (talkTo) {
      x = (x + talkTo.x) / 2;
      y = (y + talkTo.y) / 2;
    } else if (w.player.moving && !inside) {
      x += w.player.fx * 0.55;
      y += w.player.fy * 0.55;
    }
    const k = 1 - Math.exp(-dt / (onTram !== null ? 90 : talkTo ? 260 : 150));
    view.x += (x - view.x) * k;
    view.y += (y - view.y) * k;
    target = w.fight ? null : findTarget(w);
  } else if (cam) {
    [view.x, view.y] = cam;
    view.zoom = base * cam[2];
    target = null;
  } else {
    view.x = 23 + Math.sin(now / 21000) * 11;
    view.y = 17.5 + Math.sin(now / 15000 + 1) * 5;
    target = null;
  }
  const t0 = qa ? performance.now() : 0;
  const scene = { at, alpha, target: photo ? null : target, showPlayer: mode === "play" && rideX(w) === null, floats: photo ? [] : floats, marks: mode === "play" && !photo ? marksOf(w) : undefined, quiet: mode !== "play" && innerWidth <= 860 };
  // in photograph mode the same world is shown at another hour and under another sky, without touching it
  let shown = w;
  if (photo && mode === "play") {
    const step = (dt / 1000) * 9 / photo.zoom;
    if (photoKeys.has("KeyW")) { photo.x -= step; photo.y -= step; }
    if (photoKeys.has("KeyS")) { photo.x += step; photo.y += step; }
    if (photoKeys.has("KeyA")) { photo.x -= step; photo.y += step; }
    if (photoKeys.has("KeyD")) { photo.x += step; photo.y -= step; }
    photo.x = Math.max(-4, Math.min(W + 4, photo.x));
    photo.y = Math.max(-2, Math.min(H + 2, photo.y));
    view.x = photo.x;
    view.y = photo.y;
    view.zoom = base * photo.zoom;
    const m0 = minuteOf(w);
    shown = Object.assign(Object.create(w) as World, {
      tick: (dayOf(m0) * DAY + photo.tod - START_MIN) * TPM,
      weather: { kind: photo.weather, from: 0, to: photo.weather === "rain" ? Number.MAX_SAFE_INTEGER : 0 },
      ...(photo.people ? {} : { npcs: [], cats: [] }),
    });
    scene.showPlayer = scene.showPlayer && photo.people;
  }
  renderer.draw(shown, view, now, scene);
  if (photo?.save) {
    photo.save = false;
    photoSave();
  }
  if (qa) {
    drawMs.push(performance.now() - t0);
    if (drawMs.length > 240) drawMs.shift();
  }
  audio.update(w, mode === "play" && !paused, now);
  if (mode === "play") {
    if (now - lastHud > 120) {
      lastHud = now;
      hud(w, now);
    }
    talkUi(w, now);
    autosave(w);
  }
  requestAnimationFrame(frame);
}

// ---- HUD -----------------------------------------------------------------------------------
const WEATHER = { clear: "Açık", cloudy: "Parçalı bulutlu", rain: "Yağmurlu" };
const cap = (t: string): string => t.charAt(0).toLocaleUpperCase("tr") + t.slice(1);
/** Neighbours the player is looking for, with the colour of their pennant. */
function marksOf(w: World): Record<string, string> {
  const out: Record<string, string> = {};
  if (w.player.rent.owed) out[LANDLORD] = "#8fd6b8";
  if (w.player.errand) out[w.player.errand.to] = "#f0b445";
  return out;
}

function hud(w: World, now: number): void {
  const m = minuteOf(w),
    p = w.player,
    inside = venueAt(p.x, p.y),
    area = (inside && inside.id === homeOfTier(p.home.tier) ? "Evin · " : "") + areaName(p.x, p.y);
  $("clock").textContent = clockText(m);
  $("date").textContent = `${dateText(m)} · ${DAY_NAMES[dowOf(m)]}`;
  const raining = w.weather.kind === "rain" && m >= w.weather.from && m < w.weather.to;
  const winter = isWinter(m);
  $("weather").textContent = (raining ? (winter ? "Kar yağıyor" : "Yağmur yağıyor") : w.weather.kind === "rain" ? (winter ? "Kar bekleniyor" : "Yağmur bekleniyor") : WEATHER[w.weather.kind]) + (winter ? ((w.player.cold ?? 0) >= 45 ? " · üşüyorsun" : " · ayaz") : "");
  const tod = todOf(m);
  const dock = FERRIES.find((a) => a + 5 >= tod);
  $("ferry").textContent = dock === undefined ? "Bugünün son vapuru kalktı" : dock <= tod ? "Vapur iskelede, kalkmak üzere" : `Sıradaki vapur ${clockText(dock)}`;
  minimap(w);
  $("mini-label").textContent = area;
  $("hud-name").textContent = p.name;
  const lvl = `Seviye ${p.rpg.level}${p.rpg.points ? ` · ${p.rpg.points} puan` : ""}`;
  if ($("hud-level").textContent !== lvl) {
    $("hud-level").textContent = lvl;
    $("hud-level").classList.toggle("has", p.rpg.points > 0);
  }
  $("money").textContent = tl(p.money);
  const wanted = $("wanted");
  wanted.hidden = p.law.heat < 1 && !p.law.trial;
  if (!wanted.hidden) wanted.textContent = p.law.trial ? `Duruşma: ${dateText(p.law.trial)} 10:00` : `${heatStars(p.law.heat)} ${heatWord(p.law.heat)}`.trim();
  for (const [id, v] of [["bar-food", 100 - p.hunger], ["bar-energy", p.energy], ["bar-health", p.stats.saglik], ["bar-mood", p.stats.moral]] as [string, number][]) {
    $(id).style.width = `${Math.max(3, Math.round(v))}%`;
    $(id).classList.toggle("low", v < 25);
  }
  if (!venueAt(p.x, p.y)) p.done.out = 1;
  if (area !== lastArea) {
    lastArea = area;
    areaUntil = now + 2600;
    $("area").textContent = area;
  }
  $("area").classList.toggle("show", now < areaUntil && !w.convo && !panel);
  const next = nextGoal(w);
  $("goal").innerHTML = next ? `<small>${esc(next.chapter)}</small>${esc(next.text(w))}` : "<small>Mahallenin büyüğü</small>Daramcık senin mahallen.";
  const e = p.errand,
    job = $("job");
  job.hidden = !e;
  if (e) {
    const to = w.npcs.find((n) => n.id === e.to)!;
    const where = to.hidden === "tramvay" ? "tramvayda; durakta inince yakala" : to.hidden ? "şu an içeride; biraz bekle" : `${areaName(to.x, to.y)} taraflarında`;
    job.innerHTML = `<small>İş · ${Math.max(0, e.due - m)} dk kaldı · ${tl(e.pay)}</small>${esc(`${cap(e.what)} ${dative(to.title)} götür`)}<span>${esc(where)}</span>`;
  }
  const bag: string[] = [];
  const state = bodyLine(p, m);
  if (state) bag.push(`<span class="warn">${esc(state.charAt(0).toLocaleUpperCase("tr") + state.slice(1))}</span>`);
  if (p.fish) bag.push(`Kovada <b>${p.fish} balık</b>`);
  if (p.fin.bank) bag.push(`Bankada <b>${tl(p.fin.bank)}</b>`);
  if (p.fin.icra) bag.push(`<span class="warn">İcra borcu ${tl(p.fin.icra.debt)}</span>`);
  else if (p.fin.loan) bag.push(`Kredi taksiti ${dateText(p.fin.loan.nextDue, false)} · ${tl(p.fin.loan.instalment)}`);
  if (p.rent.owed) bag.push(`<span class="warn">Kira borcu ${tl(p.rent.owed)}</span>`);
  else if (p.rent.due - m <= DAY) bag.push(`Kira günü ${p.rent.due - m <= DAY - todOf(m) ? "bu akşam" : "yarın akşam"} · ${tl(RENT)}`);
  $("bag").hidden = !bag.length;
  if ($("bag").dataset.h !== bag.join("|")) {
    $("bag").dataset.h = bag.join("|");
    $("bag").innerHTML = bag.join("<br>");
  }
  const recent = w.feed.filter((f) => m - f.m <= 75).slice(-3);
  const html = recent.map((f) => `<div><time>${clockText(f.m)}</time>${esc(f.text)}</div>`).join("");
  if ($("feed").dataset.h !== html) {
    $("feed").dataset.h = html;
    $("feed").innerHTML = html;
  }
  $("feed").hidden = !!w.convo;
  const pr = $("prompt");
  pr.hidden = !target || !!w.convo || !!panel || p.sleepUntil > 0;
  if (target) pr.innerHTML = `<kbd>E</kbd>${esc(target.label)}`;
  if (w.toast && w.toast.tick !== toastTick) {
    toastTick = w.toast.tick;
    toastUntil = now + 3200;
    $("toast").textContent = w.toast.text;
  }
  $("toast").hidden = now > toastUntil || !!w.convo;
  $("sleep").hidden = !(p.sleepUntil > 0);
  $("sleep").classList.toggle("ride", p.held === "tramvay");
  $("sleep-label").textContent = p.held === "tramvay" && p.ride && m < p.ride.m0 ? `Durakta tramvayı bekliyorsun · ${p.ride.m0 - m} dk` : p.held === "tramvay" ? `Tramvaydasın · Sonraki durak: ${p.ride ? TRAM_STOPS[p.ride.b].name : ""}` : p.held === "nezaret" ? "İçeridesin…" : p.held === "hastane" ? "Hastanedesin…" : p.held === "gece" ? "Gece…" : p.held === "ibadet" ? "Huzur içinde…" : p.held === "dugun" ? "Düğün…" : p.held === "kurek" ? "Kar küreyorsun…" : p.held === "yemek" ? "Yemek pişiyor…" : p.held === "hamam" ? "Hamamdasın…" : p.held === "halisaha" ? "Maçtasın…" : p.held === "pazar" ? "Pazarda tezgâh başındasın…" : "Uyuyorsun…";
  if (w.fight && panel !== "fight") openPanel("fight");
  else if (w.over && !w.fight && panel !== "over") openPanel("over");
  if (p.sleepUntil) $("sleep-clock").textContent = clockText(m);
}

// ---- minimap: the district from above, painted once at MINI pixels a cell; the little canvas shows the part round
// the player and slides with them
const MINI = 6,
  MARGIN = 20;
const mm = (x: number, y: number): [number, number] => [(x + MARGIN) * MINI, (y + MARGIN) * MINI];
let miniBase: HTMLCanvasElement | null = null;
function minimap(w: World): void {
  const cv = $<HTMLCanvasElement>("mini"),
    c = cv.getContext("2d")!;
  const quad = (g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, col: string) => {
    const [X0, Y0] = mm(x0, y0),
      [X1, Y1] = mm(x1, y1);
    g.fillStyle = col;
    g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  };
  if (!miniBase) {
    miniBase = document.createElement("canvas");
    miniBase.width = (W + MARGIN * 2) * MINI;
    miniBase.height = (H + MARGIN * 2) * MINI;
    const g = miniBase.getContext("2d")!;
    g.fillStyle = PAL.seaDeep;
    g.fillRect(0, 0, miniBase.width, miniBase.height);
    quad(g, -MARGIN, -MARGIN, 45, 27, PAL.yard);
    quad(g, 48, -MARGIN, W + MARGIN, 27, PAL.yard);
    const cols: Record<number, string> = { [T.COBBLE]: PAL.cobble[0], [T.ALLEY]: PAL.alley[0], [T.PLAZA]: PAL.plaza[1], [T.QUAY]: PAL.quay[1], [T.PIER]: PAL.pier[0], [T.GRASS]: "#2f6b52", [T.BRIDGE]: PAL.bridge };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = tileAt(x, y);
      if (cols[t]) quad(g, x, y, x + 1, y + 1, x >= 9 && x < 16 && y >= 13 && y < 23 && t === T.PLAZA ? PAL.brick[0] : cols[t]);
    }
    for (const b of BUILDINGS) {
      quad(g, b.x0, b.y0, b.x1, b.y1, STYLES[b.id].roof === "tile" ? PAL.roofTile : "#4a4556");
      quad(g, b.x0 + 0.4, b.y0 + 0.4, b.x1 - 0.4, b.y1 - 0.4, STYLES[b.id].roof === "tile" ? "#b8584a" : "#575166");
      // the shop front, in the building's own colour, along the street side
      quad(g, b.x0, b.y1 - 0.5, b.x1, b.y1, STYLES[b.id].wall);
    }
    // the tram line down the street, and a pink dot at each stop
    g.strokeStyle = "rgba(160,150,200,0.7)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(...mm(8, 11));
    g.lineTo(...mm(W, 11));
    g.stroke();
    for (const st of TRAM_STOPS) {
      const [X, Y] = mm(st.x, 10.2);
      g.fillStyle = "#ff5fb0";
      g.fillRect(X - 2, Y - 2, 4, 4);
    }
    for (const p of PROPS) {
      if (p.k !== "tree" && p.k !== "statue") continue;
      const [X, Y] = mm(Math.floor(p.x) + 0.5, Math.floor(p.y) + 0.5);
      g.fillStyle = p.k === "tree" ? "#4f8f4a" : "#6fb0a0";
      g.beginPath();
      g.arc(X, Y, p.k === "tree" ? 4 : 2.6, 0, Math.PI * 2);
      g.fill();
    }
  }
  // the window onto the base, centred on the player and kept inside the painted district
  const [PX, PY] = mm(w.player.x, w.player.y),
    sx = Math.max(0, Math.min(miniBase.width - cv.width, PX - cv.width / 2)),
    sy = Math.max(0, Math.min(miniBase.height - cv.height, PY - cv.height / 2));
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(miniBase, sx, sy, cv.width, cv.height, 0, 0, cv.width, cv.height);
  c.setTransform(1, 0, 0, 1, -sx, -sy);

  for (const n of w.npcs) {
    if (n.hidden || venueAt(n.x, n.y)) continue;
    const [X, Y] = mm(n.x, n.y);
    c.fillStyle = w.player.met[n.id] ? "#8fd6b8" : "rgba(246,239,220,0.75)";
    c.fillRect(X - 1.6, Y - 1.6, 3.2, 3.2);
  }
  const marks = marksOf(w);
  for (const id in marks) {
    const n = w.npcs.find((x) => x.id === id)!;
    if (n.hidden) continue;
    const [X, Y] = mm(n.x, n.y);
    c.strokeStyle = marks[id];
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(X, Y, 6 + Math.sin(performance.now() / 260) * 1.5, 0, Math.PI * 2);
    c.stroke();
  }
  const [X, Y] = mm(w.player.x, w.player.y);
  c.fillStyle = "#111a2b";
  c.beginPath();
  c.arc(X, Y, 6.4, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = PAL.accent;
  c.beginPath();
  c.arc(X, Y, 4.6, 0, Math.PI * 2);
  c.fill();
  c.setTransform(1, 0, 0, 1, 0, 0);
}

const relLabel = (v: number): string => (v >= 40 ? "dost" : v >= 20 ? "ahbap" : v >= 8 ? "selamlaşıyorsunuz" : "yeni tanıştınız");

function talkUi(w: World, now: number): void {
  const box = $("talk"),
    c = w.convo;
  box.hidden = !c;
  if (!c) {
    typed.key = "";
    return;
  }
  const n = w.npcs.find((x) => x.id === c.npc)!;
  const key = `${c.npc}:${c.turns}:${c.text}`;
  if (typed.key !== key) {
    typed = { text: c.text, shown: 0, at: now, key };
    // a roll shows on the box itself, and is heard
    const fell = /^🎲 [^:]+: tuttu/.test(c.text) ? "ok" : /^🎲 [^:]+: tutmadı/.test(c.text) ? "no" : "";
    box.dataset.roll = "";
    if (fell) {
      void box.offsetWidth;
      box.dataset.roll = fell;
      audio.ui.dice(fell === "ok");
    }
    $("talk-name").textContent = n.title;
    $("talk-role").textContent = n.job ? n.job.label : "mahalleli";
    $("talk-rel").textContent = relLabel(n.rel.player ?? 0);
    drawPortrait($<HTMLCanvasElement>("portrait").getContext("2d")!, n.look, 144);
    $("talk-opts").innerHTML = c.opts.map((o, i) => `<button data-opt="${esc(o.id)}"><i>${i + 1}</i>${esc(o.label)}</button>`).join("");
  }
  const shown = Math.min(typed.text.length, Math.floor((now - typed.at) / 16));
  if (shown !== typed.shown) {
    typed.shown = shown;
    $("talk-text").textContent = typed.text.slice(0, shown);
  }
}

/** Choose a conversation option and show what it changed as rising text in the world. */
function choose(w: World, opt: string): void {
  const c = w.convo;
  if (!c) return;
  const n = w.npcs.find((x) => x.id === c.npc)!,
    money = w.player.money,
    rel = n.rel.player ?? 0,
    now = performance.now();
  talkChoose(w, opt);
  while (floats.length > 12) floats.shift();
  if (w.player.money < money) floats.push({ text: `−${tl(money - w.player.money)}`, x: w.player.x, y: w.player.y, born: now, col: "#ffd27a" });
  if (w.player.money > money) floats.push({ text: `+${tl(w.player.money - money)}`, x: w.player.x, y: w.player.y, born: now, col: "#9be7a8" });
  if ((n.rel.player ?? 0) - rel >= 2) floats.push({ text: "♥", x: n.x, y: n.y, born: now + 150, col: "#ff8fa0" });
}

$("talk-opts").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-opt]");
  if (b && world) choose(world, b.dataset.opt!);
});

// ---- panels --------------------------------------------------------------------------------
function closePanel(): void {
  panel = null;
  paused = false;
  $("panel").hidden = true;
  $("panel").innerHTML = "";
}

/** Who inherits, by the shares the civil code gives a spouse and children. */
function heirs(w: World): string {
  const l = w.player.love,
    spouse = l.stage === 4 ? w.npcs.find((n) => n.id === l.who)!.title : "",
    kids = l.kids.map((k) => k.name).join(", ");
  if (netWorth(w) <= 0) return "Geride bölüşülecek bir şey kalmadı; borçları mirasçıları reddetti.";
  if (spouse && kids) return `Mirasın dörtte biri eşi ${spouse}'e, dörtte üçü çocuklarına (${kids}) kaldı.`;
  if (kids) return `Mirasın tamamı çocuklarına (${kids}) kaldı.`;
  if (spouse) return `Çocuğu yoktu; mirasın yarısı eşi ${spouse}'e, yarısı memleketteki ailesine kaldı.`;
  return "Eşi ve çocuğu yoktu; mirası memleketteki ailesine kaldı.";
}

/** What the last try in the skill tree said. */
let perkMsg = "";
/** The counter the player is standing at, what the clerk last said and what is typed in the amount box. */
const svc = { id: "", msg: "", amount: "" };
function openService(id: string, msg = ""): void {
  svc.id = id;
  svc.msg = msg;
  openPanel("svc");
}
/** "1.250,50", "1250.5" and "1250,5" all mean the same amount. */
const parseAmount = (text: string): number => Number(text.includes(",") ? text.replace(/\./g, "").replace(",", ".") : text);

function openPanel(name: string, tab = "goals"): void {
  if (!world) return;
  const w = world;
  panel = name;
  paused = true;
  keys.clear();
  const el = $("panel");
  el.hidden = false;
  if (name === "intro") {
    const origin = ORIGINS.find((o) => o.id === w.player.bio.origin)!;
    el.innerHTML = `<div class="sheet card intro"><p class="eyebrow">18 Nisan 2017 · Salı · 07:00</p><h2>Daramcık'a hoş geldin, ${esc(w.player.name)}.</h2>
      <p>${esc(origin.text)} Dün akşam son vapurla geldin; eşyaların Martı Apartmanı'nın giriş katında. Dışarıda simitçi tezgâhını kurdu, çay ocağında ilk demlik hazır, iskelede karşıya gidecekler birikiyor.</p>
      <p>Kimse seni tanımıyor. Henüz.</p>
      <h3>Bugün</h3><p>Kapıdan çık, üç komşuyla tanış, bir çay iç, karnını doyur; akşam olunca evine dön.</p>
      <h3>Hikâyeler</h3><p>Başında <b class="mark">!</b> olan komşunun sana anlatacağı bir şey var. İlki Nuri Amca: bakkalın oralarda. 🎲 işaretli seçenekler zar atar; şansın düğmenin üstünde yazar.</p>
      <h3>Bu ay</h3><p>Cebinde ${tl(w.player.money)} var; 1 Mayıs akşamı ${tl(RENT)} kira ödeyeceksin. Asgari ücret ayda net ₺1.404. Esnafa iş sor, rıhtımda balık tut, mahalleliyle ahbap ol.</p>
      <div class="menu"><button class="primary" data-a="close">Kapıyı aç</button><button data-a="help">Nasıl oynanır</button></div></div>`;
  } else if (name === "over") {
    el.innerHTML = `<div class="sheet card intro"><p class="eyebrow">Hayat bitti</p><h2>${esc(w.player.name)}</h2><p>${esc(w.over ?? "")}</p>
      <p>${Object.keys(w.player.met).length} komşu tanıdı, ${w.player.done.errand ?? 0} emanet taşıdı. Geride ${tl(netWorth(w))} bıraktı.</p>
      <p>${esc(heirs(w))}</p>
      ${epilogue(w.player).map(([who, line]) => `<p class="epi"><b>${esc(who)}</b> ${esc(line)}</p>`).join("")}
      ${/aşırı doz/.test(w.over ?? "") ? `<p class="note">Bu bir oyun. Gerçek hayatta yardım var ve işe yarıyor: acil durumda <b>112</b>, danışmak için <b>115 YEDAM</b> (Yeşilay).</p>` : ""}
      <div class="menu"><button class="primary" data-a="quit">Ana menü</button></div></div>`;
    return;
  } else if (name === "svc") {
    const v = serviceView(w, svc.id);
    const needs = v.groups.some((g) => g.actions.some((a) => a.amount));
    const table = (rows: [string, string][]) => (rows.length ? `<div class="rows">${rows.map(([k, val]) => `<div><span>${esc(k)}</span><b>${esc(val)}</b></div>`).join("")}</div>` : "");
    el.innerHTML = `<div class="sheet card svc"><h2>${esc(v.title)}</h2><p>${esc(v.sub)}</p>
      ${svc.msg ? `<p class="said" role="status">${esc(svc.msg)}</p>` : ""}
      ${table(v.lines)}
      ${v.closed ? `<p class="shut">${esc(v.closed)}</p>` : ""}
      ${needs ? `<label class="field amount">Tutar ya da miktar<input id="svc-amount" inputmode="decimal" autocomplete="off" placeholder="örn. 250" value="${esc(svc.amount)}" /></label>` : ""}
      ${v.groups.map((g) => `<h3>${esc(g.title)}</h3>${g.note ? `<p class="note">${esc(g.note)}</p>` : ""}${table(g.lines ?? [])}<div class="menu">${g.actions.map((a) => `<button data-svc="${esc(a.id)}" ${a.off ? `disabled title="${esc(a.off)}"` : ""}>${esc(a.label)}${a.amount ? ` <small>${esc(a.amount)}</small>` : ""}${a.off ? ` <small>· ${esc(a.off)}</small>` : ""}</button>`).join("")}</div>`).join("")}
      <div class="menu foot">${PARENT[svc.id] ? `<button data-svc="go:${PARENT[svc.id]}">← Geri</button>` : ""}<button class="primary" data-a="close">Çık</button></div></div>`;
    if (needs) $<HTMLInputElement>("svc-amount").focus();
    return;
  } else if (name === "fight") {
    const f = w.fight;
    if (!f) return closePanel();
    const p = w.player,
      moves = fightMoves(w),
      bar = (v: number, max: number, cls: string) => `<span class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, Math.round((100 * v) / max)))}%"></i></span>`;
    // what the last move did, so the panel can show the blow: the bars are compared with the round before
    const feel = fightSeen.round === f.round || f.round === 0 ? "" : `${p.stats.saglik < fightSeen.hp - 0.5 ? " hurt" : ""}${f.hp < fightSeen.foe - 0.5 ? " land" : ""}`;
    if (feel.includes("hurt")) audio.ui.hurt();
    else if (feel.includes("land")) audio.ui.hit();
    fightSeen = { round: f.round, hp: p.stats.saglik, foe: f.hp };
    const result: Record<string, string> = { yendi: "Kazandın.", yenildi: w.over ? "Hayat bitti." : "Yere serildin.", kacti: "Kaçtın.", yatisti: "Yatıştı.", korkuttu: "Geri çekildi.", verdi: "Canını kurtardın." };
    el.innerHTML = `<div class="sheet card fight${feel}" role="dialog" aria-label="Kavga"><p class="eyebrow">Kavga · ${f.done ? f.round : f.round + 1}. tur</p><h2>${esc(f.name)}${f.armed >= 2 ? " <small>bıçaklı</small>" : f.armed ? " <small>sopalı</small>" : ""}</h2>
      <div class="vs"><div><b>${esc(p.name)}</b>${bar(p.stats.saglik, 100, "hp")}<em>Sağlık ${Math.round(p.stats.saglik)}</em>${bar(p.energy, 100, "en")}<em>Nefes ${Math.round(p.energy)}</em></div>
      <div><b>${esc(f.name)}</b>${bar(f.hp, f.max, "foe")}<em>${f.hp <= 0 ? "yerde" : f.hp < f.max * 0.35 ? "sendeliyor" : f.hp < f.max * 0.7 ? "yaralı" : "ayakta"}</em></div></div>
      <div class="log" aria-live="polite">${f.log.map((l) => `<p>${esc(l)}</p>`).join("")}</div>
      ${f.done ? `<p class="said"><b>${result[f.done] ?? "Bitti."}</b>${f.hospital ? " Gözünü hastanede açacaksın." : ""}</p><div class="menu"><button class="primary" data-a="fightclose">Tamam</button></div>`
        : `<div class="menu moves">${moves.map((mv, i) => { const ch = moveChance(w, mv); return `<button data-move="${mv}" title="${esc(MOVE_LABELS[mv][1])}"><i>${i + 1}</i><b>${esc(MOVE_LABELS[mv][0])}</b>${ch === null ? "" : `<em>%${Math.round(ch * 100)}</em>`}<small>${esc(MOVE_LABELS[mv][1])}</small></button>`; }).join("")}</div>`}
      </div>`;
    const logEl = el.querySelector(".log");
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
    return;
  } else if (name === "pause") {
    el.innerHTML = `<div class="sheet card"><h2>Mola</h2><p>Daramcık seni bekliyor; saat ${clockText(minuteOf(w))}.</p>
      <div class="menu"><button class="primary" data-a="close">Devam et</button><button data-a="saves">Kaydet / Yükle</button><button data-a="journal">Defter</button><button data-a="photo">Fotoğraf modu</button><button data-a="help">Nasıl oynanır</button><button data-a="sound" aria-pressed="${audio.isOn()}">Ses: ${audio.isOn() ? "açık" : "kapalı"}</button><button data-a="music" aria-pressed="${audio.musicOn()}">Müzik: ${audio.musicOn() ? "açık" : "kapalı"}</button><button data-a="harsh" aria-pressed="${isHarsh()}" title="18+: Kaan, Cemo ve Sedat Reis küfürlü konuşur">Sert dil: ${isHarsh() ? "açık" : "kapalı"}</button><button data-a="quit">Ana menü</button></div></div>`;
  } else if (name === "help") {
    el.innerHTML = `<div class="sheet card"><h2>Nasıl oynanır</h2>
      <h3>Hareket</h3><p><b>WASD</b> ya da ok tuşlarıyla yürü, <b>Shift</b> ile koş. Yere tıklarsan karakterin oraya kendisi yürür.</p>
      <h3>Yakınlaştırma</h3><p>Fare tekerleği, trackpad'de iki parmakla kaydırma ya da sıkıştırma, <b>+</b> ve <b>−</b> tuşları ve haritanın yanındaki düğmeler görüntüyü yaklaştırıp uzaklaştırır. <b>0</b> ya da ortadaki düğme eski boyuna döndürür. Seçimin bu cihazda hatırlanır.</p>
      <h3>Mahalle</h3><p>Birinin yanına gelip <b>E</b>'ye bas: konuşur, tanışır, esnaftan alışveriş edersin. Sen konuşurken karşındaki bekler. Dükkânlara kapısından yürüyerek girersin.</p>
      <h3>Gün</h3><p>Acıkırsın ve yorulursun. Simit, çay, lokanta ya da bakkal işini görür. Banklara oturup dinlenebilir, akşam evindeki yatakta sabaha kadar uyuyabilirsin.</p>
      <h3>Geçim</h3><p>İş başındaki esnafa <b>“Yapılacak bir iş var mı?”</b> diye sor: sana bir emanet verir, iki saat içinde sahibine ulaştırırsan paranı alırsın. Aradığın kişinin başında sarı bir flama, haritada sarı bir halka olur. Rıhtımdaki boş olta yerlerinde <b>E</b> ile balık tut, kovan dolunca Kaptan'ın tezgâhına sat.</p>
      <h3>Selvili</h3><p>Caminin ötesinde, tramvayın son iki durağında Selvili var: salı günleri pazar kurulur, Çifte Hamam her gün açıktır, muhtarlık hafta içi dertlere bakar, akşamları halı sahada maç olur. Pazardan ya da bakkaldan haftalık erzak alıp evde ocağın başında <b>E</b> ile yemek pişirirsen lokantanın yarı fiyatına doyarsın.</p>
      <h3>Komşuluk</h3><p>Konuştukça, iş gördükçe, çay ısmarladıkça insanlar seni benimser; ahbap olduğun esnaf sana indirim yapar. Her ayın biri kira günüdür: ${tl(RENT)} kirayı ev sahibin Şükran Hanım'a elden ödersin.</p>
      <h3>Karanlık işler</h3><p><b>F</b> tuşu kimse bakmıyorken yapılanları açar: yankesicilik, tezgâhtan aşırma, kavga, gasp, haraç, mal satmak, gece dükkân soymak. Her biri iz bırakır. Tanık varsa aranırsın; yakalanırsan nezaret, duruşma ve belki hapis seni bekler. Sahaf Pasajı'ndaki avukat dosyana bakar.</p>
      <h3>Karakter</h3><p>Altı niteliğin var: <b>İrade, Beden, Zihin, Karizma, Sokak, Maske</b>. Yaptığın işle büyürler: koşmak ve yük taşımak Bedeni, sohbet ve ısmarlamak Karizmayı, banka, evrak ve kitap Zihni, alışkanlığa direnmek, kirayı vaktinde ödemek ve yatağında uyumak İradeyi, arka kapılar ve karanlık işler Sokağı, kimse fark etmeden iş çevirmek Maskeyi geliştirir. Her nitelik oyunda bir şeyi değiştirir: güçlü beden az yorulur, güçlü irade alışkanlığa geç yakalanır, maske dosyandaki delili zayıflatır.</p>
      <p>Her şey deneyim de kazandırır; seviye atladıkça bir <b>yetenek puanı</b> alırsın. <b>K</b> tuşu ya da sağ üstteki seviye rozeti yetenek ağacını açar: her nitelikte üç basamak var, basamak için nitelik 3, 5 ya da 7 olmalı.</p>
      <p>İtibar, tanınırlık, sosyallik, bürokratik güç, moral, sağlık ve güç de yaptıklarınla değişir; Defter'in <b>Karakter</b> sekmesinde görürsün.</p>
      <h3>Hikâyeler ve zar</h3><p>Mahallede altı kişinin hikâyesi var: Nuri amca, Kaan, Deniz, Cemo, Hasan abi ve Sedat Reis. Sırası gelenin başında sarı bir <b>!</b> görürsün; konuşunca sahne açılır. <b>🎲</b> işaretli seçenek bir niteliğe zar atar; şansın yanında yazar (ör. “Karizma 5 · %63”). Tutmasa da hikâye sürer, yalnız başka yöne gider. Tanıdığın herkese günde bir kez “gönlünü kazanmaya çalış” zarı atabilirsin. Hikâyelerin nasıl bittiğini mahalle hatırlar. Defter'in <b>Hikâyeler</b> sekmesinde hepsinin durumu yazar.</p>
      <h3>Kavga</h3><p>Kavga tur tur oynanır: yumruk, ağır vuruş, gard, kirli oyun, yatıştırma, kaçma. Her hamlenin tutma şansı yanında yazar; düğmeye ya da <b>1–7</b> tuşlarına bas. Sağlığın 12'nin altına inerse yere serilirsin. Gece yarısından sonra arka sokaklarda cebinde parayla yalnız yürürsen önün kesilebilir; bıçaklıya parayı vermek çoğu zaman en akıllıcasıdır, çünkü bıçak hayatı bitirebilir.</p>
      <h3>Yeni yerler</h3><p><b>Değirmen Kıraathanesi</b> (Değirmenaltı): çay içip etrafı dinlersin, tavla ve okey oynarsın. <b>Halı saha</b>: gündüz idman yapıp Beden'i büyütürsün. <b>Muhtarlığın alt katı</b>: perşembe 20:00'de toplantı; bir alışkanlığı bırakmak isteyenler için.</p>
      <h3>Sert dil (18+)</h3><p>Mola menüsündeki <b>Sert dil</b> düğmesi kapalıyken kimse küfretmez. Açarsan Kaan, Cemo ve Sedat Reis sokakta konuşulduğu gibi konuşur.</p>
      <h3>Çanta</h3><p><b>C</b> ile açılır. Bedenin kadar yük taşırsın; ağır bir şey sığmazsa bir şey bırakmalı ya da Sahaf Pasajı'nda Nurettin Bey'den sırt çantası almalısın. Kitap da ondan alınır: günde bir oturuş, bir bankta ya da bir çatı altında okunur.</p>
      <h3>Tramvay</h3><p>Çarşı Sokağı boyunca beş durak var: Martı, İskele Meydanı, Kanal, Değirmenaltı, Cami. Durak levhasının yanında <b>E</b> ile bin, ineceğin durağı seç. Bilet ${tl(TRAM_FARE)}; yolculuk birkaç dakika sürer, gece yarısından sabah altıya kadar sefer yok.</p>
      <h3>Fotoğraf modu</h3><p>Mola menüsünden (<b>Esc</b>) açılır. Oyun durur; saati, havayı ve mevsimi seçer, <b>WASD</b> ile gezip tekerlekle yaklaşır, <b>Kaydet</b> ile gördüğünü PNG olarak indirirsin. Seçtiklerin yalnızca fotoğraf içindir; oyunun kendi saati ve havası değişmez.</p>
      <h3>Kış</h3><p>Aralık sonundan şubat sonuna kar yatar. Sokakta kaldıkça üşürsün: enerjin daha çabuk düşer, uzun kalırsan moralin ve sağlığın da. Herhangi bir dükkâna ya da evine gir; çabucak ısınırsın.</p>
      <h3>Vapur</h3><div class="times">${FERRIES.map((a) => `<span>${clockText(a)}</span>`).join("")}</div>
      <div class="menu"><button class="primary" data-a="${world && Object.keys(world.player.done).length === 0 && world.tick < 400 ? "close" : "pause"}">Geri</button></div></div>`;
  } else if (name === "saves") {
    const metas = listSlots(store);
    const row = (slot: string, label: string) => {
      const meta = metas.find((x) => x.slot === slot);
      const ok = !!meta && slotOk(store, slot),
        info = meta ? `${esc(meta.name)} · ${dateText(meta.minute)} ${clockText(meta.minute)}${ok ? "" : " · eski sürüm, açılmaz"}` : "boş";
      return `<div class="slot"><span><b>${label}</b> · ${info}</span>${slot === "auto" ? "" : `<button data-save="${slot}">Kaydet</button>`}<button data-load="${slot}" ${ok ? "" : "disabled"}>Yükle</button></div>`;
    };
    el.innerHTML = `<div class="sheet card"><h2>Kayıtlar</h2><p>Oyun her saat başı kendiliğinden kaydedilir. Kayıtlar yalnız bu tarayıcıda durur.</p>
      ${row("auto", "Otomatik")}${row("1", "1. kayıt")}${row("2", "2. kayıt")}${row("3", "3. kayıt")}
      <div class="menu"><button class="primary" data-a="pause">Geri</button></div></div>`;
  } else {
    const p = w.player,
      m0 = minuteOf(w);
    // chapters already behind you, the one you are in and the one after it; the rest stay a surprise
    const at = CHAPTERS.indexOf(nextGoal(w)?.chapter ?? CHAPTERS[CHAPTERS.length - 1]);
    const goals = CHAPTERS.slice(0, at + 2).map((ch) => `<h3>${esc(ch)}</h3>${GOALS.filter((g) => g.chapter === ch).map((g) => `<div class="check ${goalMet(w, g) ? "done" : ""}"><i></i><span>${esc(g.text(w))}</span></div>`).join("")}`).join("") + (at + 2 < CHAPTERS.length ? `<p class="note">Daha ileride ${CHAPTERS.length - at - 2} bölüm daha var.</p>` : "");
    const left = p.rent.due - m0;
    const purse = `<h3>Cüzdan</h3><div class="times"><span>Cüzdan ${tl(p.money)}</span><span>Banka ${tl(p.fin.bank)}</span><span>Net varlık ${tl(netWorth(w))}</span><span>Kovada ${p.fish} balık</span><span>Teslim edilen iş ${p.done.errand ?? 0}</span><span>${p.rent.owed ? `Kira borcu ${tl(p.rent.owed)}` : `Kira gününe ${Math.floor(left / DAY)} gün ${Math.floor((left % DAY) / 60)} saat`}</span></div>`;
    const people = w.npcs
      .filter((n) => p.met[n.id])
      .sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))
      .map((n) => `<div class="item"><b>${esc(n.title)}</b><em>${relLabel(n.rel.player ?? 0)}</em><span>${esc(n.job ? n.job.label : "mahalleli")} · ${n.age} yaşında</span>${BIO[n.id].slice(0, p.met[n.id].facts).map((f) => `<q>${esc(f)}</q>`).join("")}</div>`)
      .join("");
    const log = [...w.feed].reverse().slice(0, 14).map((f) => `<div class="item"><span>${clockText(f.m)} · ${dateText(f.m, false)}</span><q>${esc(f.text)}</q></div>`).join("");
    const origin = ORIGINS.find((o) => o.id === p.bio.origin)!,
      faith = FAITHS.find(([id]) => id === p.bio.faith)![1],
      born = dateOf(m0).y - p.bio.age;
    const r = p.rpg,
      traits = r.traits.map((id) => TRAITS.find((t) => t.id === id)?.label ?? id).join(", ");
    const sheet = `<div class="sheet-lvl"><b>Seviye ${r.level}</b><span class="bar"><i style="width:${Math.round((100 * r.xp) / levelNeed(r.level))}%"></i></span><em>${Math.floor(r.xp)}/${levelNeed(r.level)} deneyim${r.points ? ` · <button data-tab="skills" class="link">${r.points} yetenek puanın var</button>` : ""}</em></div>
      <p>Huyların: ${esc(traits || "—")} · Çanta: ${loadText(p)}</p>
      ${ATTRS.map((a) => `<div class="stat attr"><b>${ATTR_LABELS[a][0]}</b><span class="pips">${Array.from({ length: 10 }, (_, i) => `<i class="${i < r.attr[a] ? "on" : ""}"></i>`).join("")}</span><em>${r.attr[a]}/10${r.attr[a] < 10 ? ` · ${Math.floor(r.axp[a])}/${attrNeed(r.attr[a])}` : ""}</em><small>${esc(ATTR_LABELS[a][1])}</small></div>`).join("")}<h3>Hâl ve şan</h3>`;
    const tree = `<p class="note">Seviye atladıkça bir puan kazanırsın. Her nitelik kolunda üç basamak var; basamak için nitelik 3, 5 ya da 7 olmalı. Nitelikler yaptığın işle büyür.</p>${perkMsg ? `<p class="said" role="status">${esc(perkMsg)}</p>` : ""}
      <div class="tree">${ATTRS.map((a) => `<div class="branch"><h4>${ATTR_LABELS[a][0]} <small>${r.attr[a]}</small></h4>${PERKS.filter((k) => k.attr === a).map((k) => { const got = r.perks.includes(k.id), why = perkBlock(p, k.id); return `<button data-perk="${k.id}" class="perk ${got ? "got" : why ? "locked" : "ready"}" ${got || why ? "aria-disabled=\"true\"" : ""}><b>${esc(k.label)}</b><small>${esc(k.text)}</small><em>${got ? "öğrenildi" : why ?? "öğren · 1 puan"}</em></button>`; }).join("")}</div>`).join("")}</div>`;
    const self = `${sheet}<p>${esc(origin.label)} · ${p.bio.age} yaşında (${born} doğumlu) · ${esc(faith)}</p>${STAT_KEYS.map((k) => `<div class="stat"><b>${STAT_LABELS[k][0]}</b><span class="bar"><i style="width:${Math.max(2, Math.round(p.stats[k]))}%"></i></span><em>${Math.round(p.stats[k])} · ${grade(p.stats[k])}</em><small>${STAT_LABELS[k][1]}</small></div>`).join("")}`;
    const stories = STORY_PEOPLE.map((id) => {
      const l = storyLine(w, id),
        state = `<em>${l.head}</em> ${esc(l.text)}`;
      return `<div class="row story"><b>${esc(STORY_NAMES[id])}</b><span>${state}</span></div>`;
    }).join("");
    const body = tab === "stories" ? `<p class="note">Altı kişinin hikâyesi var. Sırası gelen kişinin başında sarı bir ünlem görürsün; konuşunca sahne açılır. 🎲 işaretli seçenekler bir niteliğe zar atar; şansı yanında yazar.</p><div class="list">${stories}</div>` : tab === "skills" ? tree : tab === "self" ? self : tab === "people" ? `<div class="list">${people || "<p>Henüz kimseyle tanışmadın. Birinin yanına gidip E'ye bas.</p>"}</div>` : tab === "log" ? `<div class="list">${log}</div>` : `${goals}${purse}<h3>Vapur saatleri</h3><div class="times">${FERRIES.map((a) => `<span>${clockText(a)}</span>`).join("")}</div>`;
    el.innerHTML = `<div class="sheet card"><h2>Defter</h2><p>${esc(p.name)} · Martı Apartmanı · ${Object.keys(p.met).length}/${PEOPLE.length} komşu</p>
      <div class="tabs">${[["goals", "Hedefler"], ["self", "Karakter"], ["skills", `Yetenekler${p.rpg.points ? ` (${p.rpg.points})` : ""}`], ["stories", "Hikâyeler"], ["people", "Tanıdıklar"], ["log", "Mahalle"]].map(([id, label]) => `<button data-tab="${id}" class="${tab === id ? "on" : ""}">${label}</button>`).join("")}</div>
      ${body}<div class="menu"><button class="primary" data-a="close">Kapat</button><button data-svc="go:canta">Üstündekiler (C)</button><button data-svc="go:hayat">Hayat (H)</button></div></div>`;
  }
  el.querySelector<HTMLButtonElement>("button.primary")?.focus({ preventScroll: true });
}

$("hud-level").onclick = () => {
  const w = ready();
  if (w) press(w, "KeyK");
};
$("menu-button").onclick = () => {
  if (mode === "play" && !panel && !world?.convo) openPanel("pause");
};
$("panel").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
  if (!b || !world) return;
  const a = b.dataset.a;
  audio.ui.pick();
  if (b.dataset.move && world) {
    fightAct(world, b.dataset.move as Move);
    openPanel("fight");
  } else if (a === "fightclose" && world) {
    fightClose(world);
    closePanel();
  } else if (a === "close") closePanel();
  else if (a === "sound") {
    audio.setOn(!audio.isOn());
    openPanel("pause");
  } else if (a === "music") {
    audio.setMusic(!audio.musicOn());
    openPanel("pause");
  } else if (a === "harsh") {
    setHarsh(!isHarsh());
    try {
      localStorage.setItem(HARSH_KEY, isHarsh() ? "1" : "0");
    } catch {
      /* storage may be unavailable; the switch still holds for this visit */
    }
    openPanel("pause");
  } else if (a === "quit") toTitle();
  else if (a === "photo") photoOpen();
  else if (a) openPanel(a);
  else if (b.dataset.svc) {
    const id = b.dataset.svc,
      box = document.getElementById("svc-amount") as HTMLInputElement | null,
      money = world.player.money;
    svc.amount = box?.value ?? "";
    if (id.startsWith("go:")) openService(id.slice(3));
    else {
      const said = serviceAct(world, svc.id, id, parseAmount(svc.amount));
      const now = performance.now(),
        diff = world.player.money - money;
      if (diff) floats.push({ text: `${diff > 0 ? "+" : "−"}${tl(Math.abs(diff))}`, x: world.player.x, y: world.player.y, born: now, col: diff > 0 ? "#9be7a8" : "#ffd27a" });
      // whatever takes the player away for a while (a tram ride, a match, the bath-house, a cell) happens out in the
      // world, not at a counter: close the panel and say what happened in a toast
      if (world.player.held) {
        world.toast = { text: said, tick: world.tick };
        closePanel();
      } else openService(svc.id, said);
    }
  } else if (b.dataset.tab) {
    perkMsg = "";
    openPanel("journal", b.dataset.tab);
  } else if (b.dataset.perk) {
    perkMsg = learnPerk(world, b.dataset.perk);
    openPanel("journal", "skills");
  }
  else if (b.dataset.save) {
    writeSlot(store, b.dataset.save, world, minuteOf(world), Date.now());
    openPanel("saves");
  } else if (b.dataset.load) load(b.dataset.load);
});

function autosave(w: World): void {
  const hour = Math.floor(minuteOf(w) / 60);
  if (hour === lastAutosaveHour || w.convo) return;
  if (lastAutosaveHour !== -1) writeSlot(store, "auto", w, minuteOf(w), Date.now());
  lastAutosaveHour = hour;
}

function load(slot: string): boolean {
  try {
    const w = readSlot(store, slot);
    if (!w) return false;
    begin(w);
    return true;
  } catch (err) {
    $("boot").textContent = err instanceof Error ? err.message : "Kayıt açılamadı.";
    return false;
  }
}

// ---- title and character creation ----------------------------------------------------------
function begin(w: World): void {
  world = w;
  mode = "play";
  paused = false;
  panel = null;
  prev.clear();
  auto = null;
  keys.clear();
  acc = 0;
  lastArea = "";
  lastAutosaveHour = -1;
  toastTick = w.toast ? w.toast.tick : -1;
  view.x = w.player.x;
  view.y = w.player.y;
  $("title").hidden = true;
  $("panel").hidden = true;
  $("hud").hidden = false;
}

function toTitle(): void {
  if (world) writeSlot(store, "auto", world, minuteOf(world), Date.now());
  mode = "title";
  world = null;
  paused = false;
  panel = null;
  $("panel").hidden = true;
  $("hud").hidden = true;
  $("talk").hidden = true;
  $("sleep").hidden = true;
  $("title").hidden = false;
  $("creator").hidden = true;
  $("menu").hidden = false;
  refreshContinue();
}

/** Lives this version can open, newest first. Older ones stay listed in the save panel but cannot be loaded. */
const openable = () => listSlots(store).filter((m) => slotOk(store, m.slot)).sort((a, b) => b.savedAt - a.savedAt);
function refreshContinue(): void {
  const ok = openable(),
    old = listSlots(store).length - ok.length;
  $<HTMLButtonElement>("continue").disabled = ok.length === 0;
  if (old && !ok.length && mode === "title") $("boot").textContent = OLD_SAVE;
}

const STYLE_NAMES: [number, string][] = [[0, "Kısa"], [1, "Yana taralı"], [5, "Kıvırcık"], [2, "Uzun"], [8, "At kuyruğu"], [3, "Topuz"], [9, "Bere"]];
function creator(): void {
  const palettes: Record<string, string[]> = { skin: SKIN, hair: HAIR, top: TOPS, bottom: BOTTOMS };
  document.querySelectorAll<HTMLElement>(".swatches").forEach((row) => {
    const k = row.dataset.k as keyof Look;
    row.innerHTML = k === "style"
      ? STYLE_NAMES.map(([v, label]) => `<button type="button" data-v="${v}" class="${look.style === v ? "on" : ""}">${label}</button>`).join("")
      : palettes[k].map((col, v) => `<button type="button" data-v="${v}" style="background:${col}" class="${look[k] === v ? "on" : ""}" aria-label="${k} ${v + 1}"></button>`).join("");
    row.onclick = (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
      if (!b) return;
      look = { ...look, [k]: Number(b.dataset.v) };
      creator();
    };
  });
  const originSel = $<HTMLSelectElement>("origin"),
    faithSel = $<HTMLSelectElement>("faith");
  if (!originSel.options.length) {
    originSel.innerHTML = `<option value="">Rastgele · kader ne verirse</option>${ORIGINS.map((o) => `<option value="${o.id}">${esc(o.label)} · ${tl(o.money)}</option>`).join("")}`;
    faithSel.innerHTML = FAITHS.map(([id, label]) => `<option value="${id}">${esc(label)}</option>`).join("");
    originSel.onchange = () => creator();
  }
  $("origin-text").textContent = ORIGINS.find((o) => o.id === originSel.value)?.text ?? "Geçmişini, yaşını ve cebindeki parayı kader belirler. Her yeni hayat başka başlar.";
  creatorRpg();
  const c = $<HTMLCanvasElement>("preview").getContext("2d")!;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, 220, 300);
  const g = c.createLinearGradient(0, 0, 0, 300);
  g.addColorStop(0, "#24375a");
  g.addColorStop(1, "#16223a");
  c.fillStyle = g;
  c.fillRect(0, 0, 220, 300);
  c.translate(110, 262);
  c.scale(5, 5);
  drawPerson(c, 0, 0, { look, fx: 1, fy: 0.5, moving: false, act: "idle", t: 0, phase: 0, sit: false });
}

/** The creator's traits and attribute points. A random background adds its own points when it is rolled. */
function creatorRpg(): void {
  const origin = $<HTMLSelectElement>("origin").value,
    base = startAttrs(origin, picked),
    free = freePoints(picked);
  // a trait taken away can leave more points spent than there are, or an attribute over the cap
  for (const a of ATTRS) spend[a] = Math.max(0, Math.min(spend[a], START_CAP - base[a]));
  while (spent() > free) {
    const a = ATTRS.filter((x) => spend[x] > 0).pop()!;
    spend[a]--;
  }
  $("trait-left").textContent = `${picked.length}/${TRAIT_COUNT} seçildi`;
  $("traits").innerHTML = TRAITS.map((t) => `<button type="button" data-trait="${t.id}" class="${picked.includes(t.id) ? "on" : ""}" aria-pressed="${picked.includes(t.id)}" title="${esc(t.text)}">${esc(t.label)}</button>`).join("");
  $("trait-text").textContent = picked.length ? picked.map((id) => { const t = TRAITS.find((x) => x.id === id)!; return `${t.label}: ${t.text}`; }).join("  ·  ") : "İki huy seç. Her biri bir şey verir, bir şey alır.";
  $("free-left").textContent = `${free - spent()} puan kaldı${origin ? "" : " · rastgele geçmiş kendi puanını ekler"}`;
  $("attrs").innerHTML = ATTRS.map((a) => {
    const v = base[a] + spend[a];
    return `<div class="attr-row"><b title="${esc(ATTR_LABELS[a][1])}">${ATTR_LABELS[a][0]}</b><span class="pips" aria-label="${v}/10">${Array.from({ length: 10 }, (_, i) => `<i class="${i < base[a] ? "on" : i < v ? "add" : ""}"></i>`).join("")}</span><button type="button" data-attr="${a}" data-d="-1" aria-label="${ATTR_LABELS[a][0]} azalt" ${spend[a] ? "" : "disabled"}>−</button><button type="button" data-attr="${a}" data-d="1" aria-label="${ATTR_LABELS[a][0]} artır" ${spent() < free && v < START_CAP ? "" : "disabled"}>+</button></div>`;
  }).join("");
}
$("traits").onclick = (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-trait]");
  if (!b) return;
  const id = b.dataset.trait!;
  picked = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id].slice(-TRAIT_COUNT);
  creatorRpg();
};
$("attrs").onclick = (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-attr]");
  if (!b || b.disabled) return;
  spend[b.dataset.attr as Attr] += Number(b.dataset.d);
  creatorRpg();
};
$("rpg-roll").onclick = () => {
  const pool = [...TRAITS];
  picked = [];
  while (picked.length < TRAIT_COUNT) picked.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id);
  spend = { irade: 0, beden: 0, zihin: 0, karizma: 0, sokak: 0, maske: 0 };
  const base = startAttrs($<HTMLSelectElement>("origin").value, picked);
  for (let left = freePoints(picked), guard = 0; left > 0 && guard < 99; guard++) {
    const a = ATTRS[Math.floor(Math.random() * ATTRS.length)];
    if (base[a] + spend[a] < START_CAP) {
      spend[a]++;
      left--;
    }
  }
  creatorRpg();
};

$("new").onclick = () => {
  $("menu").hidden = true;
  $("creator").hidden = false;
  creator();
  $<HTMLInputElement>("name").focus();
};
$("creator-back").onclick = () => {
  $("creator").hidden = true;
  $("menu").hidden = false;
};
$("continue").onclick = () => {
  const newest = openable()[0];
  if (newest) load(newest.slot);
};
$<HTMLFormElement>("creator").onsubmit = (e) => {
  e.preventDefault();
  const name = $<HTMLInputElement>("name").value.trim();
  if (!/^[\p{L}\p{N} '-]{2,16}$/u.test(name)) {
    $("creator-error").textContent = "Adın 2–16 harf ya da rakam olmalı.";
    return;
  }
  if (picked.length !== TRAIT_COUNT) {
    $("creator-error").textContent = `${TRAIT_COUNT} huy seç (ya da "Rastgele doldur"a bas).`;
    return;
  }
  if (spent() < freePoints(picked)) {
    $("creator-error").textContent = `${freePoints(picked) - spent()} nitelik puanın duruyor; dağıt.`;
    return;
  }
  $("creator-error").textContent = "";
  const age = Number($<HTMLInputElement>("age").value);
  begin(createWorld((Date.now() % 2147483000) + 1, name, look, true, {
    origin: $<HTMLSelectElement>("origin").value || undefined,
    faith: $<HTMLSelectElement>("faith").value,
    age: age >= 18 && age <= 70 ? age : undefined,
    traits: picked,
    spend,
  }));
  openPanel("intro");
};

// ---- input ---------------------------------------------------------------------------------
/** The game's own actions, by the key that does them: the keyboard, the bar's buttons and the prompt all come here. */
function press(w: World, code: string): boolean {
  if (code === "KeyE") {
    const t = findTarget(w);
    if (t?.kind === "svc") openService(t.id);
    else interact(w);
    return true;
  }
  if (code === "KeyJ") {
    openPanel("journal");
    return true;
  }
  if (code === "KeyK") {
    openPanel("journal", "skills");
    return true;
  }
  if (code === "KeyC" || code === "KeyH" || code === "KeyF") {
    openService(code === "KeyC" ? "canta" : code === "KeyH" ? "hayat" : "suc");
    return true;
  }
  return false;
}
const ready = (): World | null => (mode === "play" && world && !photo && !panel && !world.convo ? world : null);
$("prompt").addEventListener("click", (e) => {
  (e.currentTarget as HTMLElement).blur(); // so that Enter afterwards is the game's, not the button's
  const w = ready();
  if (w) press(w, "KeyE");
});
document.querySelector(".keys")!.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-key]"),
    w = ready();
  b?.blur();
  if (b && w) press(w, b.dataset.key!);
});
document.addEventListener("keydown", (e) => {
  if ((e.target as HTMLElement).matches?.("input")) return;
  if (mode !== "play" || !world) return;
  const w = world;
  if (photo) {
    // the keys frame the picture and nothing else
    if (e.code === "Escape") photoClose();
    else if (/^Key[WASD]$/.test(e.code)) photoKeys.add(e.code);
    else return; // Tab, Space and Enter still work the controls
    e.preventDefault();
    return;
  }
  if (e.code === "Escape") {
    e.preventDefault();
    if (panel === "fight") {
      if (w.fight?.done) {
        fightClose(w);
        closePanel();
      }
    } else if (w.convo) talkEnd(w);
    else if (panel) closePanel();
    else openPanel("pause");
    return;
  }
  if (panel === "fight" && w.fight) {
    const moves = fightMoves(w),
      n = Number(e.key);
    if (w.fight.done && (e.code === "Enter" || e.code === "Space")) {
      fightClose(w);
      closePanel();
    } else if (n >= 1 && n <= moves.length) {
      fightAct(w, moves[n - 1]);
      openPanel("fight");
    }
    e.preventDefault();
    return;
  }
  if (panel) {
    if (panel !== "svc" && (e.code === "KeyJ" || e.code === "Tab")) {
      e.preventDefault();
      closePanel();
    }
    return;
  }
  if (e.key === "+" || e.key === "=" || e.code === "NumpadAdd" || e.key === "-" || e.key === "_" || e.code === "NumpadSubtract" || e.key === "0") {
    e.preventDefault();
    zoomTo(e.key === "0" ? 1 : zoomGoal * (e.key === "+" || e.key === "=" || e.code === "NumpadAdd" ? 1.15 : 1 / 1.15));
    return;
  }
  if (w.convo) {
    const n = Number(e.key);
    if (n >= 1 && n <= w.convo.opts.length) choose(w, w.convo.opts[n - 1].id);
    e.preventDefault();
    return;
  }
  if (e.repeat) return;
  if (press(w, e.code === "Enter" ? "KeyE" : e.code === "Tab" ? "KeyJ" : e.code)) {
    e.preventDefault();
    return;
  }
  keys.add(e.code);
  if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
});
document.addEventListener("keyup", (e) => keys.delete(e.code));
window.addEventListener("blur", () => keys.clear());
document.addEventListener("visibilitychange", () => {
  keys.clear();
  last = performance.now();
});
window.addEventListener("resize", () => renderer.resize());
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  // a mouse wheel notch is about 100 pixels; a trackpad sends many small steps; a pinch arrives as a
  // wheel with the Ctrl key held and small steps that should count for more
  const px = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1),
    k = Math.max(0.8, Math.min(1.25, Math.exp(-px * (e.ctrlKey ? 0.01 : 0.0016))));
  if (photo) photo.zoom = Math.max(0.45, Math.min(2.6, photo.zoom * k));
  else zoomTo(zoomGoal * k);
}, { passive: false });
$("zoom").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-z]");
  if (!b) return;
  b.blur();
  const z = b.dataset.z;
  zoomTo(z === "in" ? zoomGoal * 1.15 : z === "out" ? zoomGoal / 1.15 : 1);
});
canvas.addEventListener("click", (e) => {
  if (mode !== "play" || !world || panel || world.convo || photo) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1),
    r = canvas.getBoundingClientRect();
  const [tx, ty] = renderer.pick((e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr);
  if (isOpen(Math.floor(tx), Math.floor(ty))) auto = [tx, ty];
});

// ---- boot ----------------------------------------------------------------------------------
renderer.resize();
$<HTMLButtonElement>("new").disabled = false;
$("boot").textContent = "";
refreshContinue();
requestAnimationFrame(frame);

if (qa) {
  Object.assign(window, {
    __se: {
      world: () => world,
      /** Start a fight with a stranger, for the bot. */
      fight: (foe: { name: string; skill: number; armed?: number }) => world && startFight(world, foe, "darp", false),
      mode: () => mode,
      errors: () => errors,
      target: () => (world ? findTarget(world) : null),
      venue: () => (world ? (venueAt(world.player.x, world.player.y)?.id ?? null) : null),
      goto: (x: number, y: number) => {
        auto = [x, y];
      },
      arrived: () => auto === null,
      speed: (v: number) => {
        speed = Math.max(0.25, Math.min(16, v));
      },
      minute: () => (world ? minuteOf(world) : 0),
      /** Show the district as on a day of the year (month, day); 0 goes back to the game's own date. */
      season: (mo: number, d = 15) => showSeason(mo, d),
      /** Every resident's portrait on one sheet, as a data URL: for looking the cast over. */
      portraits: () => {
        const cv = document.createElement("canvas"),
          cols = 9,
          px = 144;
        cv.width = cols * px;
        cv.height = Math.ceil(PEOPLE.length / cols) * px;
        const c2 = cv.getContext("2d")!,
          one = document.createElement("canvas");
        one.width = one.height = px;
        PEOPLE.forEach((q, i) => {
          drawPortrait(one.getContext("2d")!, q.look, px);
          c2.drawImage(one, (i % cols) * px, Math.floor(i / cols) * px);
        });
        return cv.toDataURL("image/png");
      },
      attractTo: (tod: number) => {
        while (todOf(minuteOf(attract)) !== tod) step(attract);
      },
      skipTo: (tod: number) => {
        if (world) while (todOf(minuteOf(world)) !== tod) step(world);
      },
      look: (x: number, y: number, z = 1) => {
        mode = "title";
        $("title").hidden = true;
        cam = [x, y, z];
      },
      rain: (on: boolean) => {
        const w = current();
        w.weather = on ? { kind: "rain", from: 0, to: 1e9 } : { kind: "clear", from: 0, to: 0 };
      },
      zoom: () => ({ goal: zoomGoal, user: zoomUser, view: view.zoom }),
      sound: () => ({ on: audio.isOn(), state: audio.state(), music: audio.musicOn(), mood: audio.mood() }),
      perf: () => {
        const sorted = [...drawMs].sort((a, b) => a - b);
        return { frames: sorted.length, median: sorted[Math.floor(sorted.length / 2)] ?? 0, p95: sorted[Math.floor(sorted.length * 0.95)] ?? 0 };
      },
      hm,
    },
  });
}
