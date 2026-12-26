import type { World } from "../core/types.ts";
import { CHAPTERS, GOALS, goalMet, nextGoal } from "../sim/goals.ts";
import { DAY, DAY_NAMES, START_MIN, TPM, clockText, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { amountOf, count, r2, tl, tlShort, typed as ofToday } from "../core/money.ts";
import { PENSION, ageOf, ownToAnswer } from "../sim/career.ts";
import { LEVELS } from "../world/schools.ts";
import { serviceAtStart } from "../sim/service.ts";
import { STAT_KEYS, STAT_LABELS, grade } from "../sim/stats.ts";
import { PARENT, serviceAct, serviceView } from "../sim/services.ts";
import { bodyLine } from "../sim/vice.ts";
import { doing, handOver } from "../sim/routine.ts";
import { beginPass, endPass, passMinute, passWhy, resumePass, type Go, type Stop } from "../sim/pass.ts";
import type { Run } from "./time.ts";
import { netWorth } from "../sim/finance.ts";
import { BUILDINGS, SERVICES, SHOP_ROOMS, SPOTS, W, H, areaName, homeName, homeOfTier, isOpen, roomAt, venueAt } from "../world/map.ts";
import { createWorld, DEFAULT_LOOK } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { FERRIES } from "../sim/ferry.ts";
import { BUCKET, LANDLORD, dative, findTarget, interact, talkChoose, talkEnd, talkStart, type Target } from "../sim/player.ts";
import { yearLines } from "../sim/days.ts";
import { chaseNow, pullOver } from "../sim/chase.ts";
import { tablePic } from "./caper.ts";
import { meetNow } from "../sim/garage.ts";
import { FAITHS, ORIGINS, PEOPLE, RENT, WOMEN, isi } from "../world/people.ts";
import { type Lead, type Need, leadOf, leadOpts, needOf } from "../sim/guide.ts";
import { openingStart } from "../sim/opening.ts";
import { findPath } from "../sim/path.ts";
import type { Mark } from "./citymap.ts";
import { icon, iconCanvas, iconUrl, logo, paintIcons } from "./icons.ts";
import { createStick, hostInsets, watchHand, watchPicture } from "./touch.ts";
import { wayPoint } from "./way.ts";
import { driveTo, steerTo } from "../sim/autopilot.ts";
import { hangUp, sender, unread } from "../sim/phone.ts";
import { allHere, whenHere } from "../core/late.ts";
import { HALLER } from "../world/duygu.ts";
import { HAL_LABELS, bench as workbench, pan, stage } from "../sim/hal.ts";
import { aksBench } from "../sim/aksam.ts";
import { disBench } from "../sim/dis.ts";
import { mikCal, resimYap } from "../sim/hobi.ts";
import { KADRAJ, albume } from "../sim/zanaat.ts";
import {
  ROLL_MS, cityAt, cityX, closet, closetPage, closetPress, desk, drawCity, drawMini, duvar, elDurum, elKendi, elKey, elOyna, elOynuyor, face as faceTag, goodPic, gorulen, halBas, kol, kolBakildi, kolDugme, kolPage, kolPress, lifeCard, lifeReel, mountCreator, passPage, passStep, phonePage, phonePress, placeIcon, places, ringPic, rollDie, runPress,
  sendLife, sendPage, sendPhoto, sendPress, sendingOver, sendingWork, spotOf, tel, timePage, timePress, alinti, workPage, workPress, yuzDurum, yuzles, yuzlesKey, yuzlesiyor, zaman,
} from "./pages.ts";
import { zanaatPic } from "./zanaat.ts";
import { egriPic } from "./habit.ts";
import { KINDS, horn, rideOf, roadNear } from "../sim/wheels.ts";
import { aimShort } from "../sim/aims.ts";
import { bondWord, memoryShort } from "../sim/memory.ts";
import { reach } from "../sim/gossip.ts";
import { handOf } from "../sim/crew.ts";
import { ware } from "./wares.ts";
import { decor, decorBar, decorFrame, decorPress, decorTap } from "./decor.ts";
import { atShop, handsOn, shopName, stepOut, tend } from "../sim/shop.ts";
import { atHome, stepClear } from "../sim/house.ts";
import { omurOf } from "../sim/fate.ts";
import { OLD_SAVE, decodeSave, encodeSave, listSlots, readSlot, setAside, slotState } from "../sim/save.ts";
import { endPage, heirPress, tablePage } from "./heir.ts";
import { bornAs } from "../sim/comers.ts";
import { edebIz, kart, yerSoz } from "../sim/edebiyat.ts";
import { radyoBas } from "./edebiyat.ts";
import { conkBas } from "./cakisma.ts";
import { NO_ROOM, atStake, damaged, fromFile, heldOnly, keep, openable, store, toFile, seal, sealed } from "./keep.ts";
import { BIO } from "../world/lines.ts";
import { brawlPose, createRenderer, type View } from "../render/renderer.ts";
import { heatStars, heatWord } from "../sim/crime.ts";
import { aranan } from "../sim/tani.ts";
import { gorusNow } from "../sim/gorus.ts";
import { TRAM_FARE, TRAM_STOPS, rideX } from "../sim/tram.ts";
import { DOLU, ekmekSaati, yasak } from "../core/genelge.ts";
import { isWinter, showSeason } from "../core/season.ts";
import { createAudio } from "./audio.ts";
import { FACE, LADY, type Mood, drawFace, faceLook, portrait } from "../render/folk.ts";
import { createFeel } from "./feel.ts";
import { fightAct, fightClose, fightMoves, moveChance, moveWords, startFight, type Move } from "../sim/fight.ts";
import { STORY_NAMES, STORY_PEOPLE, isHarsh, setHarsh, storyLine } from "../sim/story.ts";
import { ATTRS, ATTR_LABELS, PERKS, TRAITS, attrNeed, learnPerk, levelNeed, perkBlock } from "../sim/rpg.ts";
import { esc } from "./esc.ts";
import { paperPage, posta, postaPress } from "./fame.ts";
import { kartRow, raf, rafPage, waveRow } from "./quarter.ts";
import { uzakta } from "./yol.ts";
import { sozBas, sozCiz, sozTus } from "./soz.ts";

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
/** The same, with the die drawn as this game draws it and not as the device would. */
const rich = (s: string): string => esc(s).replace(/🎲 ?/gu, `${icon("zar", 1)}<span class="hush">🎲</span> `);
/** A line one can press, with the odds of its roll in a box of their own at the end. */
const withOdds = (label: string): string => {
  const [, says, odds] = /^(.*?)(?:\s{2}🎲 (.*))?$/su.exec(label)!;
  return esc(says) + (odds ? `<em class="odds"><span class="hush">🎲 </span>${esc(odds)}</em>` : "");
};
const TICK_MS = 1000 / TPM;
const qa = new URLSearchParams(location.search).get("qa") === "1";

// ---- state -------------------------------------------------------------------------------
const canvas = $<HTMLCanvasElement>("view");
// One picture: the painted 2D view. (A lit WebGL view was removed in December 2026: on the owner's Apple M2 it held
// 29 frames a second with 100 ms stalls where this view holds 60.) The old graphics choice is forgotten.
const renderer = createRenderer(canvas);
store.removeItem("tariklab.social-engine.gfx");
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
let zoomMood = 1,
  zoomRide = 1;
// photograph mode: the game stands still while the player picks the hour, the weather, the season and the frame
let photo: { tod: number; weather: "clear" | "cloudy" | "rain"; season: number; x: number; y: number; zoom: number; save: "" | "foto" | "gif"; people: boolean } | null = null;
const PHOTO_SEASONS: [number, number][] = [[0, 0], [4, 22], [7, 15], [10, 28], [1, 15]];
const photoKeys = new Set<string>();
const prev = new Map<string, [number, number]>();
const keys = new Set<string>();
/** Where the player was asked to walk, and what they were asked to do there. */
type Aim = { kind: "npc"; id: string } | { kind: "at"; x: number; y: number };
type Walk = { x: number; y: number; aim: Aim | null; run: boolean; still: number; lx: number; ly: number };
let auto: Walk | null = null;
/** Days being let go by (ui/time.ts), when the street is to be glimpsed next and when the life was last written down meanwhile. */
let run: Run | null = null,
  /** From where the street is watched meanwhile: one spot, so that the houses are drawn once and only the people and the light go by. */
  bench: [number, number] = [0, 0],
  /** The next picture is taken from where the player is now, not on the way there. */
  snap = false,
  glimpsed = 0,
  jotted = 0;
let arrived: Aim | null = null;
let cam: [number, number, number] | null = null; // QA: a fixed camera for screenshots
let target: Target | null = null;
let lastHud = 0;
let moodShown = "";
let lastArea = "";
let areaUntil = 0;
let toastTick = -1;
let toastUntil = 0;
let typed = { text: "", shown: 0, at: 0, key: "" };
/** What to do next and what the body cannot wait for, looked up a few times a second: the card, the street, the edge of
 * the screen and both maps all point at the same place. */
let lead: Lead | null = null;
let need: Need | null = null;
let trail: [number, number][] = [];
let leadSeen = 0;
/** The way there on the pavement can be switched off in the pause menu. */
const WAY_KEY = "tariklab.social-engine.way";
let showWay = store.getItem(WAY_KEY) !== "0";
/** The fight as the panel last drew it. */
let fightSeen = { round: -1, hp: 0, foe: 0, dealt: 0, taken: 0 };
let lastAutosaveHour = -1;
/** Rough language (18+) is off unless the player turned it on. */
const HARSH_KEY = "tariklab.social-engine.harsh";
whenHere(
  () => setHarsh(store.getItem(HARSH_KEY) === "1"),
  () => undefined,
  () => undefined,
);
const errors: string[] = [];
const drawMs: number[] = [];
const floats: { text: string; x: number; y: number; born: number; col: string; size?: number }[] = [];
window.addEventListener("error", (e) => errors.push(String(e.message)));
window.addEventListener("unhandledrejection", (e) => errors.push(String(e.reason)));

const current = (): World => (mode === "play" && world ? world : attract);

function remember(w: World): void {
  prev.set("player", [w.player.x, w.player.y]);
  for (const n of w.npcs) if (!n.hidden) prev.set(n.id, [n.x, n.y]);
  for (const c of w.cats) prev.set(c.id, [c.x, c.y]);
  for (const c of w.dogs ?? []) prev.set(c.id, [c.x, c.y]);
}

/** Set the player walking to a spot; `aim` is what to do on getting there. */
function walk(w: World, x: number, y: number, aim: Aim | null = null): void {
  const p = w.player,
    c = rideOf(w);
  if (c) {
    // at the wheel one drives as near as the road goes; the last steps are walked
    [x, y] = roadNear(c.k, x, y);
    aim = { kind: "at", x, y };
  }
  auto = { x, y, aim, run: Math.hypot(x - p.x, y - p.y) > 5, still: 0, lx: p.x, ly: p.y };
}

/** The free ground to the left or right of a spot, nearest to whoever is coming: two people talking stand side by side. */
function sideOf(x: number, y: number, fx: number, fy: number): [number, number] | null {
  const cx = Math.floor(x),
    cy = Math.floor(y),
    room = roomAt(cx, cy);
  let best: [number, number] | null = null,
    bd = 99;
  for (const s of [-1, 1]) {
    if (!isOpen(cx + s, cy) || roomAt(cx + s, cy) !== room) continue;
    const at: [number, number] = [x + s * 1.1, y],
      d = Math.hypot(at[0] - fx, at[1] - fy);
    if (Math.floor(at[0]) !== cx + s || d >= bd) continue;
    bd = d;
    best = at;
  }
  return best;
}
/** Ticks walked by the player's own hand: past the first few the walking lesson has done its work. */
let strides = 0,
  carried = 0;
function applyInput(w: World): void {
  const p = w.player;
  let x = Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft")),
    y = Number(keys.has("KeyS") || keys.has("ArrowDown")) - Number(keys.has("KeyW") || keys.has("ArrowUp")),
    run = keys.has("ShiftLeft") || keys.has("ShiftRight");
  if (stick.x || stick.y) {
    x = stick.x;
    y = stick.y;
    run = stick.run;
  }
  if (p.routine.on) {
    // living by the routine: any hand on the stick, or a place touched, takes the wheel back
    if (!x && !y && !auto) return;
    handOver(w, false);
  }
  if (x || y) {
    auto = null;
    if (p.moving && !p.done.adim && ++strides > 14) p.done.adim = 1;
  }
  if (auto) {
    const a = auto;
    let near = false;
    if (p.sleepUntil || w.convo || w.fight) auto = null;
    else if (p.seat) interact(w); // asked to go somewhere: get up first
    else {
      if (a.aim?.kind === "npc") {
        // people do not stand still to be met
        const id = a.aim.id,
          n = w.npcs.find((q) => q.id === id);
        if (!n || n.hidden) auto = null;
        else {
          const beside = n.pi >= n.path.length ? sideOf(n.x, n.y, p.x, p.y) : null;
          [a.x, a.y] = beside ?? [n.x, n.y];
          near = beside ? Math.hypot(a.x - p.x, a.y - p.y) < 0.3 : Math.hypot(n.x - p.x, n.y - p.y) < 1.15;
        }
      }
      if (auto) {
        if (p.moving && !p.done.adim && ++carried > 260) p.done.adim = 1; // happy to be walked: the lesson can go
        const there = p.on !== null ? driveTo(w, a.x, a.y) : near || steerTo(w, a.x, a.y, a.run);
        // half a second without getting anywhere is as close as it goes (a machine needs a moment longer to come round)
        if (Math.hypot(p.x - a.lx, p.y - a.ly) > 0.015) a.still = 0;
        else a.still++;
        a.lx = p.x;
        a.ly = p.y;
        if (there || a.still > (p.on !== null ? 34 : 10)) {
          arrived = a.aim;
          auto = null;
        }
      }
    }
    if (!auto) p.mx = p.my = 0;
    return;
  }
  p.mx = x;
  p.my = y;
  p.run = run;
}

function lookAhead(w: World, now: number): void {
  if (now - leadSeen < 220) return;
  leadSeen = now;
  lead = leadOf(w, lead?.id);
  need = needOf(w);
  const p = w.player,
    to = showWay && !w.convo && !w.fight && !p.sleepUntil && !p.seat && !p.routine.on ? lead?.at : undefined;
  trail = [];
  if (!to) return;
  const way = findPath(p.x, p.y, to[0], to[1]);
  for (let i = 2; i < way.length - 2 && trail.length < 9; i += 2) trail.push([way[i], way[i + 1]]);
}
/** Walk to what the card says, and do it on getting there. */
function goThere(w: World, to: Lead | Need | null): void {
  if (to && "app" in to && to.app && !to.at) {
    tel.app = to.app;
    tel.arg = "tab" in to ? (to.tab ?? "") : "";
    return openPanel("phone");
  }
  if (!to?.at) return;
  // to a corner that is about to be raided one goes and stands: there is no counter to open
  if ("id" in to && to.id === "baskin") return walk(w, to.at[0], to.at[1]);
  walk(w, to.at[0], to.at[1], to.npc ? { kind: "npc", id: to.npc } : { kind: "at", x: to.at[0], y: to.at[1] });
}

/** Having walked up to someone or something on request, do it. */
function onArrival(w: World): void {
  const a = arrived;
  arrived = null;
  if (!a || panel || w.convo || w.fight || w.player.seat || w.player.sleepUntil) return;
  const p = w.player;
  if (a.kind === "npc") {
    const n = w.npcs.find((q) => q.id === a.id);
    if (n && !n.hidden && Math.hypot(n.x - p.x, n.y - p.y) < 1.7) talkStart(w, a.id);
    return;
  }
  const t = findTarget(w);
  if (t && Math.hypot(t.x - a.x, t.y - a.y) < 0.9) press(w, "KeyE");
}

/** The open ground nearest a spot, on the same side of the walls as `room`. */
function openNear(x: number, y: number, room: number): [number, number] | null {
  let best: [number, number] | null = null,
    bd = 99;
  for (let j = -3; j <= 3; j++)
    for (let i = -3; i <= 3; i++) {
      const cx = Math.floor(x) + i,
        cy = Math.floor(y) + j;
      if (!isOpen(cx, cy) || roomAt(cx, cy) !== room) continue;
      const d = Math.hypot(cx + 0.5 - x, cy + 0.5 - y);
      if (d < bd) {
        bd = d;
        best = [cx + 0.5, cy + 0.5];
      }
    }
  return best;
}

/** A finger or the mouse on the street: go there, or go up to whoever or whatever was touched and deal with it. */
function tapWorld(w: World, tx: number, ty: number): void {
  if (decor.on) return decorTouch(w, tx, ty);
  if (w.player.on !== null) {
    // at the wheel a touch is only ever a place to drive to
    return walk(w, tx, ty);
  }
  const p = w.player,
    here = roomAt(Math.floor(p.x), Math.floor(p.y)),
    slack = document.body.hasAttribute("data-touch") ? 0.85 : 0.6;
  // people stand up from their feet, so a touch on the head is a touch on them
  let who: string | null = null,
    wd = 9;
  for (const n of w.npcs) {
    if (n.hidden || roomAt(Math.floor(n.x), Math.floor(n.y)) !== here) continue;
    const dx = Math.abs(tx - n.x),
      dy = n.y - ty;
    if (dx < slack && dy > -0.5 && dy < 2.5) {
      const d = dx + Math.abs(dy - 1);
      if (d < wd) {
        wd = d;
        who = n.id;
      }
    }
  }
  if (who) {
    const n = w.npcs.find((q) => q.id === who)!;
    return walk(w, n.x, n.y, { kind: "npc", id: who });
  }
  // a counter, a stop, a bench, the bed, a fishing place
  let spot: { x: number; y: number } | null = null,
    sd = slack + 0.35;
  const offer = (x: number, y: number, r = 0) => {
    const d = Math.hypot(tx - x, (ty - y) * 0.8) - r;
    if (d < sd && roomAt(Math.floor(x), Math.floor(y)) === here) {
      sd = d;
      spot = { x, y };
    }
  };
  const inside = venueAt(p.x, p.y),
    b = BUILDINGS.find((q) => tx >= q.x0 && tx < q.x1 && ty >= q.y0 - q.floors * 0.9 && ty < q.y1);
  if (!b || (inside && inside.id === b.id)) {
    for (const s of SERVICES) if ((s.id !== "bulusma" && s.id !== "gorus") || (allHere() && (s.id === "gorus" ? gorusNow(w) : meetNow(minuteOf(w))))) offer(s.x, s.y);
    for (const id in SPOTS) if (/^(bench|teaOut|teaIn|aga|lok|home|bed|cook|fish)$/.test(SPOTS[id].t) && !w.spots[id]) offer(SPOTS[id].x, SPOTS[id].y);
  }
  if (spot) {
    const s: { x: number; y: number } = spot;
    return walk(w, s.x, s.y, { kind: "at", x: s.x, y: s.y });
  }
  if (b && !(inside && inside.id === b.id)) {
    // the front of a building: in at the door, or up to its counter
    if (b.door) return walk(w, b.door.in[0] + 0.5, b.door.in[1] + 0.5);
    const s = SERVICES.find((q) => q.id !== "tramvay" && q.x >= b.x0 - 1 && q.x <= b.x1 + 1 && q.y >= b.y0 && q.y <= b.y1 + 1);
    if (s) return walk(w, s.x, s.y, { kind: "at", x: s.x, y: s.y });
    ty = b.y1 + 0.5;
  }
  const to = isOpen(Math.floor(tx), Math.floor(ty)) ? ([tx, ty] as [number, number]) : openNear(tx, ty, roomAt(Math.floor(tx), Math.floor(ty)) || 0);
  if (to) walk(w, to[0], to[1]);
}

// ---- arranging the flat: the street stands still, the floor shows where a thing may go ------------------
function decorOpen(): void {
  if (!world || !(atHome(world) || (atShop(world) && !!venueAt(world.player.x, world.player.y)))) return;
  closePanel();
  decor.on = true;
  decor.hand = decor.at = null;
  decor.said = "";
  paused = true;
  document.body.classList.add("in-decor");
  $("decor").hidden = false;
  $("decor").innerHTML = decorBar(world);
}
function decorClose(): void {
  if (world) stepClear(world);
  decor.on = false;
  paused = false;
  document.body.classList.remove("in-decor");
  $("decor").hidden = true;
}
$("decor").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>("[data-d]");
  if (!b || !world) return;
  if (decorPress(world, b.dataset.d!)) return decorClose();
  audio.ui.pick();
  $("decor").innerHTML = decorBar(world);
});
$("view").addEventListener("pointermove", (e) => {
  if (!decor.on || !decor.hand || e.pointerType === "touch") return;
  const [x, y] = groundAt(e.clientX, e.clientY);
  decor.at = [Math.floor(x), Math.floor(y)];
});
function decorTouch(w: World, x: number, y: number): void {
  const what = decorTap(w, x, y);
  if (what === "put") audio.ui.put();
  else if (what === "take") audio.ui.open();
  else if (what === "no") audio.ui.close();
  $("decor").innerHTML = decorBar(w);
}
$("arrange").addEventListener("click", () => {
  if (ready()) decorOpen();
});

// ---- photograph mode --------------------------------------------------------------------

function photoOpen(): void {
  if (!world) return;
  closePanel();
  paused = true;
  photo = { tod: todOf(minuteOf(world)), weather: world.weather.kind === "rain" ? "cloudy" : world.weather.kind, season: 0, x: world.player.x, y: world.player.y, zoom: 1, save: "", people: true };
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

/** Hand the player the picture on screen: a file on a desk, the sheet it is sent from on a telephone, and the same sheet
 *  for a moving one. Runs straight after a draw, while the frame is still there; `shown` is the world as it was drawn. */
function photoSave(shown: World, kind: "foto" | "gif", now: number): void {
  const k = renderer.grid().k,
    take = { world: shown, x: view.x, y: view.y, w: Math.ceil(canvas.width / k), h: Math.ceil(canvas.height / k), people: !!photo?.people, t: now };
  canvas.toBlob((blob) => {
    if (!blob) return;
    if (kind === "gif" || matchMedia("(pointer: coarse)").matches) {
      sendPhoto(blob, take, kind);
      openPanel("send");
      return;
    }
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
  if (photo) photo.save = "foto";
});
$("photo-gif").addEventListener("click", () => {
  if (photo) photo.save = "gif";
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
const feel = createFeel({ fx: renderer.fx, audio, banner: $("banner"), still: (v) => renderer.setStill(v) });
// a blow is heard, counted and (when it is the player's to take) felt round the edges, at the moment it lands
renderer.on.blow = (mine, weight) => {
  const w = world,
    f = w?.fight;
  if (!w || !f) return;
  (mine ? audio.ui.hit : audio.ui.hurt)(weight);
  const by = Math.round(mine ? fightSeen.dealt : fightSeen.taken);
  if (by > 0) floats.push({ text: `−${by}`, x: w.player.x + (mine ? (w.player.fx < -0.2 ? -1.3 : 1.3) : 0), y: w.player.y, born: performance.now(), col: mine ? "#fff2d0" : "#ff6a78", size: 20 + weight * 14 });
  if (!mine) {
    const s = $("sting");
    s.classList.remove("on");
    void s.offsetWidth;
    s.style.setProperty("--k", (0.35 + weight * 0.5).toFixed(2));
    s.classList.add("on");
  }
};
renderer.on.fall = () => audio.ui.fall();
renderer.on.flash = () => audio.ui.thunder();
// browsers only allow sound after the player has done something
for (const ev of ["pointerdown", "keydown"]) window.addEventListener(ev, () => audio.boot(), { passive: true });
for (const ev of ["pointerup", "click", "keyup"]) window.addEventListener(ev, () => audio.wake(), { passive: true });

function frame(now: number): void {
  const dt = Math.min(250, now - last);
  last = now;
  const w = current();
  const sleeping = mode === "play" && w.player.sleepUntil > 0,
    riding = mode === "play" && (rideX(w) !== null || w.player.held === "taksi"),
    // waiting at the stop for the car: the clock runs on quickly, but not so fast the car is missed
    waiting = mode === "play" && w.player.held === "tramvay" && !riding,
    // a match is worth watching: it runs at ten times, not at the ninety of a night's sleep
    playing = mode === "play" && w.player.held === "halisaha",
    // and so is one's own shop: as fast as whoever stands behind the counter likes
    minding = mode === "play" && w.player.held === "dukkan",
    // a week by the sea has its five moments; what lies between them is not sat through
    away = mode === "play" && w.player.held === "uzak",
    flowing = !!run && !run.stops && !run.end && mode === "play";
  if (flowing) {
    // days going by: the sums come first, and the street is glimpsed now and then
    letGo(w, run!);
    if (run && !run.stops && !run.end && now < glimpsed) return void requestAnimationFrame(frame);
    remember(w);
  }
  if (!paused || mode === "title") {
    acc += dt * (riding ? 2 : waiting ? 20 : playing ? 10 : minding ? PACE[pace] : away ? 200 : sleeping ? 90 : speed);
    let n = 0;
    while (acc >= TICK_MS && n < 240) {
      remember(w);
      if (mode === "play") applyInput(w);
      step(w);
      acc -= TICK_MS;
      n++;
    }
    if (n === 240) acc = 0;
    if (arrived && mode === "play") onArrival(w);
  }
  const alpha = paused && mode === "play" ? 1 : Math.min(1, acc / TICK_MS);
  const at = (id: string, x: number, y: number): [number, number] => {
    const p = prev.get(id);
    if (!p || Math.abs(p[0] - x) + Math.abs(p[1] - y) > 1.5) return [x, y];
    return [p[0] + (x - p[0]) * alpha, p[1] + (y - p[1]) * alpha];
  };
  // a phone shows about ten cells across, a desk as many as its height allows
  const wheel = mode === "play" ? rideOf(w) : null,
    base = Math.max(1, Math.min(2.4, window.innerHeight / 620, window.innerWidth / 390));
  // from the saddle one wants to see further
  zoomRide += ((wheel ? (window.innerWidth < 700 ? 0.7 : 0.8) : 1) - zoomRide) * (1 - Math.exp(-dt / 500));
  zoomUser += (zoomGoal - zoomUser) * (1 - Math.exp(-dt / 90));
  if (Math.abs(zoomGoal - zoomUser) < 1e-3) zoomUser = zoomGoal;
  view.zoom = base * zoomUser * zoomRide;
  if (mode === "play") {
    let [x, y] = at("player", w.player.x, w.player.y);
    // the camera has a mind: it leans in on a conversation and frames both speakers, comes closer indoors,
    // and looks a little ahead of someone walking
    const talkTo = w.convo ? w.npcs.find((q) => q.id === w.convo!.npc) : undefined,
      room = venueAt(w.player.x, w.player.y),
      inside = !!room,
      onTram = rideX(w),
      fightPose = w.fight ? brawlPose(w, x, y, now) : null,
      mood = fightPose ? 1.4 : 1;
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
        const [tw, th] = renderer.tile();
        if (card.left > innerWidth * 0.4) x += (innerWidth / 2 - card.left / 2) / tw;
        else y += (innerHeight / 2 - (Math.max(0, hudLow) + card.top) / 2) / th;
      }
    } else if (onTram !== null) {
      // on the tram the camera rides with the car and the street goes by
      x = onTram;
      y = 10.8;
    } else if (room) {
      // indoors the whole room is the picture: it fills the screen, and the camera stands still in its middle
      const px = (room.x1 - room.x0) * 20 + 10,
        py = (room.y1 - room.y0) * 15 + 32;
      view.zoom = Math.max(view.zoom, (Math.min((innerWidth * 0.95) / px, (innerHeight * (innerWidth < 700 ? 0.5 : 0.78)) / py) / 2) * zoomUser);
      x = (room.x0 + room.x1) / 2;
      y = (room.y0 + room.y1) / 2 - 0.4 + (talkTo ? (innerWidth < 700 ? 2.4 : 1.7) : 0);
      const bar = decor.on ? document.querySelector("#decor > *")?.getBoundingClientRect() : null;
      if (bar && bar.height > 0) {
        // while it is being arranged the whole floor stays clear of the bar: above it, or beside it on a phone held sideways
        const beside = bar.left > innerWidth * 0.4,
          wide = beside ? bar.left : innerWidth,
          high = beside ? innerHeight : Math.min(bar.top, innerHeight - 190);
        const fine = renderer.dpr() * 2;
        view.zoom = Math.floor((Math.min((wide * 0.96) / px, (high * 0.96) / (py + 6)) / 2) * fine) / fine; // whole pixels, and never one too many
        const [tw, th] = renderer.tile();
        x += (innerWidth / 2 - wide / 2) / tw;
        y += (innerHeight / 2 - high / 2) / th;
      }
    } else if (talkTo) {
      x = (x + talkTo.x) / 2;
      y = (y + talkTo.y) / 2 + (innerWidth < 700 ? 3 : 1.4);
    } else if (wheel) {
      // the road ahead matters more than the road behind
      const far = innerWidth < 700 ? 0.34 : 0.6;
      x += Math.cos(wheel.a) * wheel.v * far;
      y += Math.sin(wheel.a) * wheel.v * far * 0.9;
    } else if (w.player.moving && !inside) {
      x += w.player.fx * 0.55;
      y += w.player.fy * 0.55;
    }
    const k = flowing || snap ? 1 : 1 - Math.exp(-dt / (onTram !== null ? 90 : talkTo ? 260 : wheel ? 210 : 150));
    snap = false;
    if (flowing) [x, y] = bench;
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
  const t0 = performance.now();
  const scene = { plain: false, at, alpha, target: photo ? null : target, showPlayer: mode === "play" && !flowing && rideX(w) === null && w.player.held !== "taksi", floats: photo ? [] : floats, marks: mode === "play" && !photo ? marksOf(w) : undefined, going: auto && !auto.aim ? ([auto.x, auto.y] as [number, number]) : null, iris: mode === "play" && !photo ? feel.iris(w, now) : 1, goal: null as { x: number; y: number; id?: string } | null, trail: undefined as [number, number][] | undefined, quiet: mode !== "play" && innerWidth <= 860 };
  if (decor.on && mode === "play") Object.assign(scene, { decor: decorFrame(w), target: null, showPlayer: false, floats: [], marks: undefined });
  if (mode === "play" && !photo && !decor.on) {
    lookAhead(w, now);
    if (showWay && lead?.at && !w.over && !w.fight && !w.player.routine.on) {
      const n = lead.npc ? w.npcs.find((q) => q.id === lead!.npc) : undefined;
      if (!lead.npc || (n && !n.hidden)) scene.goal = { x: n ? n.x : lead.at[0], y: n ? n.y : lead.at[1], ...(n ? { id: n.id } : {}) };
      scene.trail = trail;
    }
  }
  // in photograph mode the same world is shown at another hour and under another sky, without touching it
  let shown = w;
  if (photo && mode === "play") {
    const step = (dt / 1000) * 9 / photo.zoom;
    if (photoKeys.has("KeyW")) photo.y -= step;
    if (photoKeys.has("KeyS")) photo.y += step;
    if (photoKeys.has("KeyA")) photo.x -= step;
    if (photoKeys.has("KeyD")) photo.x += step;
    photo.x = Math.max(-4, Math.min(W + 4, photo.x));
    photo.y = Math.max(-2, Math.min(H + 2, photo.y));
    view.x = photo.x;
    view.y = photo.y;
    view.zoom = base * photo.zoom;
    const m0 = minuteOf(w);
    shown = Object.assign(Object.create(w) as World, {
      tick: (dayOf(m0) * DAY + photo.tod - START_MIN) * TPM,
      weather: { kind: photo.weather, from: 0, to: photo.weather === "rain" ? Number.MAX_SAFE_INTEGER : 0 },
      ...(photo.people ? {} : { npcs: [], cats: [], dogs: [] }),
    });
    scene.showPlayer = scene.showPlayer && photo.people;
    scene.plain = true;
  }
  renderer.draw(shown, view, now, scene);
  if (photo?.save) {
    const kind = photo.save;
    photo.save = "";
    photoSave(shown, kind, now);
  }
  if (qa) {
    drawMs.push(performance.now() - t0);
    if (drawMs.length > 240) drawMs.shift();
  }
  if (flowing && run && !run.stops && !run.end) {
    // the dearer a picture is on this device, the longer until the next: looking on takes no more than a twentieth of the time
    glimpsed = performance.now() + Math.max(600, (performance.now() - t0) * 20);
    return void requestAnimationFrame(frame);
  }
  audio.update(w, mode === "play" && !paused, now);
  audio.engine(wheel && !paused && !w.over ? wheel.k : null, wheel ? wheel.v / KINDS[wheel.k].top : 0, now, wheel?.mod);
  if (mode === "play") {
    if (now - lastHud > 120) {
      lastHud = now;
      if (!run || w.fight) hud(w, now); // while days go by the page says it all; the cards wait behind it
    }
    feel.watch(w, now);
    talkUi(w, now);
    if (panel === "phone" && w.player.phone.call) {
      // the face on the line: it speaks for as long as its words take to say
      const cv = document.getElementById("ph-face") as HTMLCanvasElement | null,
        n = w.npcs.find((q) => q.id === w.player.phone.call!.who),
        t = w.player.phone.call.text,
        speaking = now - callAt < t.length * 34;
      if (cv && n) drawFace(cv, faceLook(n.id, n.look), moodOf(t, ""), speaking ? [1, 2, 1, 0][Math.floor(now / 85) % 4] : 0, !speaking && (now / 3100) % 1 < 0.05);
    }
    pointWay(w, now);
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
    area = inside && inside.id === homeOfTier(p.home.tier) ? `Evin · ${homeName(p.home)}` : inside && p.shop?.at === inside.id ? shopName(p.shop) : areaName(p.x, p.y);
  $("clock").textContent = clockText(m);
  $("date").textContent = `${dateText(m)} · ${DAY_NAMES[dowOf(m)]}`;
  const raining = w.weather.kind === "rain" && m >= w.weather.from && m < w.weather.to;
  const winter = isWinter(m);
  setIcon($("sky"), raining ? (winter ? "kar" : "yagmur") : todOf(m) < 6 * 60 || todOf(m) >= 20 * 60 ? "ay" : w.weather.kind === "clear" ? "gunes" : "bulut");
  $("weather").textContent = (raining ? (winter ? "Kar yağıyor" : dayOf(m) === DOLU.gun && todOf(m) >= DOLU.den && todOf(m) < DOLU.e ? "Dolu yağıyor" : "Yağmur yağıyor") : w.weather.kind === "rain" ? (winter ? "Kar bekleniyor" : "Yağmur bekleniyor") : WEATHER[w.weather.kind]) + (winter ? ((w.player.cold ?? 0) >= 45 ? " · üşüyorsun" : " · ayaz") : "");
  const tod = todOf(m);
  const dock = FERRIES.find((a) => a + 5 >= tod);
  // the timetable belongs to the waterfront, and plain weather needs no saying
  $("ferry").textContent = dock === undefined ? "Bugünün son vapuru kalktı" : dock <= tod ? "Vapur iskelede, kalkmak üzere" : `Sıradaki vapur ${clockText(dock)}`;
  $("ferry").hidden = !/İskele|Rıhtım/.test(area) || p.x > 45;
  $("weather").classList.toggle("plain", !raining && !winter && w.weather.kind !== "rain");
  drawMini($<HTMLCanvasElement>("mini"), w, mapMarks(w), now);
  $("mini-label").textContent = area;
  $("mini-open").hidden = !!inside && touching(); // a phone's screen belongs to the room
  $("hud-name").textContent = p.name;
  // the wrist: how fast, and what time it is
  const wrist = kolDugme(w),
    open = $("kol-open");
  $("kol-nabiz").textContent = wrist.nabiz;
  $("kol-alt").textContent = wrist.alt;
  if (open.getAttribute("aria-label") !== wrist.label) open.setAttribute("aria-label", wrist.label);
  open.classList.toggle("bos", !wrist.nabiz);
  open.classList.toggle("lead", wrist.yeni);
  if (wrist.nabiz) open.style.setProperty("--atim", `${(60 / Number(wrist.nabiz)).toFixed(2)}s`);
  const lvl = `<span>Seviye</span> ${p.rpg.level}${p.rpg.points ? ` · ${p.rpg.points} puan` : ""}`;
  if ($("hud-level").dataset.h !== lvl) {
    $("hud-level").dataset.h = lvl;
    $("hud-level").innerHTML = lvl;
    $("hud-level").classList.toggle("has", p.rpg.points > 0);
  }
  // the sum itself is always there to be read; one too long for its box is shown in short (the site's own layer reads it too)
  const sum = tl(p.money),
    brief = tlShort(p.money);
  $("money").textContent = sum;
  $("money").dataset.brief = brief;
  $("money").classList.toggle("brief", brief !== sum);
  $("money").classList.toggle("long", brief.length > 11);
  const wanted = $("wanted");
  wanted.hidden = p.law.heat < 1 && !p.law.trial;
  if (!wanted.hidden) wanted.textContent = p.law.trial ? `Duruşma: ${dateText(p.law.trial)} 10:00` : `${heatStars(p.law.heat)} ${(p.law.heat >= 20 && allHere() && aranan(w)) || heatWord(p.law.heat)}`.trim(); // the stars say how badly, the words by what
  for (const [id, v] of [["bar-food", 100 - p.hunger], ["bar-energy", p.energy], ["bar-health", p.stats.saglik], ["bar-mood", p.stats.moral]] as [string, number][]) {
    $(id).style.transform = `scaleX(${Math.max(0.03, Math.min(1, v / 100)).toFixed(2)})`;
    $(id).classList.toggle("low", v < 25);
    $(id).closest(".need")!.setAttribute("aria-label", `${$(id).closest<HTMLElement>(".need")!.title} ${Math.round(v)}`);
  }
  // the fourth of them has a face: whatever has the upper hand looks out of it (sim/duygu.ts)
  const mood = p.duygu?.k ?? "";
  if (mood !== moodShown) {
    const el = $("bar-mood").closest<HTMLElement>(".need")!;
    moodShown = mood;
    el.querySelector<HTMLElement>(".ico")!.style.backgroundImage = `url(${iconUrl(mood ? `y${mood}` : "moral")})`;
    el.title = mood && allHere() ? `Moral · ${HALLER[mood as "nese"].ad}` : "Moral";
    el.classList.remove("felt");
    void el.offsetWidth;
    if (mood) el.classList.add("felt");
  }
  if (!venueAt(p.x, p.y)) p.done.out = 1;
  if (area !== lastArea) {
    if (lastArea || now >= areaUntil) caption(area);
    lastArea = area;
  }
  const e = p.errand,
    job = $("job"),
    goal = $<HTMLButtonElement>("goal"),
    onIt = !!e && lead?.npc === e.to,
    steps = lead?.at ? Math.round(Math.hypot(lead.at[0] - p.x, lead.at[1] - p.y)) : 0,
    card = lead
      ? `<span><small>${esc(lead.chapter)}${onIt ? ` · ${tl(e.pay)} · ${e.due - m} dk` : ""}</small>${esc(lead.text)}</span>${lead.at ? `<em>${icon("git", 1.5)}${steps > 3 ? `${steps} m` : ""}</em><kbd>G</kbd>` : lead.app ? `<em>${icon("telefon", 1.5)}</em><kbd>G</kbd>` : ""}`
      : "<span><small>Mahallenin büyüğü</small>Daramcık senin mahallen.</span>";
  if (goal.dataset.h !== card) {
    // a new line on the card is worth a second look
    const fresh = goal.dataset.t !== (lead?.text ?? "");
    goal.dataset.h = card;
    goal.dataset.t = lead?.text ?? "";
    goal.innerHTML = card;
    goal.classList.toggle("still", !lead?.at && !lead?.app);
    document.querySelector('.keys [data-key="KeyT"]')!.classList.toggle("lead", !!lead?.app);
    if (fresh) {
      goal.classList.remove("fresh");
      void goal.offsetWidth;
      goal.classList.add("fresh");
    }
  }
  const pressing = $("need"),
    body = need ? `${icon({ aclik: "tokluk", yorgun: "enerji", hasta: "saglik", moral: "moral", soguk: "kar" }[need.id], 1.5)}<b>${esc(need.text)}</b>` : "";
  pressing.hidden = !need;
  if (pressing.dataset.h !== body) {
    pressing.dataset.h = body;
    pressing.innerHTML = body;
  }
  // who is living this day; and on the second morning, that days can be lived this way at all
  const self = $("self"),
    unmet = !p.routine.on && !p.done.zaman && !p.opening?.at && dayOf(m) >= 1 && dayOf(m) <= 3 && !passWhy(w) && !p.sleepUntil,
    selfSays = p.routine.on ? `${icon("saat", 1.5)}<span><small>Düzenini yaşıyor</small>${esc(doing(w))}</span>` : unmet ? `${icon("saat", 1.5)}<span><small>Yeni</small>Günlerini kur, zamanı geçir</span>` : "";
  self.hidden = !selfSays || !!w.convo;
  $("time-open").classList.toggle("glow", unmet);
  if (self.dataset.h !== selfSays) {
    self.dataset.h = selfSays;
    self.innerHTML = selfSays;
  }
  job.hidden = !e || onIt;
  if (e) {
    const to = w.npcs.find((n) => n.id === e.to)!;
    const where = to.hidden === "tramvay" ? "tramvayda; durakta inince yakala" : to.hidden ? "şu an içeride; biraz bekle" : `${areaName(to.x, to.y)} taraflarında`;
    job.innerHTML = `<small>İş · ${Math.max(0, e.due - m)} dk kaldı · ${tl(e.pay)}</small>${esc(`${cap(e.what)} ${dative(to.title)} götür`)}<span>${esc(where)}</span>`;
  }
  const bag: string[] = [];
  const small = innerHeight < 480 || (touching() && innerHeight < 620), // a phone on its side, or a short one: under this card there is a map as well
    state = bodyLine(p, m, small ? 2 : touching() ? 3 : 99); // the card grows with it, and a phone has a street to show
  // two years in which it matters whether one may be out of doors (sim/donem.ts): when it begins, that it is so, and until when
  const yas = yasak(m);
  if (yas) bag.push(`<span class="warn">${m < yas.from ? `Yasak başlıyor: ${clockText(yas.from)}` : ekmekSaati(m) ? "Sokak yasak · ekmek saati" : `Sokak yasak · bitişi ${yas.to - m > DAY ? `${DAY_NAMES[dowOf(yas.to)]} ` : ""}${clockText(yas.to)}`}</span>`);
  if (state) bag.push(`<span class="warn">${esc(state.charAt(0).toLocaleUpperCase("tr") + state.slice(1))}</span>`);
  if (p.fish) bag.push(`Kovada <b>${p.fish} balık</b>`);
  if (p.fin.bank) bag.push(`Bankada <b>${tlShort(p.fin.bank)}</b>`);
  if (p.golge?.kirli) bag.push(`Kutuda <b>${tlShort(p.golge.kirli)}</b>`);
  if (p.golge?.sabri) bag.push(`<span class="warn">Faizciye ${tlShort(p.golge.sabri.left)}</span>`);
  if (p.fin.icra) bag.push(`<span class="warn">İcra borcu ${tlShort(p.fin.icra.debt)}</span>`);
  else if (p.fin.loan) bag.push(`Kredi taksiti ${dateText(p.fin.loan.nextDue, false)} · ${tlShort(p.fin.loan.instalment)}`);
  if (p.rent.owed) bag.push(`<span class="warn">Kira borcu ${tlShort(p.rent.owed)}</span>`);
  else if (p.rent.due - m <= DAY) bag.push(`Kira günü ${p.rent.due - m <= DAY - todOf(m) ? "bu akşam" : "yarın akşam"} · ${tl(p.home.rent)}`);
  // there is room for five of them: what presses comes first, and a bucket last
  const weight = (t: string): number => (t.includes("warn") ? 0 : t.startsWith("Kovada") ? 2 : 1),
    lines = small && bag.length > 5 ? [...bag].sort((a, b) => weight(a) - weight(b)).slice(0, 5) : bag;
  $("bag").hidden = !lines.length;
  if ($("bag").dataset.h !== lines.join("|")) {
    $("bag").dataset.h = lines.join("|");
    $("bag").innerHTML = lines.join("<br>");
  }
  const recent = w.feed.filter((f) => m - f.m <= (touching() ? 12 : 75)).slice(-3);
  const html = recent.map((f) => `<div><time>${clockText(f.m)}</time>${esc(f.text)}</div>`).join("");
  if ($("feed").dataset.h !== html) {
    $("feed").dataset.h = html;
    $("feed").innerHTML = html;
  }
  $("feed").hidden = !!w.convo;
  // the telephone: what has not been read, and the last of it for a moment at the top of the street
  const ph = p.phone,
    fresh = unread(w),
    badge = $("tel-badge"),
    newest = ph.msgs[ph.msgs.length - 1];
  badge.hidden = !fresh;
  if (badge.textContent !== String(fresh)) badge.textContent = String(fresh);
  if (pinged < 0) pinged = newest?.id ?? 0;
  if (newest && newest.id > pinged && !p.sleepUntil) {
    pinged = newest.id;
    if (!newest.read) {
      pingUntil = now + 6500;
      pingFrom = newest.from;
      $("ping").innerHTML = `${icon("mesaj", 1.5)}<span><b>${esc(sender(w, newest.from))}</b>${esc(newest.text)}</span>`;
      $("ping").classList.remove("in");
      void $("ping").offsetWidth;
      $("ping").classList.add("in");
      audio.ui.ping();
    }
  }
  $("ping").hidden = now > pingUntil || !!w.convo || !!panel || !!w.fight;
  // at home with something to arrange
  const mine = !!p.shop && atShop(w) && !!venueAt(p.x, p.y),
    home = (mine || (atHome(w) && (p.house.box.length > 0 || p.house.items.length > 0))) && !w.convo && !p.sleepUntil;
  $("arrange").hidden = !home;
  $("arrange").classList.toggle("lead", mine ? p.shop!.box.length > 0 : p.house.box.length > 0);
  if (home && $("arrange").lastChild!.textContent !== (mine ? "Dükkânı düzenle" : "Evi düzenle")) $("arrange").lastChild!.textContent = mine ? "Dükkânı düzenle" : "Evi düzenle";
  // at the wheel
  const c = rideOf(w);
  $("dash").hidden = !c || !!w.convo;
  $("horn").hidden = !c || !!w.convo || !touching();
  if (c) {
    $("dash-v").textContent = String(Math.round(c.v * 8.5));
    $("dash-fuel").style.transform = `scaleX(${Math.max(0.02, c.fuel).toFixed(2)})`;
    $("dash-fuel").classList.toggle("low", c.fuel < 0.15);
    $("dash-cond").style.transform = `scaleX(${Math.max(0.02, c.cond / 100).toFixed(2)})`;
    $("dash-cond").classList.toggle("low", c.cond < 35);
  }
  // somebody in uniform behind one: how many, whether they see, and how long it will take them to forget
  const after = allHere() ? chaseNow(w) : null;
  $("chase").hidden = !after || !!w.convo;
  document.body.toggleAttribute("data-chase", !!after);
  if (after) {
    $("chase").classList.toggle("seen", after.seen);
    const said = after.hand > 0.12 ? "Yetişiyorlar" : after.seen ? "Görüyorlar" : "Arıyorlar";
    if ($("chase-word").textContent !== said) $("chase-word").textContent = said;
    const what = `${"★".repeat(after.stars)}${after.legs ? ` · ${after.legs} memur yaya` : ""}`;
    if ($("chase-who").textContent !== what) $("chase-who").textContent = what;
    $("chase-bar").style.transform = `scaleX(${Math.max(0.02, after.hand > 0.12 ? after.hand : after.part).toFixed(2)})`;
  }
  // how to walk, shown until it has been done once
  const teach = !p.done.adim && !p.routine.on && !c && !w.convo && !panel && !p.sleepUntil && !w.fight && $("toast").hidden;
  $("coach").hidden = !teach;
  $("coach-text").textContent = touching() ? "Çubuğu it, yürü" : "Yürü";
  if (allHere()) sozCiz(w, $("soz"), now, teach || !!c || p.routine.on || !!w.convo || !!panel || !!w.fight || p.sleepUntil > 0 || !!w.over);
  $("stick").classList.toggle("teach", teach);
  const pr = $("prompt"),
    busy = !!w.convo || !!panel || p.sleepUntil > 0;
  // under a thumb the button keeps its place and only dims when there is nothing to do; with a mouse it comes and goes
  pr.hidden = busy || (!target && !p.routine.on && !document.body.hasAttribute("data-touch"));
  if (w.convo) spoke = { id: w.convo.npc, x: p.x, y: p.y };
  const near = inHand(w, target),
    does = p.routine.on ? { icon: "el", verb: "Devral", of: "direksiyon sende" } : near ? deed(near) : touching() && auto ? { icon: "kapat", verb: "Dur", of: "" } : touching() && lead?.at ? { icon: "git", verb: "Git", of: goWhere(w) } : null,
    face = does ? `<img class="ico" alt="" src="${iconUrl(does.icon)}" /><b>${esc(does.verb)}</b><span>${esc(does.of)}</span><kbd>E</kbd>` : `<img class="ico" alt="" src="${iconUrl("el")}" />`;
  if (pr.dataset.h !== face) {
    pr.dataset.h = face;
    pr.innerHTML = face;
    pr.classList.toggle("idle", !does);
    pr.classList.toggle("way-on", !near && !!does && !p.routine.on);
    pr.setAttribute("aria-label", p.routine.on ? "Direksiyonu devral" : near ? near.label : does ? `${does.verb} ${does.of}`.trim() : "Yakında bir şey yok");
  }
  if (w.toast && w.toast.tick !== toastTick) {
    toastTick = w.toast.tick;
    toastUntil = now + 3200;
    $("toast").innerHTML = rich(w.toast.text);
    cards.at = -1e9; // it may be one line or three
  }
  const quiet = now > toastUntil || !!w.convo;
  if ($("toast").hidden !== quiet) {
    $("toast").hidden = quiet;
    cards.at = -1e9; // the arrow makes room at once, not with the next look at the cards
  }
  // the name of a street, under whatever the cards have just become
  const named = now < areaUntil && !w.convo && !panel;
  $("area").classList.toggle("show", named);
  if (named) {
    cards.at = -1e9;
    const { left, right } = cardsEnd(now),
      foot = touching() && innerHeight >= 480 ? Math.round(Math.max(left, right)) : 0;
    $("area").style.top = foot ? `${foot + 12}px` : "";
  }
  $("sleep").hidden = !(p.sleepUntil > 0) || p.held === "dukkan";
  counterStrip(w, now);
  $("sleep").classList.toggle("ride", p.held === "tramvay" || p.held === "taksi");
  // a week by the sea is not a dark screen
  const far = p.held === "uzak" && p.yol?.at && allHere() ? uzakta(w) : null,
    view = $("sleep-pic");
  view.hidden = !far;
  $("sleep").classList.toggle("uzak", !!far);
  if (far && view.dataset.p !== far.pic) {
    view.dataset.p = far.pic;
    view.style.setProperty("--kare", `url(${far.pic})`);
  }
  $("sleep-label").textContent = p.held === "tramvay" ? (p.ride && m < p.ride.m0 ? `Durakta tramvayı bekliyorsun · ${p.ride.m0 - m} dk` : `Tramvaydasın · Sonraki durak: ${p.ride ? TRAM_STOPS[p.ride.b].name : ""}`) : p.held === "taksi" && w.taksi ? `Taksidesin · ${w.taksi.ad} · ${tl(w.taksi.ucret)}` : far ? `${far.ad} · ${far.alt}` : (AWAY[p.held ?? ""] ?? "Uyuyorsun…");
  if (w.over && !shut) {
    // written down there and then: a life that has ended is not taken up again from an hour earlier (ui/keep.ts)
    shut = true;
    keep(w);
    seal(w);
  } else if (!w.over) shut = false;
  if (w.fight && panel !== "fight") openPanel("fight");
  // something has come up at work, or somebody is asking the questions; while the character lives by the routine, small things are theirs
  else if (p.career.at && !panel && !w.convo && !(p.routine.on && leftToThem(p.routine.quiet, p.career.at))) openPanel("mesai");
  else if (!p.bio.sex && !w.over && !panel && !w.convo && !run && !photo) openPanel("kimlik");
  else if (w.over && !w.fight && panel !== "over" && panel !== "send" && panel !== "miras" && feel.ended(now) > (matchMedia("(prefers-reduced-motion: reduce)").matches ? 700 : 3400)) openPanel("over");
  if (p.sleepUntil) $("sleep-clock").textContent = clockText(m);
}

// ---- behind one's own counter: the day goes by in front of it, and what is sold can be seen -----------------------------
/** Whether the end of this life has been written down. */
let shut = false;
/** How many minutes to a second, by the button: to watch, to let it go by, and to have it over with. */
const PACE = [4, 14, 80];
let pace = 1,
  sold = -1;
function counterStrip(w: World, now: number): void {
  const p = w.player,
    s = p.shop,
    on = !!s && p.held === "dukkan" && !w.convo && !w.fight;
  $("counter").hidden = !on;
  document.body.classList.toggle("in-shop", on);
  if (!s) return void (sold = -1);
  // what goes into the till rises over it, for whoever is there to see
  if (sold >= 0 && s.today.sales > sold + 0.01 && (on || atShop(w)) && !run) {
    const [x, y] = SHOP_ROOMS[s.at].counter;
    floats.push({ text: `+${tl(r2(s.today.sales - sold))}`, x: x + 1, y: y - 0.4, born: now, col: "#9be7a8" });
    if (pace < 2 || !on) audio.ui.coin(1);
  }
  sold = s.today.sales;
  if (!on) return;
  const put = (id: string, t: string): void => {
      if ($(id).textContent !== t) $(id).textContent = t;
    },
    help = handsOn(w).map((n) => n.title);
  put("counter-name", shopName(s));
  put("counter-clock", clockText(minuteOf(w)));
  put("counter-now", `${s.today.n} müşteri · ${tl(s.today.sales)}${help.length ? ` · ${help.join(", ")} yanında` : ""}`);
  put("counter-speed", ["Hız ▸", "Hız ▸▸", "Hız ▸▸▸"][pace]);
}
$("counter").addEventListener("click", (e) => {
  const k = (e.target as HTMLElement).closest<HTMLElement>("[data-k]")?.dataset.k,
    w = world;
  if (!k || !w) return;
  audio.ui.pick();
  if (k === "hiz") {
    pace = (pace + 1) % PACE.length;
    counterStrip(w, performance.now()); // said at once, not at the next look round
  } else if (k === "birak") w.toast = { text: stepOut(w), tick: w.tick };
  else openShopBook();
});
/** The shop's own page on the telephone. */
function openShopBook(): void {
  tel.app = "dukkan";
  tel.said = "";
  openPanel("phone");
}

/** Whether what has come up is one of those the character has been told to see to alone. */
const leftToThem = (quiet: string[], at: NonNullable<World["player"]["career"]["at"]>): boolean => (at.k === "aile" ? quiet.includes("aile") && !ownToAnswer(at) : at.k === "takvim" ? quiet.includes("takvim") && !ownToAnswer(at) : at.k === "para" ? quiet.includes("para") && !ownToAnswer(at) : at.k === "huy" ? quiet.includes("saglik") && !ownToAnswer(at) : at.k === "hal" ? quiet.includes("saglik") && !ownToAnswer(at) : at.k === "un" || at.k === "mah" || at.k === "aks" || at.k === "dis" ? quiet.includes("mesaj") && !ownToAnswer(at) : ["an", "dukkan", "kiraci", "kapi"].includes(at.k) && quiet.includes("is"));
/** What is on the dark while the player is out of the world for a while. */
const AWAY: Record<string, string> = {
  nobet: "Koridordasın, saat ilerlemiyor…", gorus: "Görüş günü…", dans: "Pisttesin…", semt: "Daramcık, bir süre sensiz…", nezaret: "İçeridesin…", tutuklu: "Duruşmayı bekliyorsun…", cezaevi: "İçeridesin…", hastane: "Hastanedesin…", kaldirim: "Olduğun yerde sızdın…", gece: "Gece…", ibadet: "Huzur içinde…", dugun: "Düğün…", kurek: "Kar kürüyorsun…", yemek: "Yemek pişiyor…",
  sokakta: "Kaldırımda kalabalık…", cekcek: "Kapağı açtın, ayırıyorsun…",
  oyun: "Bir el daha…", pota: "Top sende, güneş yüzünde…", mac: "Düdük çaldı…", kar: "Kar, eldiven, kahkaha…",
  salon: "Demir ağır, müzik kötü…", dovme: "İğne konuşuyor, sen susuyorsun…", tirnak: "Kurumasını bekliyorsun…", gezi: "Işıklar söndü…", ring: "Zil sesi, ter, alkış…", poligon: "Kulaklık, nefes, kâğıt…", kitap: "Sayfa çevriliyor…",
  bakim: "Kendine bir dakika…", mutfak: "Tencerenin kapağı konuşuyor…", ariza: "Tornavida nerede? Elinde…", hobi: "Ellerin meşgul, kafan değil…", kacis: "Yol seni götürüyor…", kesif: "Etrafa bakıyorsun, etraf da sana…", kulak: "Vitrine bakıyorsun; kulağın başka yerde…", kulup: "Toplantıdasın…", parti: "Evin kalabalık; ses de ışık da taşıyor…", gun: "Altın günündesin…", takvim: "Kalabalığın içindesin…", hekim: "Köşe Han'dasın…", tamir: "Elden geçiriyorsun…", ortu: "Örtüyü serdin, bağırıyorsun…", hamam: "Hamamdasın…", halisaha: "Maçtasın…", idman: "İdmandasın…", okey: "Masadasın…", pazar: "Pazarda tezgâh başındasın…", vardiya: "Vardiyadasın…", mesai: "Mesaidesin…", ders: "Ders çalışıyorsun…", sinav: "Sınavdasın…", asker: "Askerdesin…", memleket: "Memlekettesin…", uzak: "Mahalleden uzaktasın…", deniz: "Denizdesin…", cocuk: "Birliktesiniz…", evis: "Masanın başındasın…", boya: "Rulo gidip geliyor…", temizlik: "Bez, kova, sabır…", onarim: "Tornavida elinde…",
};
/** Whoever has just been spoken to, and where the player stood. While there is somewhere to go, the button under the thumb does
 *  not offer them a second time until a step has been taken: a thumb that only presses the button would never get away. */
let spoke: { id: string; x: number; y: number } | null = null;
const inHand = (w: World, t: Target | null): Target | null => {
  if (touching() && auto) return null; // on one's way: what is walked past does not take the button over
  if (!t || !touching() || !lead?.at || lead.npc === t.id) return t;
  if (t.kind === "npc" && spoke?.id === t.id && Math.hypot(w.player.x - spoke.x, w.player.y - spoke.y) < 1.2) return null;
  return t.kind === "fish" && w.player.fish >= BUCKET ? null : t; // the bucket is full: there is nothing more to do at the rail
};

/** What the action button says about a target: a picture, a verb and whom or what it is about. */
function deed(t: Target): { icon: string; verb: string; of: string } {
  if (t.kind === "npc") return { icon: "konus", verb: "Konuş", of: touching() ? t.label.replace(/ ile konuş$/, "") : t.label };
  if (t.kind === "aile") return / · uyuyor$/.test(t.label) ? { icon: "uyu", verb: "Uyuyor", of: t.label.split(" · ")[0] } : { icon: "konus", verb: "Konuş", of: touching() ? t.label.replace(/ ile konuş$/, "") : t.label };
  if (t.kind === "zil") return { icon: "zil", verb: "Zili çal", of: touching() ? t.label.split(" · ")[1] : t.label };
  if (t.kind === "cat") return { icon: "pati", verb: "Sev", of: touching() ? t.label.split(" · ")[0] : t.label };
  if (t.kind === "seat") return { icon: "otur", verb: "Otur", of: touching() ? "" : t.label };
  if (t.kind === "stand") return t.label === "Kalk" ? { icon: "kalk", verb: "Kalk", of: touching() ? "" : t.label } : { icon: "olta", verb: "Topla", of: touching() ? t.label.split(" · ")[1] : t.label };
  if (t.kind === "bed") return { icon: "uyu", verb: t.label.split(" · ")[0], of: touching() ? t.label.split(" · ")[1] : t.label };
  if (t.kind === "fish") return /^Kova/.test(t.label) ? { icon: "olta", verb: "Dolu", of: touching() ? "önce balığı sat" : t.label } : { icon: "olta", verb: "Olta at", of: touching() ? "" : t.label };
  if (t.kind === "cook") return { icon: "pisir", verb: "Pişir", of: touching() ? t.label.split(" · ")[1] : t.label };
  if (t.kind === "job") return { icon: "is", verb: t.label.split(" · ")[0].replace(/^(Paketi |Eşyaları |Teslim )/, "").replace(/^./, (x) => x.toLocaleUpperCase("tr")), of: touching() ? t.label.split(" · ")[1] : t.label };
  if (t.kind === "dolap") return { icon: "dolap", verb: "Giyin", of: touching() ? "dolap" : t.label };
  if (t.id.startsWith("kopek:")) return { icon: "pati", verb: /çıkar$/.test(t.label) ? "Gezdir" : / ver$/.test(t.label) ? "Doyur" : "Sev", of: touching() ? t.label.split(" · ")[0] : t.label };
  if (t.id === "otomat" || t.id === "bostan") return { icon: t.id === "otomat" ? "pati" : "cicek", verb: t.id === "otomat" ? "Şişe at" : "Topla", of: touching() ? (t.id === "otomat" ? "mama al" : "bostan") : t.label };
  if (t.id === "yukle") return { icon: "cep", verb: "Yükle", of: touching() ? t.label.split(" · ")[1] + " kasa" : t.label };
  if (t.kind === "use" && t.id === "not") return { icon: "mercek", verb: "Buraya bak", of: touching() ? "" : t.label.split(" · ")[1] };
  if (t.kind === "use" && t.id === "kiyi") return { icon: "mercek", verb: "Kıyıda ara", of: touching() ? "" : "yağmurdan sonra" };
  if (t.kind === "use" && t.id === "sokak") return { icon: /salla/.test(t.label) ? "hsalla" : /oyna/.test(t.label) ? "hdans" : "halkis", verb: /salla/.test(t.label) ? "El salla" : /oyna/.test(t.label) ? "Oyna" : "Alkışla", of: touching() ? (/salla/.test(t.label) ? "vapura" : "Ozan'a") : t.label };
  if (t.id === "kulak") return { icon: "kulak", verb: "Kulak ver", of: touching() ? "iki kişi konuşuyor" : t.label.split(" · ")[1] ?? "" };
  if (t.id === "taksi") return { icon: "arac", verb: "Bin", of: touching() ? t.label.split(" · ")[1] : t.label };
  if (t.id.startsWith("kareli:")) return { icon: "arac", verb: "Kirala", of: touching() ? "dakikalık moped" : t.label };
  if (t.id === "isbasi" || t.id === "kesif") return { icon: t.id === "kesif" ? "mercek" : "gece", verb: t.id === "kesif" ? "Bak" : "Gir", of: touching() ? (t.id === "kesif" ? "etrafa" : "işe başla") : t.label };
  if (t.kind === "use" && t.id === "dal") return { icon: "git", verb: "Dal", of: touching() ? t.label.split(" · ")[1] : t.label };
  if (t.id === "olay") return { icon: "gozac", verb: "Yaklaş", of: touching() ? t.label.split(" · ")[1] : t.label };
  if (t.id.startsWith("cop:")) return { icon: "cekcek", verb: "Ayır", of: touching() ? "çöpün başı" : t.label };
  if (t.kind === "use" && t.id === "garaj") return { icon: "kilit", verb: "Garaj", of: touching() ? "içeri" : t.label };
  if (t.kind === "use") return { icon: "koltuk", verb: touching() ? t.label.split(" ").pop()!.replace(/^./, (x) => x.toLocaleUpperCase("tr")) : "Kullan", of: touching() ? t.label.split(" ").slice(0, -1).join(" ") : t.label };
  if (t.kind === "wheels") return { icon: "arac", verb: "Bin", of: touching() ? t.label.split(" · ")[1] : t.label };
  if (t.kind === "steal") return { icon: "cal", verb: "Zorla", of: touching() ? t.label.split(" · ")[0] : t.label };
  if (t.kind === "off") return { icon: "kalk", verb: "İn", of: touching() ? "" : t.label };
  if (t.id.startsWith("cocuk:")) return / · uyuyor$/.test(t.label) ? { icon: "uyu", verb: "Uyuyor", of: t.label.split(" · ")[0] } : /^Salıncak/.test(t.label) ? { icon: "hayat", verb: "Salla", of: t.label.split(" · ")[1] } : { icon: "hayat", verb: "İlgilen", of: touching() ? t.label.replace(/ (ile ilgilen|yanında)$/, "") : t.label };
  if (t.id.startsWith("yer:")) return { icon: "dukkan", verb: "Bak", of: touching() ? "boş dükkân" : t.label };
  if (t.id.startsWith("hane:")) return { icon: "zil", verb: "Çal", of: touching() ? "kapıyı" : t.label };
  if (t.id.startsWith("mulk:")) return { icon: "hayat", verb: "Oku", of: touching() ? "satılık, kiralık" : t.label };
  if (t.id === "dukkan") return { icon: "defter", verb: "Defter", of: touching() ? "dükkânın" : t.label };
  const svcDeed: Record<string, [string, string]> = { benzin: ["benzin", "Benzin"], kiralik: ["arac", "Kirala"], galeri: ["arac", "Gir"], kaporta: ["arac", "Gir"], garaj: ["kilit", "Garaj"], sandik: ["kilit", "Aç"], bulusma: ["arac", "Karış"], giyim: ["dolap", "Gir"], mobilya: ["koltuk", "Gir"], terzi: ["dolap", "Gir"], berber: ["otur", "Otur"], atm: ["atm", "ATM"], tramvay: ["bin", "Bin"], keten: ["cal", "Çal"], halisaha: ["hedef", "Git"], kose: ["tayfa", "Köşe"], cicekci: ["cicek", "Çiçek"], cesme: ["damla", "İç"], agac: ["otur", "Otur"], sikkale: ["git", "Çık"], kangele: ["otur", "Dur"], motor: ["bin", "Bin"], deniz: ["git", "Yüz"], amivar: ["dukkan", "Bak"], gorus: ["bin", "Bin"], salon: ["demir", "İn"], program: ["afis", "Bak"], kutup: ["kitap", "Çık"], jeton: ["istaka", "İn"], pota: ["top", "Geç"], sandal: ["kurek", "Bak"], luna: ["cark", "Gir"], kar: ["kar", "Oyna"], deste: ["haber", "Al"], hurda: ["cekcek", "Uğra"], acente: ["bavul", "Gir"], nalbur: ["kilit", "Gir"] };
  const [ic, verb] = svcDeed[t.id] ?? ["gir", "Gir"];
  return { icon: ic, verb, of: touching() ? (SVC_SHORT[t.id] ?? "") : t.label };
}
const SVC_SHORT: Record<string, string> = { pasaj: "Sahaf Pasajı", eczane: "Eczane", keten: "arka kapı", gece: "Yıldız Pavyon", kahve: "Kıraathane", karakol: "Karakol", ibadet: "Cami", hamam: "Çifte Hamam", muhtar: "Muhtarlık", halisaha: "halı saha", tramvay: "tramvaya", kiralik: "scooter", galeri: "Oto Galeri", kaporta: "kaportacı", garaj: "kepenk", sandik: "yeşil kapı", bulusma: "buluşmaya", benzin: "pompa", giyim: "Değirmen Giyim", mobilya: "Tepe Mobilya", terzi: "Terzi Arif", berber: "Berber Cemil", kose: "kimin?", "yer:selvi": "boş dükkân", "yer:cinar": "boş dükkân", "yer:kosk": "boş dükkân", dukkan: "dükkânın", sokhane: "Sokhane", amhane: "Amhane", salon: "spor salonu", program: "Köşk'ün afişi", kutup: "kütüphane", jeton: "Jeton'a", pota: "potaya", sandal: "sandala", luna: "lunaparka", kar: "karda", deste: "gazete destesi", hurda: "hurdacıya", acente: "Rüzgâr Turizm", nalbur: "Nalburiye", cicekci: "Amgülü", cesme: "Ampınar'dan", agac: "Amağacı", amivar: "Amıvar Tekel", sikkale: "Sikkale'ye", kangele: "Kangele", motor: "motora", deniz: "merdiven", gorus: "görüşe" };
const touching = (): boolean => document.body.hasAttribute("data-touch");
function setIcon(el: HTMLElement, name: string): void {
  if (el.dataset.n === name) return;
  el.dataset.n = name;
  el.style.backgroundImage = `url(${iconUrl(name)})`;
}

/** The neighbours being looked for, as marks for the maps. */
const faces = new Map<string, HTMLCanvasElement>();
const mapMarks = (w: World): Mark[] => {
  const marks = marksOf(w),
    out = Object.keys(marks).flatMap((id): Mark[] => {
      const n = w.npcs.find((x) => x.id === id)!;
      return n.hidden || id === lead?.npc ? [] : [{ x: n.x, y: n.y, col: marks[id] }];
    });
  // whoever has said where they are, and what the player has parked
  for (const [id, until] of Object.entries(w.player.phone.seen)) {
    const n = w.npcs.find((q) => q.id === id);
    if (!n || until <= minuteOf(w) || n.hidden) continue;
    const key = `${id}|${Object.values(n.look).join()}`;
    let pic = faces.get(key);
    if (!pic) faces.set(key, (pic = portrait(faceLook(id, n.look)).canvas()));
    out.push({ x: n.x, y: n.y, col: "#5fd07a", pic });
  }
  for (const c of w.player.cars) if (!c.towed && c.id !== w.player.on) out.push({ x: c.x, y: c.y, col: "#4fe3e0", pic: iconCanvas("arac") });
  // a stone in a park that has been moved (sim/edebiyat.ts)
  const iz = allHere() ? edebIz(w) : null;
  if (iz) out.push({ x: iz[0], y: iz[1], col: "#ffc93f" });
  // the yellow car that has been called, and where it is to stand
  const cab = w.taksi;
  if (cab && cab.st !== "tasir" && cab.st !== "gider") {
    if (cab.st === "yolda") out.push({ x: cab.at[0], y: cab.at[1], col: "#ffc21f" });
    if (cab.st === "bekler" || minuteOf(w) >= cab.m) out.push({ x: cab.c.x, y: cab.c.y, col: "#ffc21f", pic: iconCanvas("arac") });
  }
  // red and blue, turn about, wherever one of them is
  w.chase?.units.forEach((u, i) => out.push({ x: u.x, y: u.y, col: (Math.floor(performance.now() / 180) + i) % 2 ? "#ff3a4a" : "#4a7aff" }));
  if (lead?.at) out.push({ x: lead.at[0], y: lead.at[1], col: "#ffc93f", goal: true });
  return out;
};
/** Whom or what the card points at, in a word or two, for the big button. */
function goWhere(w: World): string {
  const n = lead?.npc ? w.npcs.find((q) => q.id === lead!.npc) : undefined;
  return n ? (w.player.met[n.id] ? n.title : "hedefe") : lead?.svc ? (SVC_SHORT[lead.svc] ?? "hedefe") : "hedefe";
}
/** How far down the cards reach on either side of a phone held upright: what is drawn over the street keeps clear of them. */
let cards = { at: -1e9, left: 0, right: 0, toast: 0, words: { left: 0, right: 0, top: 0, bottom: 0 } };
function cardsEnd(now: number): typeof cards {
  // (for the half second in which a notice is still sliding to its place, it is looked at with every picture)
  if (now - cards.at > (toastUntil - now > 2700 ? 0 : 300)) {
    const foot = (id: string): number => ($(id).hidden ? 0 : $(id).getBoundingClientRect().bottom);
    const { left, right, top, bottom } = $("toast").getBoundingClientRect();
    cards = { at: now, left: Math.max(...["need", "goal", "job", "self", "ping", "arrange", "feed"].map(foot)), right: foot("mini-open"), toast: $("toast").offsetHeight, words: { left, right, top, bottom } };
  }
  return cards;
}
window.addEventListener("resize", () => {
  cards.at = -1e9;
  $("way").hidden = true; // the arrow's place belongs to the screen that was; the next picture gives it a new one
  lastHud = 0; // the cards are drawn anew with the next picture, not in a tenth of a second
});
/** An arrow at the edge of the picture towards the next goal, while it is out of sight (ui/way.ts). */
function pointWay(w: World, now: number): void {
  const el = $("way"),
    to = showWay && !panel && !photo && !w.convo && !w.fight && !w.player.sleepUntil && !w.player.routine.on ? lead?.at : undefined;
  if (!to) {
    el.hidden = true;
    return;
  }
  const n = lead!.npc ? w.npcs.find((q) => q.id === lead!.npc) : undefined,
    [tw, th] = renderer.tile(),
    dx = ((n ? n.x : to[0]) - view.x) * tw,
    dy = ((n ? n.y : to[1]) - view.y) * th - 14,
    end = cardsEnd(now),
    free = !touching()
      ? { l: 60, r: 60, t: 70, b: $("prompt").hidden ? 110 : 190 } // over what is being offered, not across it
      : innerHeight < 480
        ? { l: 190, r: 130, t: 40, b: 70 }
        : { l: 34, r: 34, t: Math.max(190, 30 + (dx > innerWidth * 0.1 ? end.right : end.left)), b: $("coach").hidden ? 262 : 300 },
    spot = wayPoint(dx, dy, innerWidth, innerHeight, free),
    // where something is being said just now, it is the words that are read; the arrow is back in three seconds
    q = end.words,
    said = !$("toast").hidden && !!spot && ((touching() && spot.y > innerHeight - free.b - end.toast - 44) || (spot.x > q.left - 48 && spot.x < q.right + 48 && spot.y > q.top - 48 && spot.y < q.bottom + 48)),
    turn = Math.round((Math.atan2(dy, dx) / Math.PI) * 4),
    slant = Math.abs(turn) % 2 === 1;
  el.hidden = !spot || said;
  if (!spot || said) return;
  el.style.transform = `translate(${Math.round(spot.x)}px, ${Math.round(spot.y)}px)`;
  const ar = el.firstElementChild as HTMLElement;
  setIcon(ar, slant ? "okc" : "ok");
  ar.style.transform = `rotate(${(slant ? turn - 1 : turn) * 45}deg)`;
  const dist = `${Math.round(Math.hypot(to[0] - w.player.x, to[1] - w.player.y))} m`;
  if (el.lastElementChild!.textContent !== dist) el.lastElementChild!.textContent = dist;
}

/** Words across the top of the picture for a moment: a new street, a first morning. */
function caption(text: string, over = ""): void {
  $("area").innerHTML = `${over ? `<small>${esc(over)}</small>` : ""}${esc(text)}`;
  areaUntil = performance.now() + (over ? 4200 : 2600);
}

function talkUi(w: World, now: number): void {
  const box = $("talk"),
    c = w.convo;
  box.hidden = !c;
  if (!c) {
    if (typed.key) $("die").hidden = true;
    typed.key = "";
    return;
  }
  const n = w.npcs.find((x) => x.id === c.npc)!;
  const key = `${c.npc}:${c.turns}:${c.text}`;
  if (typed.key !== key) {
    // a roll shows on the box itself, and is heard; what came of it stands before the words, on a plate of its own
    const cast = /^🎲 ([^:]+): (tuttu|tutmadı)[.!]?\s*/u.exec(c.text),
      fell = !cast ? "" : cast[2] === "tuttu" ? "ok" : "no",
      plate = $("talk-cast");
    typed = { text: cast ? c.text.slice(cast[0].length) : c.text, shown: 0, at: now, key };
    plate.hidden = !cast;
    plate.style.visibility = "hidden";
    plate.className = fell;
    if (cast) plate.textContent = `${cast[1]} ${cast[2]}`;
    box.dataset.roll = "";
    clearTimeout(rolled);
    if (fell) {
      // the words wait for the die to come to rest
      typed.at = now + ROLL_MS + 120;
      rollDie($("die"), fell === "ok");
      audio.ui.dice(fell === "ok");
      rolled = window.setTimeout(() => {
        box.dataset.roll = fell;
        plate.style.visibility = "";
      }, ROLL_MS);
    } else $("die").hidden = true;
    face = moodOf(c.text, fell);
    // the thing being talked about stands on the box
    const about = c.ad ? w.player.elden.ads.find((a) => a.id === c.ad) : undefined;
    $("talk-thing").hidden = !about;
    if (about) $("talk-thing").innerHTML = goodPic(about.k, 2);
    $("talk-name").textContent = n.title;
    $("talk-role").textContent = isi(n);
    $("talk-rel").textContent = bondWord(n.rel.player ?? 0, n);
    lead = leadOf(w, lead?.id); // what was just said or bought may have met it
    need = needOf(w);
    const point = leadOpts(w, lead, need),
      // a roll's odds stand at the end of the line, in a box of their own
      lines = c.opts.map((o) => /^(?:📖\s*)?(.*?)(?:\s{2}🎲 (.*))?$/su.exec(o.label)!),
      // short ones stand two to a line, long ones and those with odds have a line to themselves (on a phone); so has the odd one out
      long = lines.map(([, says, odds]) => !!odds || says.length > 16);
    if (long.filter((x) => !x).length % 2) long[long.lastIndexOf(false)] = true;
    $("talk-opts").innerHTML = c.opts.map((o, i) => {
      const [, says, odds] = lines[i];
      return `<button type="button" data-opt="${esc(o.id)}" class="${point.has(o.id) ? "lead" : o.id === "bye" ? "out" : ""}${long[i] ? " wide" : ""}">${icon(optIcon(o.id, o.label), 1.5)}<span>${withOdds(odds ? `${says}  🎲 ${odds}` : says)}</span><i class="n">${i + 1}</i></button>`;
    }).join("");
    // and what can be said without a word
    const wordless = !!w.player.mah && allHere() && c.opts.some((o) => o.id === "bye") && c.opts.length > 2;
    $("talk-hal").hidden = !wordless;
    if (wordless) $("talk-hal").innerHTML = waveRow(w, n);
    spell(typed.text, 0);
    if (fell) $("die").style.bottom = `${Math.round(innerHeight - box.getBoundingClientRect().top)}px`; // it lands on the box
  }
  const shown = Math.max(0, Math.min(typed.text.length, Math.floor((now - typed.at) / 16)));
  if (shown !== typed.shown) {
    // a syllable every few letters, at this neighbour's own pitch; nothing for a pause
    if (Math.floor(shown / 4) !== Math.floor(typed.shown / 4) && /[a-zçğıöşü]/i.test(typed.text[shown - 1] ?? "")) audio.ui.voice(pitchOf(n));
    typed.shown = shown;
    spell(typed.text, shown);
  }
  const speaking = shown > 0 && shown < typed.text.length;
  drawFace($<HTMLCanvasElement>("portrait"), faceLook(n.id, n.look), now < typed.at ? "startled" : face, speaking ? [1, 2, 1, 0][Math.floor(now / 85) % 4] : 0, !speaking && (now / 3100 + n.age * 0.13) % 1 < 0.05);
}
/** Show the first letters of what is being said; the rest is there, unseen, so the box has its full size from the start. */
function spell(text: string, shown: number): void {
  const [, said, rest] = $("talk-text").children;
  said.textContent = text.slice(0, shown);
  rest.textContent = text.slice(shown);
}
/** The timer that marks the box once a die has landed, and what the face over it shows. */
let rolled = 0;
let face: Mood = "calm";
/** What the words do to the face that says them. */
function moodOf(text: string, fell: string): Mood {
  if (fell === "ok") return "glad";
  const t = text.toLocaleLowerCase("tr");
  if (/gözleri doldu|ağla|kırgın|dertli|üzgün|yalnız|ölü|öldü|hastane|mezar|özled|yorgun|kırk bir yıl|içini çekti|sesi titre/.test(t)) return "sad";
  if (/kaşı kalktı|kaşlarını|kızdı|sinir|defol|polis|hesap ver|tehdit|bıçak|geç kald|borcun|sert|ters ters|kovdu|yasak|pahalıdır/.test(t)) return "cross";
  if (/gülümse|güldü|gülüyor|sırıttı|aferin|eline sağlık|sağ ol|teşekkür|afiyet|hoş geldin|günaydın|sevindi|bravo|eyvallah|ne güzel|müesseseden/.test(t)) return "glad";
  return fell === "no" ? "cross" : /\?!|!\?|aa!|ne\?!|vay/.test(t) ? "startled" : "calm";
}
/** Everyone has a voice: higher or lower by who they are, a little lower with the years. */
const pitchOf = (n: { id: string; age: number }): number => {
  let h = 0;
  for (const ch of n.id) h = (h * 31 + ch.charCodeAt(0)) % 97;
  return (WOMEN.has(n.id) ? 330 : 190) * (0.86 + (h / 97) * 0.3) * (1.12 - Math.min(40, Math.max(0, n.age - 20)) * 0.004);
};

/** The picture beside something one can say. */
function optIcon(id: string, label: string): string {
  if (label.includes("🎲")) return "zar";
  const [kind, what] = id.split(":");
  if (kind === "dert") return what === "ver" ? "para" : what === "nasil" ? "konus" : "saglik";
  if (kind === "laf") return what === "yay" ? "haber" : "yildiz";
  if (kind === "tayfa") return "tayfa";
  if (kind === "elden") return what === "bak" ? "mercek" : what === "gel" ? "elden" : what === "iade" ? "yildiz" : "para";
  if (kind === "misafir") return ({ cay: "cay", yemek: "pisir", film: "film", plak: "plak" } as Record<string, string>)[what] ?? "konus";
  return ({ bye: "cik", small: "konus", about: "kisi", news: "haber", buy: "cep", erzak: "tokluk", job: "is", pazarIs: "is", shovel: "is", give: "is", sell: "para", rent: "para", treat: "cay", story: "yildiz", love: "saglik", numara: "telefon", yol: "polis" } as Record<string, string>)[kind] ?? "konus";
}

/** Choose a conversation option and show what it changed as rising text in the world. */
function choose(w: World, opt: string): void {
  const c = w.convo;
  if (!c) return;
  const n = w.npcs.find((x) => x.id === c.npc)!,
    money = w.player.money,
    rel = n.rel.player ?? 0,
    now = performance.now();
  if (w.player.routine.on) handOver(w, false);
  talkChoose(w, opt);
  while (floats.length > 12) floats.shift();
  if (w.player.money < money) floats.push({ text: `−${tl(money - w.player.money)}`, x: w.player.x, y: w.player.y, born: now, col: "#ffd27a" });
  if (w.player.money > money) floats.push({ text: `+${tl(w.player.money - money)}`, x: w.player.x, y: w.player.y, born: now, col: "#9be7a8" });
  const warmer = (n.rel.player ?? 0) - rel;
  if (Math.abs(warmer) >= 2) renderer.fx.feeling(n.x, n.y, warmer > 0);
}

/** Whoever reads faster than it is spelled out can have the whole sentence at once. */
const spellOut = (): boolean => {
  if (typed.shown >= typed.text.length) return false;
  typed.at = -1e9;
  return true;
};
$("talk").addEventListener("click", (e) => {
  if (!(e.target as HTMLElement).closest("button")) spellOut();
});
for (const id of ["talk-opts", "talk-hal"]) $(id).addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-opt]");
  if (b && world) choose(world, b.dataset.opt!);
});

// ---- panels --------------------------------------------------------------------------------
function closePanel(): void {
  if (panel === "phone" && world) hangUp(world);
  if (panel === "send") sendingOver();
  if (run && world?.over) {
    // the days end where the life does
    endPass(world);
    run = null;
  }
  // whatever was opened from a stop leads back to it; a fight that stopped the days is behind one now
  if (run && world && !world.over && !world.fight && panel !== "gecis") {
    if (panel === "fight" && run.stops) run.stops = [{ k: "kavga", m: minuteOf(world), text: "Kavga bitti; nefesini topla." }, ...run.stops.slice(1)];
    return openPanel("gecis");
  }
  panel = null;
  paused = !!photo; // a photograph is taken of a street that stands still
  $("panel").hidden = true;
  $("panel").innerHTML = "";
}

// ---- letting days go by --------------------------------------------------------------------------------------------------
/** For measuring: how much of the time went into the days themselves. */
const sums = { n: 0, ms: 0 };
/** As many minutes as fit into a tenth of a second; then the page is brought up to date and may be pressed. */
function letGo(w: World, r: Run): void {
  const t0 = performance.now();
  let stops: Stop[] = [];
  if (qa) sums.n++;
  do stops = passMinute(w, r.pass);
  while (!stops.length && !w.over && minuteOf(w) < r.pass.to && performance.now() - t0 < 92);
  if (qa) sums.ms += performance.now() - t0;
  if (w.over) {
    run = null;
    endPass(w);
    return closePanel();
  }
  if (stops.length) {
    r.stops = stops;
    r.since = performance.now();
    r.said = "";
    settle(w);
    openPanel("gecis");
  } else if (minuteOf(w) >= r.pass.to) endRun(w, r, "bitti");
  else {
    passStep(w, r);
    if (t0 - jotted > 4000) {
      jotted = t0;
      keep(w);
    }
  }
}
/** What went by is not news any more: nothing of it chimes, floats up or slides in now. */
function settle(w: World): void {
  feel.leave();
  prev.clear();
  snap = true;
  acc = 0;
  arrived = null;
  pinged = w.player.phone.msgs.at(-1)?.id ?? 0;
  pingUntil = 0;
  toastTick = w.toast?.tick ?? -1;
  toastUntil = 0;
  lastArea = "";
  lastAutosaveHour = Math.floor(minuteOf(w) / 60);
  keep(w);
}
function endRun(w: World, r: Run, end: "bitti" | "dur"): void {
  r.end = end;
  r.since = performance.now();
  r.stops = null;
  endPass(w);
  settle(w);
  openPanel("gecis");
}
function startRun(w: World, how: Run["how"], to: number): void {
  auto = null;
  keys.clear();
  zaman.left = null;
  const door = venueAt(w.player.x, w.player.y)?.door?.out;
  bench = door ? [door[0] + 0.5, door[1] + 2] : [w.player.x, w.player.y];
  jotted = performance.now();
  glimpsed = 0;
  run = { pass: beginPass(w, to, how === "yil"), how, stops: null, end: "", said: "", since: 0 };
  openPanel("gecis");
}
/** Out of the pass and back into the street; what was not lived through can be gone on with later. */
function leaveRun(w: World, live = false): void {
  const r = run;
  run = null;
  if (r) zaman.left = r.pass.to > minuteOf(w) + 60 ? { to: r.pass.to, how: r.how } : null;
  handOver(w, live);
  closePanel();
}
/** To wherever a stop can be seen to. */
function goSee(w: World, go: Go): void {
  if (go.npc || go.at || go.svc) {
    const spot = spotOf(w, go);
    if (go.npc && spot) return walk(w, spot[0], spot[1], { kind: "npc", id: go.npc });
    if (spot && PARENT[go.svc ?? ""] !== "hayat") return walk(w, spot[0], spot[1], go.svc ? { kind: "at", x: spot[0], y: spot[1] } : null);
  }
  if (go.tab || go.svc) return openPanel("journal", go.tab ?? "life");
  tel.app = go.app ?? "home";
  tel.arg = go.arg ?? "";
  openPanel("phone");
}
/** A button on the page of time, or on the page of days going by. */
function timeButton(w: World, code: string): void {
  if (panel === "zaman") {
    const ask = timePress(w, code);
    if (ask?.pass) return startRun(w, ask.pass.how, ask.pass.to);
    if (ask?.live !== undefined || ask?.walk) {
      if (ask.live !== undefined) handOver(w, ask.live);
      closePanel();
      if (ask.walk) walk(w, ask.walk[0], ask.walk[1]);
      return;
    }
    return openPanel("zaman");
  }
  if (!run) return closePanel();
  // the card has only just come up, under a finger that was on its way to "Dur": that press was not an answer
  if ((run.stops || run.end) && !run.said && performance.now() - run.since < 300) return;
  const r = run;
  if (code.startsWith("is:") && byHand(w, code.slice(3), () => {
    runPress(w, r, code);
    openPanel("gecis");
  })) return;
  const did = runPress(w, r, code);
  if (did === "son") return endRun(w, r, "dur");
  if (did === "sur") {
    r.stops = null;
    r.end = "";
    r.said = "";
    resumePass(w, r.pass);
  } else if (did === "tekrar") return startRun(w, r.how, minuteOf(w) + (r.how === "ay" ? 30 : r.how === "hafta" ? 7 : 1) * DAY);
  else if (did === "devral" || did === "canli") return leaveRun(w, did === "canli");
  else if (did) {
    leaveRun(w);
    return goSee(w, did.go);
  }
  openPanel("gecis");
}

/** One answer is given with one's hands before it is given at all: the voice of an evening is had out (ui/yuzles.ts). Whoever walks off leaves it to the
 * dice as it stands. True: it is under way, and `then` follows when it is over. */
function byHand(w: World, id: string, then: () => void): boolean {
  const h = w.player.huy,
    cup = id === "e" && w.player.career.at?.k === "dis" && allHere() ? disBench(w, "mesai", "e") : null;
  if (cup) {
    // an evening for a cup, with the stick in one's own hand
    elOyna(w, cup, (score) => {
      if (score !== null) w.player.dis!.f.el = score;
      then();
    });
    return true;
  }
  if (id !== "d" || w.player.career.at?.k !== "huy" || !h || !allHere()) return false;
  yuzles(w, (score) => {
    if (score !== null) h.f.duel = score;
    then();
  });
  return true;
}
/** Some of what a counter offers is done with one's own hands (ui/el.ts): a pot is kept over its flame, a tune is played, a bar is lifted, an arm put on a
 * table. How it went goes along with the press; whoever leaves it to the dice presses as ever. True: it is under way. */
function atHand(w: World, page: string, id: string): boolean {
  if (!allHere()) return false;
  const [k, a = "", b] = id.split(":"),
    job = b !== undefined ? null : page === "mutfak" && k === "ocak" ? pan(w, a) : (page === "hobi" || page === "zanaat") && k === "elle" ? workbench(w, a) : (aksBench(w, page, id) ?? disBench(w, page, id));
  if (!job) return false;
  const act = serviceView(w, page).groups.flatMap((g) => g.actions).find((q) => q.id === id);
  if (!act || act.off) return false;
  elOyna(w, job, (score) => {
    const said = serviceAct(w, page, score === null ? id : `${id}:${score.toFixed(2)}`, 0);
    // what was caught is what was before one
    if (page === "zanaat" && a === "foto") albume(w, gorulen(w, KADRAJ, KADRAJ.nokta));
    afterwards(w, said);
  });
  return true;
}
/** What has just been done with them, and the page or the street it leads back to. */
function afterwards(w: World, said: string): void {
  if (w.player.career.at) return openPanel("mesai");
  if (w.player.held) {
    w.toast = { text: said, tick: w.tick };
    return closePanel();
  }
  openService(svc.id, said);
}
/** The last Friday of the month: out on to it, with a room full of people looking. */
function onStage(w: World): void {
  openService("hobi"); // a page to stand on; what is on it is thrown away at once
  elOyna(w, stage(w), (score) => afterwards(w, mikCal(w, score)));
}
/** A picture of what is before one. */
const paintHere = (w: World): void => afterwards(w, resimYap(w, gorulen(w)));
/** An answer given at work, across a desk, in an examination hall or on a quay. */
function deskPress(w: World, code: string): void {
  if (code.startsWith("yol:") && byHand(w, code.slice(4), () => {
    if (workPress(w, code)) openPanel("mesai");
  })) return;
  if (workPress(w, code)) openPanel("mesai");
  else {
    closePanel();
    // a year away is not sat out in front of a dark screen
    if (w.player.held === "asker" && !run && !panel) openPanel("zaman", "gec");
  }
}
/** A life from before anybody was asked: once, and then never again. */
function whoIs(w: World, sex: "k" | "e"): void {
  w.player.bio.sex = sex;
  if (sex === "k") w.player.look.extra |= LADY;
  serviceAtStart(w);
  closePanel();
}
/** A life in figures, for the page that closes it: what there was none of is said in words. */
function balance(w: World, left: number): string {
  const met = Object.keys(w.player.met).length,
    errands = w.player.done.errand ?? 0;
  return `${met ? `${count(met)} komşu tanıdı` : "Kimseyle tanışmadı"}, ${errands ? `${count(errands)} emanet taşıdı` : "kimsenin emanetini taşımadı"}. ${left > 0 ? `Geride ${tl(left)} bıraktı.` : left < 0 ? `Geride ${tl(-left)} borç bıraktı.` : "Geride beş kuruş bırakmadı."}`;
}

/** What the last try in the skill tree said. */
let perkMsg = "";
/** The counter the player is standing at, what the clerk last said and what is typed in the amount box. */
const svc = { id: "", msg: "", amount: "" };
function openService(id: string, msg = ""): void {
  if (id === "dukkan") return openShopBook();
  svc.id = id;
  svc.msg = msg;
  if (id === "canta" || id === "hayat") openPanel("journal", id === "canta" ? "bag" : "life");
  else openPanel("svc");
}
/** A counter laid out from its plain description, and whether it has a box to type an amount into. */
function counterPage(w: World): [string, boolean] {
  const v = serviceView(w, svc.id),
    needs = v.groups.some((g) => g.actions.some((a) => a.amount)),
    table = (rows: [string, string][]) => (rows.length ? `<div class="rows">${rows.map(([k, val]) => `<div><span>${esc(k)}</span><b>${esc(val)}</b></div>`).join("")}</div>` : "");
  return [
    `<h2>${esc(v.title)}</h2><p>${esc(v.sub)}</p>${svc.id === "masa" ? `<img class="masa" alt="" src="${tablePic(w)}" />` : svc.id === "huy" ? egriPic(w) : svc.id === "hal" ? halBas(w) : svc.id === "hobi" ? duvar(w) : svc.id === "radyo" ? radyoBas(w) : svc.id === "conk" ? conkBas(w) : ""}
      ${svc.msg ? `<p class="said" role="status">${esc(svc.msg)}</p>` : ""}
      ${table(v.lines)}
      ${v.closed ? `<p class="shut">${esc(v.closed)}</p>` : ""}
      ${needs ? `<label class="field amount">Tutar ya da miktar<input id="svc-amount" inputmode="decimal" autocomplete="off" placeholder="örn. 250" value="${esc(svc.amount)}" /></label>` : ""}
      ${v.groups.map((g) => `${g.title ? `<h3>${esc(g.title)}</h3>` : ""}${g.soz ? alinti(g.soz.t, g.soz.dil, g.soz.eser) : ""}${g.note ? `<p class="note">${esc(g.note)}</p>` : ""}${g.pic ? zanaatPic(w, g.pic) : ""}${table(g.lines ?? [])}<div class="menu">${g.actions.map((a) => `<button data-svc="${esc(a.id)}" ${a.off ? `disabled title="${esc(a.off)}"` : ""}${ware(w, svc.id, a.id) ? ` class="ware"` : ""}>${ware(w, svc.id, a.id)}${withOdds(a.label)}${a.amount ?? a.not ? ` <small>${esc(a.amount ?? a.not ?? "")}</small>` : ""}${a.off ? ` <small>${ware(w, svc.id, a.id) ? "" : "· "}${esc(a.off)}</small>` : ""}</button>`).join("")}</div>`).join("")}`,
    needs,
  ];
}

/** What this year was meant for and how far it has come, and what became of the ones before it. */
function aimsOf(w: World): string {
  const y = allHere() ? yearLines(w) : null;
  if (!y || (!y.now.length && !y.past.length)) return "";
  return `<h3>Bu yıl</h3>${y.now.length ? `<div class="list">${y.now.map(([a, b, ok]) => `<div class="row yil ${ok ? "good" : ""}"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("")}</div>` : `<p class="note">Bu yılın sayfası boş. Boş sayfanın da hesabı olmuyor.</p>`}
      ${y.past.length ? `<div class="times">${y.past.slice(0, 4).map(([a, b]) => `<span><b>${a}</b> ${esc(b)}</span>`).join("")}</div>` : ""}`;
}
/** Whether only years may end this life. */
const onlyOld = (w: World): boolean => w.player.omur?.ayar === "yasli";
/** The book: everything about one's own life in one place. A row of pictures across the top turns the pages. */
const PAGES: [string, string, string, string[]][] = [
  // page, its name, its picture, and the tabs that belong to it
  ["goals", "Bugün", "hedef", ["goals", "stories", "raf"]],
  ["self", "Ben", "kisi", ["self"]],
  ["skills", "Yetenek", "yetenek", ["skills"]],
  ["bag", "Cep", "cep", ["bag"]],
  ["life", "Hayat", "hayat", ["life"]],
  ["people", "Mahalle", "konus", ["people", "log", "gazete"]],
];
let page = "goals";
function book(w: World, tab: string): string {
  const p = w.player,
    m0 = minuteOf(w),
    r = p.rpg,
    seg = (tabs: [string, string][]) => `<div class="tabs seg-row">${tabs.map(([id, label]) => `<button data-tab="${id}" class="${tab === id ? "on" : ""}">${label}</button>`).join("")}</div>`;
  page = tab;
  let body = "";
  if (tab === "goals") {
    // chapters already behind you, the one you are in and the one after it; the rest stay a surprise
    const at = CHAPTERS.indexOf(nextGoal(w)?.chapter ?? CHAPTERS[CHAPTERS.length - 1]),
      left = p.rent.due - m0;
    lead = leadOf(w, lead?.id);
    body = `<h2>Defter</h2>${seg([["goals", "Hedefler"], ["stories", "Hikâyeler"], ["raf", "Raf"]])}
      ${lead ? `<div class="now">${icon("hedef", 2)}<span><small>Sırada</small><b>${esc(lead.text)}</b></span>${lead.at || lead.app ? `<button class="btn primary" data-a="go">${lead.at ? "Git" : "Telefonu aç"}</button>` : ""}</div>` : ""}
      ${allHere() ? kartRow(w) : ""}${aimsOf(w)}
      ${CHAPTERS.slice(Math.max(0, at - 1), at + 2).map((ch) => `<h3>${esc(ch)}</h3>${GOALS.filter((g) => g.chapter === ch).map((g) => `<div class="check ${goalMet(w, g) ? "done" : ""}"><i></i><span>${esc(g.text(w))}</span></div>`).join("")}`).join("")}
      ${at + 2 < CHAPTERS.length ? `<p class="note">Daha ileride ${CHAPTERS.length - at - 2} bölüm daha var.</p>` : ""}
      <h3>Hesap</h3><div class="times"><span>Cüzdan ${tl(p.money)}</span><span>Banka ${tl(p.fin.bank)}</span>${p.golge?.kirli ? `<span>Kutu ${tl(p.golge.kirli)}</span>` : ""}<span>Net varlık ${tl(netWorth(w))}</span><span>Kovada ${p.fish} balık</span><span>Teslim edilen iş ${count(p.done.errand ?? 0)}</span><span>${p.rent.owed ? `Kira borcu ${tl(p.rent.owed)}` : p.home.rent ? `Kiraya ${Math.floor(left / DAY)} gün ${Math.floor((left % DAY) / 60)} saat` : "Kira yok"}</span></div>
      <h3>Vapur saatleri</h3><div class="times">${FERRIES.map((a) => `<span>${clockText(a)}</span>`).join("")}</div>`;
  } else if (tab === "raf") {
    body = `<h2>Raf</h2>${seg([["goals", "Hedefler"], ["stories", "Hikâyeler"], ["raf", "Raf"]])}${rafPage(w)}`;
  } else if (tab === "stories") {
    body = `<h2>Hikâyeler</h2>${seg([["goals", "Hedefler"], ["stories", "Hikâyeler"], ["raf", "Raf"]])}
      <p class="note">Sırası gelenin başında sarı bir ünlem durur. ${icon("zar", 1)} işaretli seçenekler bir niteliğe zar atar; şansı yanında yazar.</p>
      <div class="list">${STORY_PEOPLE.map((id) => {
        const l = storyLine(w, id);
        return `<div class="row story"><b>${esc(STORY_NAMES[id])}</b><span><em>${l.head}</em> ${esc(l.text)}</span></div>`;
      }).join("")}</div>`;
  } else if (tab === "self") {
    const origin = ORIGINS.find((o) => o.id === p.bio.origin)!,
      left = p.bio.sex ? `${p.bio.sex === "k" ? "Kadın" : "Erkek"} · ` : "",
      faith = FAITHS.find(([id]) => id === p.bio.faith)![1],
      born = p.bio.born === undefined ? dateOf(0).y - p.bio.age : dateOf(p.bio.born).y,
      traits = r.traits.map((id) => TRAITS.find((t) => t.id === id)?.label ?? id).join(", ");
    body = `<h2>${esc(p.name)}</h2><p>${left}${esc(origin.label)} · ${esc(LEVELS[p.school.level])} · ${ageOf(w)} yaşında (${born} doğumlu) · ${esc(faith)} · ${esc(traits || "huyu yok")}</p>
      <div class="sheet-lvl"><b>Seviye ${r.level}</b><span class="bar"><i style="transform:scaleX(${((r.xp) / levelNeed(r.level)).toFixed(3)})"></i></span><em>${Math.floor(r.xp)}/${levelNeed(r.level)} deneyim${r.points ? ` · <button data-tab="skills" class="link">${r.points} yetenek puanın var</button>` : ""}</em></div>
      ${ATTRS.map((a) => `<div class="stat attr"><b>${ATTR_LABELS[a][0]}</b><span class="pips">${Array.from({ length: 10 }, (_, i) => `<i class="${i < r.attr[a] ? "on" : ""}"></i>`).join("")}</span><em>${r.attr[a]}/10${r.attr[a] < 10 ? ` · ${Math.floor(r.axp[a])}/${attrNeed(r.attr[a])}` : ""}</em><small>${esc(ATTR_LABELS[a][1])}</small></div>`).join("")}<h3>Hâl ve şan</h3>
      ${STAT_KEYS.map((k) => `<div class="stat"><b>${STAT_LABELS[k][0]}</b><span class="bar"><i style="transform:scaleX(${Math.max(0.02, p.stats[k] / 100).toFixed(3)})"></i></span><em>${Math.round(p.stats[k])} · ${grade(p.stats[k])}</em><small>${STAT_LABELS[k][1]}</small></div>`).join("")}`;
  } else if (tab === "skills") {
    body = `<h2>Yetenekler</h2><p>${r.points ? `<b>${r.points} puanın var.</b> ` : ""}Seviye atladıkça bir puan kazanırsın; basamak için nitelik 3, 5 ya da 7 olmalı. Nitelikler yaptığın işle büyür.</p>${perkMsg ? `<p class="said" role="status">${esc(perkMsg)}</p>` : ""}
      <div class="tree">${ATTRS.map((a) => `<div class="branch"><h4>${ATTR_LABELS[a][0]} <small>${r.attr[a]}</small></h4>${PERKS.filter((k) => k.attr === a).map((k) => { const got = r.perks.includes(k.id), why = perkBlock(p, k.id); return `<button data-perk="${k.id}" class="perk ${got ? "got" : why ? "locked" : "ready"}" ${got || why ? "aria-disabled=\"true\"" : ""}><b>${esc(k.label)}</b><small>${esc(k.text)}</small><em>${got ? "öğrenildi" : why ?? "öğren · 1 puan"}</em></button>`; }).join("")}</div>`).join("")}</div>`;
  } else if (tab === "bag" || tab === "life") {
    const id = tab === "bag" ? "canta" : "hayat";
    if (svc.id !== id) Object.assign(svc, { id, msg: "", amount: "" });
    body = `<div class="svc">${counterPage(w)[0]}${tab === "bag" ? `<div class="menu foot"><button data-svc="go:zula">Dolabın arkası, bagaj</button><button data-svc="go:suc">Karanlık işler</button></div>` : ""}</div>`;
  } else if (tab === "gazete") {
    body = `<h2>Mahalle</h2>${seg([["people", "Tanıdıklar"], ["log", "Haberler"], ["gazete", "Posta"]])}${paperPage(w)}`;
  } else if (tab === "people") {
    const people = w.npcs
      .filter((n) => p.met[n.id])
      .sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))
      .map((n) => {
        const after = aimShort(w, n),
          kept = memoryShort(n, minuteOf(w)),
          mine = handOf(p, n.id);
        return `<div class="item who">${faceTag(w, n.id)}<div><b>${esc(n.title)}</b><em>${bondWord(n.rel.player ?? 0, n)}</em><span>${esc(isi(n))} · ${n.age} yaşında${mine ? " · senin adamın" : ""}${n.gen ? ` · ${esc(bornAs(n))}` : ""}${yerSoz(w, n) ? ` · ${esc(yerSoz(w, n))}` : ""}</span>${after || kept ? `<p class="tags">${after ? `<i>${esc(after)}</i>` : ""}${kept ? `<i class="${kept.good ? "good" : "bad"}">${esc(kept.text)}</i>` : ""}</p>` : ""}${(BIO[n.id] ?? []).slice(0, p.met[n.id].facts).map((f) => `<q>${esc(f)}</q>`).join("")}${kart(n) ? `<span>Esin: ${esc(kart(n)!.esin)}</span>` : ""}</div></div>`;
      })
      .join("");
    const said = w.talk.list.filter((q) => q.who === "sen" && w.talk.heard.includes(q.id) && !q.k.startsWith("akla")).slice(-3).reverse();
    body = `<h2>Mahalle</h2>${seg([["people", "Tanıdıklar"], ["log", "Haberler"], ["gazete", "Posta"]])}<p>${esc(BUILDINGS.find((b) => b.id === homeOfTier(p.home.tier))!.name)} · ${Object.keys(p.met).length}/${PEOPLE.length} komşuyla tanıştın</p>
      ${said.length ? `<h3>Hakkında konuşulan</h3><div class="list">${said.map((q) => `<div class="item"><span>${reach(w, q)} kişi biliyor</span><q>${esc(q.text)}</q></div>`).join("")}</div><h3>Tanıdıkların</h3>` : ""}
      <div class="list">${people || "<p>Henüz kimseyle tanışmadın. Birinin yanına git, konuş.</p>"}</div>`;
  } else {
    body = `<h2>Mahalle</h2>${seg([["people", "Tanıdıklar"], ["log", "Haberler"], ["gazete", "Posta"]])}<div class="list">${[...w.feed].reverse().slice(0, 14).map((f) => `<div class="item"><span>${clockText(f.m)} · ${dateText(f.m, false)}</span><q>${esc(f.text)}</q></div>`).join("") || "<p>Mahallede bugün konuşulacak bir şey olmadı. Olunca buraya düşer.</p>"}</div>`;
  }
  return `<div class="sheet card book"><nav class="book-top" aria-label="Defterin sayfaları">${PAGES.map(([id, label, pic, tabs]) => `<button data-tab="${id}" class="${tabs.includes(tab) ? "on" : ""}" ${tabs.includes(tab) ? `aria-current="page"` : ""}>${icon(pic, 2)}<span>${label}</span>${id === "skills" && r.points ? `<b>${r.points}</b>` : ""}</button>`).join("")}</nav><div class="book-page"><button type="button" class="x" data-a="close" aria-label="Kapat">${icon("kapat", 1.5)}</button>${body}</div></div>`;
}

function openPanel(name: string, tab = "goals"): void {
  if (!world) return;
  const w = world;
  panel = name;
  paused = true;
  keys.clear();
  const el = $("panel"),
    page = name === "svc" ? `svc:${svc.id}` : name === "zaman" ? `zaman:${zaman.tab}` : name === "journal" ? `journal:${tab}` : name,
    again = !el.hidden && el.dataset.page === page, // the same page drawn again after a press: it does not rise a second time, nor jump back to its top
    low = again ? (el.firstElementChild?.scrollTop ?? 0) : 0;
  if (el.hidden) toastUntil = 0; // what was just called out in the street does not hang over the page
  el.dataset.page = page;
  el.toggleAttribute("data-again", again);
  el.hidden = false;
  if (name === "over") {
    el.innerHTML = endPage(w, (left) => balance(w, left));
    return;
  } else if (name === "miras") {
    el.innerHTML = tablePage(w);
    return;
  } else if (name === "send") {
    el.innerHTML = sendPage();
    void sendingWork(w, () => {
      if (panel === "send") openPanel("send");
    });
    return;
  } else if (name === "svc") {
    const [page, needs] = counterPage(w);
    el.innerHTML = `<div class="sheet card svc">${page}
      <div class="menu foot">${PARENT[svc.id] ? `<button data-svc="go:${PARENT[svc.id]}">← Geri</button>` : ""}<button class="primary" data-a="close">Çık</button></div></div>`;
    if (needs && !touching()) $<HTMLInputElement>("svc-amount").focus();
    crossOut(el);
    // what a press brought about is said at the top; only the wares further down keep their place
    if (low && !svc.msg) el.firstElementChild!.scrollTop = low;
    return;
  } else if (name === "zaman") {
    if (tab === "gec" || tab === "duzen" || tab === "ajanda") zaman.tab = tab;
    // drawn again after a press, the page gives the keyboard back to the button that was pressed
    const held = again && !touching() ? (document.activeElement as HTMLElement | null)?.dataset?.t : undefined;
    el.innerHTML = timePage(w);
    crossOut(el);
    if (!touching()) ((held && el.querySelector<HTMLElement>(`[data-t="${CSS.escape(held)}"]`)) || el.querySelector<HTMLElement>(".tabs .on"))?.focus({ preventScroll: true });
    el.firstElementChild!.scrollTop = low;
    if (dayOf(minuteOf(w)) >= 1) w.player.done.zaman = 1; // introduced
    return;
  } else if (name === "kol") {
    const held = again && !touching() ? (document.activeElement as HTMLElement | null)?.dataset?.kol : undefined;
    el.innerHTML = kolPage(w, lead);
    kolBakildi(w);
    crossOut(el);
    if (!touching()) ((held && el.querySelector<HTMLElement>(`[data-kol="${CSS.escape(held)}"]`)) || el.querySelector<HTMLElement>(".kol-say .on"))?.focus({ preventScroll: true });
    el.firstElementChild!.scrollTop = low;
    return;
  } else if (name === "kimlik") {
    el.innerHTML = `<div class="sheet card"><p class="eyebrow">Bir kez sorulur</p><h2>${esc(w.player.name)} kadın mı, erkek mi?</h2><p>Bu hayat, oyuna okul ve askerlik gelmeden önce başladı. Kaydında yazmıyor; bilinmesi gerekiyor.</p><div class="menu even"><button class="primary" data-sex="k">Kadın</button><button class="primary" data-sex="e">Erkek</button></div></div>`;
    if (!touching()) el.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    return;
  } else if (name === "mesai") {
    if (!w.player.career.at && !desk.over) return closePanel();
    el.innerHTML = workPage(w, withOdds, rich);
    if (!touching()) el.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    return;
  } else if (name === "gecis") {
    if (!run) return closePanel();
    el.innerHTML = passPage(w, run);
    if (!run.stops && !run.end) passStep(w, run);
    if (!touching()) el.querySelector<HTMLButtonElement>("button.primary")?.focus({ preventScroll: true });
    return;
  } else if (name === "closet") {
    const top = el.querySelector(".closet")?.scrollTop ?? 0;
    el.innerHTML = closetPage(w);
    el.querySelector(".closet")!.scrollTop = top;
  } else if (name === "phone") {
    const at = el.querySelector(".ph-body")?.scrollTop ?? 0,
      same = el.querySelector<HTMLElement>(".ph-screen")?.dataset.app === (w.player.phone.call ? "call" : tel.app);
    el.innerHTML = phonePage(w);
    const body = el.querySelector<HTMLElement>(".ph-body");
    if (body) body.scrollTop = "end" in body.dataset ? body.scrollHeight : same && !tel.top ? at : 0;
    tel.top = false;
    if (!same) el.querySelector(".ph-screen")!.classList.add("turn");
    callAt = performance.now();
    return;
  } else if (name === "fight") {
    const f = w.fight;
    if (!f) return closePanel();
    const p = w.player,
      moves = fightMoves(w),
      // a bar starts from where it stood before the round and is brought down when the blow lands; a pale one behind it
      // lingers, so that what was lost can be seen going
      size = (v: number, max: number) => `scaleX(${Math.max(0, Math.min(1, v / max)).toFixed(3)})`,
      bar = (v: number, max: number, cls: string, from = v, late = 0) => `<span class="bar ${cls}" style="--late:${late}ms"><u data-to="${size(v, max)}" style="transform:${size(from, max)}"></u><i data-to="${size(v, max)}" style="transform:${size(from, max)}"></i></span>`;
    // what the last move did, so the panel can show the blow: the bars are compared with the round before
    const hits = fightSeen.round === f.round || f.round === 0 ? "" : `${p.stats.saglik < fightSeen.hp - 0.5 ? " hurt" : ""}${f.hp < fightSeen.foe - 0.5 ? " land" : ""}`;
    if (hits) audio.ui.swing();
    const before = fightSeen.round === f.round || f.round === 0 || fightSeen.round < 0 ? { hp: p.stats.saglik, foe: f.hp } : { hp: fightSeen.hp, foe: fightSeen.foe },
      answer = hits.includes("land") ? 560 : 90; // when the foe's blow arrives (render/renderer.ts: WIND, ANSWER)
    if (fightSeen.round !== f.round) fightSeen = { round: f.round, hp: p.stats.saglik, foe: f.hp, dealt: f.round ? Math.max(0, fightSeen.foe - f.hp) : 0, taken: f.round ? Math.max(0, fightSeen.hp - p.stats.saglik) : 0 };
    const result: Record<string, string> = { yendi: "Kazandın.", yenildi: w.over ? "Hayat bitti." : "Yere serildin.", kacti: "Kaçtın.", yatisti: "Yatıştı.", korkuttu: "Geri çekildi.", verdi: "Canını kurtardın." };
    // between ropes the street is upstairs: what goes on is shown over the page (ui/aksam.ts)
    const ring = f.why !== "ring" ? "" : ringPic(w, f.done === "yendi" ? "kazandi" : f.done ? "bitti" : hits === " hurt land" ? "ikisi" : hits === " land" ? "vurdu" : hits === " hurt" ? "yedi" : "gong");
    el.innerHTML = `${ring ? `<div class="ringde" aria-hidden="true"><div class="an-sahne" style="--kare:url(${ring})"><i></i><i></i><i></i><i></i></div></div>` : ""}<div class="sheet card fight${hits}" style="--late:${answer}ms" role="dialog" aria-label="Kavga"><p class="eyebrow">${f.why === "ring" ? "Dövüş gecesi" : "Kavga"} · ${f.done ? f.round : f.round + 1}. ${f.why === "ring" ? "raunt" : "tur"}</p><h2>${esc(f.name)}${f.armed >= 2 ? " <small>bıçaklı</small>" : f.armed ? " <small>sopalı</small>" : ""}</h2>
      <div class="vs"><div><b>${esc(p.name)}</b>${bar(p.stats.saglik, 100, "hp", before.hp, answer)}<em>Sağlık ${Math.round(p.stats.saglik)}</em>${bar(p.energy, 100, "en")}<em>Nefes ${Math.round(p.energy)}</em></div>
      <div><b>${esc(f.name)}</b>${bar(f.hp, f.max, "foe", before.foe, 90)}<em>${f.hp <= 0 ? "yerde" : f.hp < f.max * 0.35 ? "sendeliyor" : f.hp < f.max * 0.7 ? "yaralı" : "ayakta"}</em></div></div>
      <div class="log" aria-live="polite">${f.log.map((l) => `<p>${esc(l)}</p>`).join("")}</div>
      ${f.done ? `<p class="said"><b>${result[f.done] ?? "Bitti."}</b>${f.hospital ? " Gözünü hastanede açacaksın." : ""}</p><div class="menu"><button class="primary" data-a="fightclose">Tamam</button></div>`
        : `<div class="menu moves">${moves.map((mv, i) => { const ch = moveChance(w, mv), words = moveWords(f, mv); return `<button data-move="${mv}" title="${esc(words[1])}"><i>${i + 1}</i><b>${esc(words[0])}</b>${ch === null ? "" : `<em>%${Math.round(ch * 100)}</em>`}<small>${esc(words[1])}</small></button>`; }).join("")}</div>`}
      </div>`;
    void el.offsetWidth; // the bars are in place: let them go
    for (const i of el.querySelectorAll<HTMLElement>(".bar [data-to]")) i.style.transform = i.dataset.to!;
    const logEl = el.querySelector(".log");
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
    return;
  } else if (name === "pause") {
    el.innerHTML = `<div class="sheet card"><h2>Mola</h2><p>Daramcık seni bekliyor; saat ${clockText(minuteOf(w))}.</p>
      <div class="menu even"><button class="primary wide" data-a="close">Devam et</button><button data-a="saves">Kaydet / Yükle</button><button data-a="journal">Defter</button><button data-a="map">Harita</button><button data-a="help">Nasıl oynanır</button><button class="half" data-a="photo">Fotoğraf modu</button><button class="half" data-a="share">Bir ömür Daramcık</button><button data-a="sound" aria-pressed="${audio.isOn()}">Ses: ${audio.isOn() ? "açık" : "kapalı"}</button><button data-a="music" aria-pressed="${audio.musicOn()}">Müzik: ${audio.musicOn() ? "açık" : "kapalı"}</button><button data-a="way" aria-pressed="${showWay}">Yol işareti: ${showWay ? "açık" : "kapalı"}</button><button data-a="harsh" aria-pressed="${isHarsh()}" title="18+: Kaan, Cemo ve Sedat Reis küfürlü konuşur">Sert dil: ${isHarsh() ? "açık" : "kapalı"}</button><button class="wide" data-a="quit">Ana menü</button></div>
      <h3>Ömür</h3><p class="note">${onlyOld(w) ? "Kimse yaşlanmadan ölmez; kaza ve hastalık hastanede biter." : "Kendine bakan uzun yaşar; bakmayana beden, yol ve sokak önce haber verir, sonra hesap sorar."}</p><div class="menu even" role="group" aria-label="Ömür"><button data-a="omur:gercek" class="${onlyOld(w) ? "" : "on"}" aria-pressed="${!onlyOld(w)}">Gerçekçi</button><button data-a="omur:yasli" class="${onlyOld(w) ? "on" : ""}" aria-pressed="${onlyOld(w)}">Yalnız yaşlılıktan</button></div>
      <h3>Görüntünün boyu</h3><div class="menu even three"><button data-z="out" aria-label="Uzaklaş">−</button><button data-z="reset">Eski boyu</button><button data-z="in" aria-label="Yaklaş">+</button></div></div>`;
  } else if (name === "map") {
    el.innerHTML = `<div class="sheet card city"><h2>Harita</h2><p>Gitmek istediğin yere dokun; karakterin yürür.</p>
      <div class="city-scroll"><canvas id="city"></canvas></div>
      <div class="place-row">${places(w).map((q) => `<button data-place="${q.id}">${placeIcon(q)}${esc(q.name)}</button>`).join("")}</div></div>`;
    const cv = $<HTMLCanvasElement>("city"),
      box = cv.parentElement!;
    mapK = Math.max(12, Math.min(16, Math.floor(box.clientWidth / 132)));
    drawCity(cv, w, mapMarks(w), mapK, performance.now());
    box.scrollLeft = cityX(w.player.x, mapK) - box.clientWidth / 2;
  } else if (name === "help") {
    el.innerHTML = `<div class="sheet card"><h2>Nasıl oynanır</h2>
      <h3>Hareket</h3><p><b>WASD</b> ya da ok tuşlarıyla yürü, <b>Shift</b> ile koş. Telefonda sol alttaki çubukla yürürsün; sonuna kadar itersen koşar. Yere, bir insana ya da bir dükkâna dokunursan karakterin oraya kendisi gider.</p>
      <h3>Sokakta söz</h3><p>Açıkta biri dört adım yakınındaysa küçük bir düğme çıkar (bilgisayarda <b>Q</b>): selam ver, laf at. Selam günde bir işe yarar, laf dostunu güldürür, ötekini kırar; bazısı üstüne yürür. İki kişi bağrışıyorsa ya da birini sen kırdıysan <b>Yatıştır</b> çıkar. Üstünde bıçak ya da silah varsa onu göstermek de bir sözdür: sokak iki dakikada boşalır, gören polis beklemez.</p>
      <h3>Sıradaki iş</h3><p>Sol üstteki kart ne yapacağını söyler; yerdeki sarı ışıklar, sarı ok ve haritadaki işaret yerini gösterir. Karta dokun ya da <b>G</b>'ye bas: karakterin oraya yürür. Konuşurken sarı düğme o işi ilerletir. İşaretleri Mola menüsünden kapatabilirsin.</p>
      <h3>Telefon</h3><p><b>T</b> ile açılır. Selamlaştığın insanlardan numara istersin; sonra arar, nerede olduklarını sorar, çaya çağırırsın. Verdiğin sözü tut: karşındaki gerçekten gidip bekler. <b>İş Kapısı</b>'na gün boyu iş düşer: yakın paketler yürüyerek, kurye işleri tekerlekle, nakliye arabayla. <b>Bankam</b>'dan kira gönderilir.</p>
      <h3>Elden</h3><p>Telefondaki <b>Elden</b>, komşuların elden çıkardıkları. Beğendiğine <b>Git, gör</b> de: sokaktaysa yanına, evdeyse zilini çalmaya gidersin. İyice bak, kusurunu bul, pazarlığını yap. Evde onar, ilana koy; alıcı mesaj atar, söz verdiğini götürürsün. Kusurunu saklarsan duyulur. Salı pazarında örtü de serebilirsin.</p>
      <h3>Tekerlek</h3><p>Rıhtımda günlük scooter kiralanır; Yokuş Oto Galeri satar, tamir eder. Aracın yanında <b>E</b> bindirir, durunca <b>E</b> indirir; <b>WASD</b> ya da çubukla gideceğin yönü gösterirsin, <b>boşluk</b> kornadır. Yağmurda ve karda kayar, benzini biter (pompa Tulumba Sokak'ın ağzında), yayaya çarparsa hayat değişir. Ehliyetin yoksa polise görünme. Yokuş Oto Galeri ehliyeti olana günlük araba da verir; depozitosu ayrı. Direklerdeki iki kutudan biri fotoğraf çeker: ceza mesajla gelir, <b>Telefon › Araç</b>'tan on beş gün içinde ödersen dörtte biri silinir. Cezası duran araç satılmaz; dört tekerlek iki yılda bir muayeneye girer.</p>
      <h3>Taksi ve kareli moped</h3><p>Telefon › Araç sayfasının tepesinde <b>Dama</b> var: gideceğin yere bas, sarı bir araba Selvi Yokuşu'ndan iner, en yakın yol kenarında altı dakika bekler. Yanına gidip <b>Bin</b>. Mahalle içi hep kısa mesafedir; şoförlerin bu konuda fikri vardır. Çağırıp gelmeyenin yıldızı düşer, yıldızı düşen daha çok bekler. Yağmurda, içki varken, ayakta duramazken yürümekten iyidir. Dört yerde de <b>kareli moped</b> durur: binince saat işler, Araç sayfasından bırakınca durur. Yolda unutulanı Rasim alır, parasını da.</p>
      <h3>Peşindekiler, kaporta, garaj</h3><p>Gaza basıp kaçana ekip otosu takılır. Üstteki şerit seni görüp görmediklerini söyler: gözden kaybolduğun her an çubuk dolar, dolunca vazgeçerler. Köşe dön, kalabalığa karış, bir kapıdan gir, üstünü değiştir; tekerleğin varsa yokuştan, ana caddeden ya da sahilden çık git. Kimse bakmazken <b>Ara sokağa dal</b> bir kez denenir. <b>Dur</b> diyenin cezası üçte bire iner; okunan plaka ertesi sabah mektup olur. Tulumba Kaporta boyar, donatır. Han Garajları'nda aylık bir kapın olur: içerideki araç çalınmaz, çekilmez, aranmaz. Ayın son cumartesisi 22:00'de sahilin doğu ucunda araç buluşması var.</p>
      <h3>Büyük iş, tanık, komiser</h3><p>Adın duyulunca (racon 12) Defter › Cep › <b>Karanlık işler</b>'den sofrayı kurarsın: bir yer seçilir, kapısına üç ayrı saatte gidilip <b>Etrafa bak</b> denir, yanına adam ve bir gecelik alet alınır. Bakmadan giden kör gider. İçeride her şey sırayla gelir; gürültü yükselirse siren de gelir, çanta ancak peşindekiler vazgeçince senindir. Gören varsa dosyada adı yazar: yanına git, konuş. Kimse sonsuza kadar susmaz. Suçun bedeli gün ile ödenir; en çok kazandıran iş, yapılmayandır.</p>
      <h3>Seni neyle tanıyorlar</h3><p>Bankanın, karakolun, meydandaki direğin ve bazı dükkânların kapısında gri bir kutu var. Dosyana yüzün, montun, plakan, bileğindeki saat ayrı ayrı yazılır; yıldızların altında hangisini bildikleri durur. Değirmen Giyim'deki <b>boyunluk</b> yüzünü örter, ama üniformalı biri açtırır. Bir işin görüntüsü bir iki gün dükkânda kalır, sonra dosyaya girer; dükkânın sahibiyle ondan önce konuşulur. Girmiş olanı Sahaf Pasajı'nda Avukat Selim Bey satır satır ayıklar: her satır para ve bir hafta ister, her zaman tutmaz.</p>
      <h3>Kutu, rehinci, tefeci, depo</h3><p>Büyük işin parası bankaya yatmaz; mutfaktaki <b>bisküvi kutusuna</b> girer. Haftada birazını cebine alırsın; tanığa, komisere, ekibe doğrudan oradan ödenir. Dükkânın varsa pazar gecesi kasasından geçirirsin, çok geçirirsen vergi dairesi gelir. Sahaf Pasajı'nda <b>Emanetçi Münir</b> eşyana, altınına, aracına bir ay para verir; süresi geçen onundur. Geceleri arka kapıda <b>Faizci Sabri</b> sorusuz verir, haftada yüzde on ister. Köprünün Rıhtım ayağındaki yeşil kapıyı kiralarsan vergisiz mal ısmarlarsın: perşembe gecesi rıhtımdan sen taşırsın.</p>
      <h3>İçerisi</h3><p>Ceza kesilince günler bir gecede geçmez. Sabahın neye ayrıldığını sorarlar: atölye, kütüphane, avlu, volta ya da marangoz Kerim Usta. Birkaç günde bir bir şey olur; hâlin iyi yazılırsa cezanın dörtte birine kadarı silinir. Kapıda kimin beklediği, dışarıda kime nasıl davrandığına bakar.</p>
      <h3>Adamın içerideyse</h3><p>Geride bekleyeni kalır. Kapısını çal: cuma zarfı, evde biten bir şey, bir bardak çay ve haber. Pazar sabahı İskele Meydanı'ndan <b>görüş minibüsü</b> kalkar. Bakılan adam ağzını açmaz, çıkınca kapına gelir; unutulan geceleri düşünür. Sen içerideyken de iyi baktığın tayfa senin evine bakar.</p>
      <h3>Sokaktaki adın, üstündekiler</h3><p>Bir süre sonra sokak sana bir ad takar; neyle bilindiğine bakar: balık, koli, kepenk ya da kimsenin duymadığı bir ayak sesi. Karanlık işi sessiz, sert ya da kanlı yapan karakolda da çarşıda da başka karşılanır. Üstünde iki alet taşınır; kalanı evde dolabın arkasında ya da arabanın bagajında durur: Defter › Cep › <b>Dolabın arkası, bagaj</b>. Eczanede ilk yardım çantası, gece arka kapıda çelik yelek var. Aranın bozulduğu biriyle ya da rakibinle <b>Halil Amca</b> araya girer: cuma çıkışı, cami avlusunda, yüz kişinin önünde.</p>
      <h3>Adın, masan, sözün</h3><p>Racon büyüdükçe mahalle sana başka bir şey der: selam verilen, delikanlı, ağabey ya da abla, reis, baba ya da ana. Her birinin bir getirisi, bir de isteği vardır; Telefon › <b>Tayfa</b>'nın tepesinde yazar. Derdi olan kapını çalar. İki kişin olunca dört sandalye verirsin: sağ kol, kâtip, şoför, gözcü. Akşam köşesinde rakibine <b>Masaya otur</b> dersen ertesi gün dokuzda Yıldız'ın arka kapısında barış, ittifak ya da sınır konuşulur; verilen söz tutulur, tutulmayan duyulur. İstersen onun yanına da girersin, istersen hepsinden kalkarsın: sekiz perşembe sürer. Sevdiğin birine <b>Gel, biraz dolaşalım</b> de; yanında yürür, arabana biner, kavgada durur, gördüğünü de anlatır.</p>
      <h3>Balkon, sırlar ve Posta</h3><p>Telefondaki <b>Balkon</b>'a yalnız o gün gerçekten olanı asarsın: yeni ceket, dolu kova, kedi, düğün. Bakan çoğaldıkça biri iş getirir, biri zam; on beş bakandan sonra <b>Canlı çık</b> açılır, rezil olmak da bir sonuçtur. Sokakta iki kişi konuşurken yakınlarında durursan düğme <b>Kulak ver</b> olur: iki yarım bir sır eder, Defter › Cep › <b>Bildiklerin</b> sayfasında durur. Saklarsın, sahibine söylersin ya da bir meraklıya verirsin; sahibi duyabilir. İyilik ettiğin, konuşurken bir şey istersen kırmaz; bir gün o da ister. <b>Kibrit</b>'te herkes yetişkindir ama herkes yazdığı kişi değildir; para isteyene para yollanmaz. Cumartesi çıkan <b>Daramcık Postası</b> Mahalle › Posta'dadır. Aylar önce kapıda verdiğin bir karar, bir akşam geri gelip nereden geldiğini söyler.</p>
      <h3>Hâlin, hevesin, korkun</h3><p>Ekranın üstündeki dördüncü işaretin bir yüzü var: neşeli, öfkeli, gergin, âşık, ilhamlı, kederli… Nereden geldiğini ve ne kadar süreceğini Defter › Hayat › <b>Hâlin</b> yazar. Zarını, öğrenmeni ve uykunu değiştirir; konuşurken bir seçenek daha açar: içini dökmek, sinirini çıkarmak, neşeni paylaşmak. Aynı sayfada o hafta canının istedikleri durur; olunca olur, olmayınca unutulur, borç değildir. Bir akşam hayattan ne istediğin sorulur; dört adımı vardır. Kötü bir gün bazen bir korku bırakır: yanında durdukça küçülür, üçüncüden sonra üstüne yürürsün.</p>
      <h3>Mutfak ve bozulanlar</h3><p>Evde ocağın yanında düğme <b>Pişir</b> olur: yirmi dört tarif var, üçünü biliyorsun; gerisini bilen komşudan, annenden ya da bir kitaptan öğrenirsin. Ateşi kendin ayarlarsın ya da zara bırakırsın. Kalanı dolaba girer; bir tabak ayırıp birine götürürsen tabak boş dönmez. Eşya da bozulur: önce fişini çek, sesini dinle, üç sebepten birini seç; ya da Hasan Abi'yi çağır. Mutfakta alev çıkarsa üstüne su dökme, kapağını kapat; büyürse çık, kapıyı kapat, 110.</p>
      <h3>Elinin işi</h3><p>Saz, şövale, tamir tezgâhı ve balkon saksıları eşya gibi alınır; yanına gidince bir saat uğraşırsın. Sokakta çalabilir, olduğun yerin resmini yapabilir, resmini duvarına asabilir ya da birine verebilirsin. Haftada bir akşam, altı hafta süren beş kurs var; ayın son cuması Karabatak'ta açık mikrofon. Hepsi Defter › Hayat › <b>Elinin işi</b>'nde.</p>
      <h3>İkinci raf</h3><p>Eski daktilo, örgü sepeti, fotoğraf makinesi ve dürbün <b>Elinin işi › İkinci raf</b>'tan getirtilir. Bir akşam, bir cümle: beşi bir öykü, dördü bir kitap; dergiye yollayabilir, birine okuyabilirsin. Ördüğünü giyer, verir ya da satarsın. On iki kare, on iki kuş: her birinin yeri, saati, mevsimi var. Yazın sonunda mutfakta <b>kışa hazırlık</b> başlar; Nuri Amca'nın önünde on iki tahta durur, hepsi bir hamlede mat. Bir gün direkte bir kâğıt görürsen, mahallede dizi çekiyorlar.</p>
      <h3>Bu hafta ne var</h3><p>Telefon › <b>Akşam</b>'da ya da Köşk'ün afişinde: çarşamba, cuma, cumartesi, pazar film (yazın bahçede), iki haftada bir oyun, ayın iki perşembesi mikrofon, sıcak ayların ilk pazarı meydanda konser. Tek başına bilet al ya da birini çağır; kabul eden kapıya kendi gelir, bekletirsen kırılır. Muhtarlığın üstünde bir <b>kütüphane</b> var: kart bedava, kitap on beş gün, kenarlarında birinin kurşun kalemi. Sahaf Pasajı'nın ikinci katından bir <b>armağan</b> seç: neyi sevdiğini sorduğun insan başka sevinir.</p>
      <h3>Beden, ip, pist</h3><p>Değirmen Nalburiye'nin altında bir <b>spor salonu</b>: demir güç verir, bant ve ip nefes, esneme sakatlığı uzak tutar. Günde bir idman, haftada en çok altı. Ayın ikinci ve dördüncü cumartesisi 22.00'de alt katta eldivenli <b>dövüş gecesi</b>; havlu hep var. Kıraathanede bilek masası, av bayiinin arkasında kapalı poligon, Sokhane'de pist. Hepsini kendi elinle yaparsın ya da <b>Zarla geç</b> dersin. Pasajın üst katında dövme yapılır: boyundaki yalnız sana değil, tanığa da görünür.</p>
      <h3>Mahalle hayatı ve Raf</h3><p>Defter › Hayat'ın altında yedi kapı var. <b>Kulüpler</b>: en çok üçüne üye olursun, saati ajandana düşer; gelmeyenin sandalyesi verilir. <b>Evde toplanma</b>: üçten sekize misafir, bir sofra, bir müzik; saat sekizde evde ol. <b>Kedi</b> sahiplenilmez: aynı kediyi iki haftada beş ayrı gün sev, bir akşam paspasta oturur. <b>Muhtarlık seçimi</b> beş yılda bir, mart sonunda; kazanırsan üç sözünün de günü olur. Konuşurken dört küçük düğme söz söylemeden anlatır: el, alkış, oyun, kucak. Defter › <b>Raf</b>'ta ilkler ve dört takım durur; yağmurdan sonra rıhtımda <b>Kıyıda ara</b>, cumartesiden cumartesiye sahafın kutusu, ilk biten kitabın kenarında bir not.</p>
      <h3>Köpek</h3><p>Mahallede küpeli üç köpek dolaşır. Bakkaldan mama al, yanına git, doyur: bir süre peşinden gelir; yanında köpek olanın önünü gece kimse kesmez. Aynısını iki haftada beş ayrı gün doyurursan bir akşam kapına oturur. Evdekinin günde yirmi dakika yürümesi gerekir: evde yanına gidip <b>Gezdir</b>, dolaş, dön. Kapıyı bekler, tütmeyen sobada seni uyandırır, yalnız kalırsa havlar; üst kat duyar.</p>
      <h3>Gönüllülük, meclis, kaldırım</h3><p>Cumartesi bir el: kıyı, aşevi ya da okuma yazma kursu. Altıncıda mühürlü bir belge gelir; iş görüşmesinde de mahkemede de okunur. Ayın ilk perşembesi sekizde muhtarlıkta <b>mahalle meclisi</b>: ne kararlaştırılırsa üç hafta sonra sokakta durur ve bir şeyi değiştirir. Sözün geçmeye başlayınca klasörlü bir adam da gelir.</p>
      <h3>Apartman, kavanoz, çizelge</h3><p>Ayın beşinde aidat. Üst katta biri yaşar: ses yapan ev gerer, kahve gevşetir; çok gerilirse iş sahanlıkta biter. Ev arkadaşın varsa <b>Defter › Hayat › Apartman</b>'da ortak kavanozu ve dört işin çizelgesini kurarsın; eşit olmayan çizelge kapıları sertleştirir.</p>
      <h3>Mahalle kartı, hediye, taş kâğıt makas</h3><p>Defter'in ilk sayfasında her sabah üç küçük iş durur; biten her işe bir mühür, dolan karta bir ödül. Telefon › Rehber'de birinin sayfasından <b>Hediye yolla</b>: herkesin bayıldığı bir şey ile ne yapacağını bilemediği bir şey vardır. Konuşurken <b>Taş kâğıt makas</b> çıkarsa yüzüne bak: herkesin yüzü elini başka türlü söyler, çoğu zaman da doğru söyler.</p>
      <h3>Edebiyat komşuları</h3><p>İlk haftalarda mahalleye on iki kişi gelir: biri karşı tepedeki devle kavgalıdır, biri her ayak izini tanır, biri suyun öte yanındaki bir ışığa bakar. Defter › Mahalle'deki kartlarında <b>Esin</b> satırı kimin rafından çıktıklarını yazar. Her birinin saati, yeri ve bir derdi vardır; başında ünlem duran bir şey soracaktır, istersen hiç karışma. Yakınlık beş basamaktır; kimsenin bilmediğini yalnız sırdaşına söyler. Nasıl bittiği üç günde mahalleye yayılır, geceleri telefonundaki <b>Radyo</b>'da, 97.7'de başka adlarla anlatılır.</p>
      <h3>Aynı saat ve cönk</h3><p>Bazen iki şey aynı saate düşer: kira ile söz, vardiya ile maç, gazete ile fırın. İkisi birden yetişmeyebilir; seçmediğin seni hatırlar. Nurettin Bey'den boş bir defter iste: <b>cönk</b>. On beş cümle mahallenin on beş yerinde, kendi saatinde ve kendi dilinde bekler; rastlayınca <b>Deftere geç</b> de, yazmak vakit alır. Defter, Defter › Hayat'ta açılır; beşincisi, onuncusu ve sonuncusu bir şey değiştirir.</p>
      <h3>Alışkanlık</h3><p>İlk seferde bir şey olmaz. Onuncudan sonra akşamlar uzar, içinden biri konuşmaya başlar. Defter › Cep › <b>Alışkanlıkların</b> sayfasında neyin seni nasıl tuttuğu yazar; oradan ya da bir akşam <b>Bırakıyorum</b> dersin. Bırakmak bir düğme değildir: bir akşam, sonra bir akşam daha. İlk cevap ancak <b>o gün doğruysa</b> tutar: yemek ye, çalış, yürü, birine söyle. 7., 14. ve 21. gece ajandada durur; o da bilir. Aç, kızgın, yalnız, yorgun olmak ve bazı köşeler sesi yükseltir; perşembe toplantısı, bilen biri ve Köşe Han'dan sevkle poliklinik kısar. Kayarsan sayı sıfırlanır, öğrendiğin kalır. İçkiyi ve sakinleştiriciyi uzun kullanan birden kesmez, doktorla bırakır.</p><p>Akşam sabahtan başlar. Aynı sayfada öğlene kadar günün <b>niyetini</b> seçersin: üç şeyden biri, akşama yarar; üç sabah üst üste aynısı yarıya iner. Çubuklar isteğin gün içinde nasıl kabarıp ineceğini gösterir. <b>Yüzleş</b> dersen on altı saniye bir kaldırımda yürürsün: laflar karşıdan gelir, parmağını üstüne ya da altına bas (klavyede yukarı ve aşağı ok), yol ver; ışıklı pencere nefestir, altın olan o gün doğru olandır. İyi yürüyenin şansı artar; istemeyen <b>Zarla geç</b>er. Kaydığın gecenin ertesi sabahı neden kaydığın yazar. Cebi boş kalanın evinden eşya gider; üçüncüden sonra bir sabah ev sessizdir. Kimse sormadan doktora giden, kullandığı için suçlanmaz. Bir gece telefon başkası için de çalabilir: gidersen koridorda sabahlarsın, o sabah sana da yarar.</p><p>Bu bir oyun; dışarıda da yardım var ve işe yarıyor. Acil durumda <b>112</b>, danışmak için <b>115</b> (YEDAM) ve <b>191</b>. Arayanın adı sorulmaz.</p>
      <h3>Ev ve üst baş</h3><p>Eşyayı telefondan ya da Tepe Mobilya'dan alırsın; ertesi sabah kutuyla gelir, evdeyken <b>Evi düzenle</b> ile yerleştirirsin. Güzel ev iyi uyku, mutlu misafir ve bazen hırsız demektir. Kıyafet Değirmen Giyim'de, takım elbise Terzi Arif'te, saç Berber Cemil'de; dolabın başında <b>E</b> üstünü değiştirir. Şık giyinene kapılar açılır, sokağın adamına sokak; işlediğin suçtan sonra üstünü değiştirmek de bir fikir.</p>
      <h3>Harita</h3><p>Köşedeki küçük haritaya dokun ya da <b>M</b>'ye bas: bütün mahalle açılır. Bir yere dokununca oraya yürürsün.</p>
      <h3>Defter</h3><p><b>J</b> ile açılır; altı sayfası var: Bugün, Ben, Yetenek, Cep, Hayat, Mahalle. <b>C</b> doğrudan Cep'i, <b>H</b> Hayat'ı, <b>K</b> Yetenek'i açar.</p>
      <h3>Zaman ve düzen</h3><p>Saate dokun ya da <b>N</b>'ye bas. <b>Düzenim</b>'de kalkışını, işini, yemeğini, sporunu ve akşamını bir kez kurarsın; karakterin onu kendi yaşar. Ekrana ya da bir tuşa dokunduğun an direksiyon sendedir. <b>Geçir</b> yarına, haftaya, aya ya da seneye götürür: günler gerçekten yaşanır, önemli bir şey olunca durur ve sana sorar. Senenin ilk ayı yaşanır, kalanı o aya bakılarak anlatılır; kira, maaş, okul, doğum yine kendi gününde olur, sana kalan kararlar sorulur. <b>Ajanda</b>'da verdiğin sözler, kira ve duruşma günleri durur; sözünü erteleyebilir, geri alabilirsin ama karşındaki bunu unutmaz.</p>
      <h3>Yakınlaştırma</h3><p>Fare tekerleği, iki parmakla sıkıştırma, <b>+</b> ve <b>−</b> tuşları ya da Mola menüsündeki düğmeler görüntüyü yaklaştırıp uzaklaştırır. <b>0</b> eski boyuna döndürür. Seçimin bu cihazda hatırlanır.</p>
      <h3>Mahalle</h3><p>Birinin yanına gelip <b>E</b>'ye bas: konuşur, tanışır, esnaftan alışveriş edersin. Sen konuşurken karşındaki bekler. Dükkânlara kapısından yürüyerek girersin.</p>
      <h3>Gün</h3><p>Acıkırsın ve yorulursun; bir şey kritik olunca sol üstte kırmızı bir uyarı çıkar, dokununca çaresine yürürsün. Simit, çay, lokanta ya da bakkal işini görür. Banklara oturup dinlenebilir, akşam evindeki yatakta sabaha kadar uyuyabilirsin.</p>
      <h3>Geçim</h3><p>İş başındaki esnafa <b>“Yapılacak bir iş var mı?”</b> diye sor: sana bir emanet verir, iki saat içinde sahibine ulaştırırsan paranı alırsın. Aradığın kişinin başında sarı bir flama, haritada sarı bir halka olur. Rıhtımdaki boş olta yerlerinde <b>E</b> ile balık tut, kovan dolunca Kaptan'ın tezgâhına sat.</p>
      <h3>Kadrolu iş</h3><p>Telefondaki <b>İş Kapısı</b>'nın <b>Kadrolu</b> sayfasında o hafta adam arayan yerler var; dükkânın sahibine yüz yüze de sorabilirsin. Görüşme iste, saatinde git, sorulara cevap ver. İşe girince mesai saati yaklaşınca sol üstteki kart seni çağırır. Maaş ayın beşinde yatar. Zamanında ve temiz git: patronun gözüne girersen, üstündeki koltuk boşalınca terfi edersin. Haber vermeden üç gün gelmezsen kovulursun. Sigortalıysan ilacın ucuzlar, banka sana daha çok borç verir, ${count(PENSION.days)} günün dolunca emekli olursun. İzin ve istifa <b>İşim</b> sayfasında.</p>
      <h3>Okul</h3><p>Telefondaki <b>Okul</b> sayfasından yazılırsın: dışarıdan lise, meslek ve sağlık kursları, ustalık belgesi, memurluk sınavı, ön lisans, üniversite. Akşam dersleri Sahaf Pasajı'nın üst katında; üniversite karşı yakada, vapurla. Dersine git, evde kitabını aç; sınava ne kadar hazır olduğun sayfada yazar. Harç ayın onunda çekilir. Diploma yeni işlerin kapısını açar, işe yukarıdan başlatır ve terfini yaklaştırır.</p>
      <h3>Askerlik</h3><p>Yirmili yaşlarda bir erkeksen şubeden bir gün haber gelir: okuyorsan tecil edersin, bir kez mazeret bildirebilirsin ya da sevkini alırsın. On iki ay sürer, üniversite bitirene altı ay; 2018 güzünde ve 2019 yazından sonra parası olan bedelliyle üç dört haftada döner. Gittiğinde <b>Terhise geç</b> ile zamanı geçirirsin; ayda bir bir şey olur ve sana sorulur. Geride kiran, borcun ve bekleyenin kalır; yola çıkmadan evini, işini düzenle.</p>
      <h3>Dükkân</h3><p>Mahallede üç boş dükkân var: ikisi Pazar Caddesi'nde, biri İskele Meydanı'nda. Kapısında <b>Bak</b> de; büfe, bakkal, kahve, lokanta, kırtasiye, tamirci, internet kafe ya da ders stüdyosu açarsın. Ertesi sabah kepengi sen kaldırırsın; tezgâhın arkasındayken gün önünden akar, <b>Hız</b> ile hızlanır. Gelen komşudur, parayı kendi cebinden verir: fiyata, çeşide, adına, yakınlığına bakar. Telefondaki <b>Dükkân</b> sayfasından fiyat koyar, mal ısmarlar, eleman alır, içini düzenlersin. Ayın birinde kira, fatura, prim ve vergi birlikte gelir. Açılmayan dükkânı mahalle unutur; altmış günde batar.</p>
      <h3>Mülk ve ev işleri</h3><p>Satılık yerlerin kapısında bir kâğıt durur: yanında <b>Oku</b> de, hâlini ve fiyatını gör. Aldığın yere taşınır ya da telefondaki <b>Mülk</b> sayfasından kiraya verirsin: Nevzat bakanları yollar, anahtarı kime vereceğini sen seçersin. Kiracı bir insandır; musluğu, kedisi ve bahanesi olur. Bozulanı usta da yapar, sen de. Telefondaki <b>Ev</b> sayfasından duvarını boyar, yemek söyler, temizlikçi çağırırsın. Masası, bilgisayarı ya da dikiş makinesi olana evde de iş var: <b>İş Kapısı</b>, <b>Evden</b>.</p>
      <h3>Aile, ev arkadaşı, düğün</h3><p>Geldiğin yerde annen, baban ve bir kardeşin var. Pazar akşamları ve bayram arifesinde telefon çalar; açmazsan geriye bir mesaj ve biraz kırgınlık kalır. Telefondaki <b>Aile</b> sayfasından sen ararsın, para yollarsın, birkaç günlüğüne memlekete gider ya da onları çağırırsın; evde gördüğünün yanına git, konuş. Kira ağır geliyorsa aynı sayfadan bir ev arkadaşı bulursun. Nişanlanınca düğün defteri açılır: aileler tanışır, kız istenir, nişan, kına, düğün; ya da kimseye söylemeden nikâh dairesine gidersin. Evlenince cüzdanlar birleşir ya da ayrı durur. Eşinin de işi, maaşı ve söylemediği bir şeyi vardır.</p>
      <h3>Çocuk</h3><p>Evlilikte iki çizgi görünürse dokuz ay sürer; hastanede bir form uzatırlar, adını sen koyarsın. Telefondaki <b>Aile</b>, <b>Çocuk</b> sayfasında keyfi, sana yakınlığı, okulu ve aylık masrafı durur; gündüz kimin bakacağını, okulunu ve kursunu oradan seçersin. Yanına git: konuş, oyna, kitap oku, ders çalıştır ya da elinden tutup parka çıkar. Elinden tutarken arabaya binilmez, karanlık iş yapılmaz. Yanında olduğun günler birikir: neşesi, notu ve sana ne anlattığı buna göre değişir. Ayrılırsanız hâkim kimde kalacağını yazar. On sekizinde bavulu kendisi hazırlar.</p>
      <h3>Beden ve yıllar</h3><p>Yaşın işler: kırkından sonra saçın ağarır, altmışından sonra bacakların yavaşlar. Bedenin bir akşam bir şey söylerse dinle; adı konmayan hastalık hızlı ilerler. Çarşı Sokağı'ndaki <b>Köşe Han</b>'ın girişinde doktor, ikinci katında dişçi, üçüncü katında Nilgün Hanım oturur; muayene bedavadır. Adı konan hastalık her ay ilaç, üç ayda bir kontrol ister: günü ajandanda yazar, düzenini yaşarken kontrole kendin gidersin. Hâlin Defter'in <b>Hayat</b> sayfasında, <b>Beden</b> altında durur.</p>
      <h3>Para ve yıllar</h3><p>Fiyatlar yıl boyunca artar; asgari ücret ve maaşlar ocakta değişir. Cebinde ya da vadesiz hesapta duran para yerinde sayar, aldığı şey azalır: vadeli hesap, altın, döviz ve ev bunun için var. Kiranın yılı dolmadan on gün önce Şükran Hanım yeni kirayı söyler, kanunun tavanı yanında yazar. Ödersin, pazarlık edersin ya da kanunda durursun; kanunda durana "ev bana lazım" dendiği de, mahkemeye gidildiği de olur. Yılın ne zaman dolduğu ajandanda, fiyatların nereye gittiği Defter'in <b>Hayat</b> sayfasında, <b>Hayat pahalılığı</b> altında durur.</p>
      <h3>Faturalar, kart, birikim</h3><p>Elektrik, su ve internet her ay okunur, telefonda <b>Bankam › Fatura</b>'da durur; banka son gününde öder, istersen kendin ödersin. Ödenmeyen yirmi gün sonra kesilir, ödeyince aynı gün açılır. <b>Kredi kartı</b> maaşı, emekli aylığı ya da işleyen bir dükkânı olana verilir; ekstresi ayın 24'ünde gelir, hepsini ödeyen faiz ödemez. <b>Birikim</b>'de artan paranın nereye gideceği, bireysel emeklilik ve altın günü durur. Kasım 2017'den sonra bir de Mangır var; anlatan çok, anlayan az.</p>
      <h3>Bayramlar, özel günler</h3><p>Yılın bazı günleri öbürlerine benzemez: bayramlar, 23 Nisan, temmuzdaki Çarşı Şenliği, yılın son akşamı, doğum günleri. Meydana bir şey kurulur, komşular bir şey sorar; hangisinin ne zaman geldiği <b>Ajanda</b>'da yazar. Resmî tatilde bürolar ve okullar kapalıdır; o gün fırında ya da tezgâhta duran iki yevmiye alır. Ocağın ilk günlerinde yılın neye ayrılacağı sorulur: yazdığın <b>Defter › Hedefler</b>'de durur, aralığın son günü hesabı görülür.</p>
      <h3>Ömür</h3><p>Ölmek için yaşlanmak gerekmez. Kendine bakan çoğu zaman uzun yaşar; bakmayan erken gidebilir. Ama önce bir işaret gelir: beden, bir komşu, bir mesaj ya da kolundaki saat haber verir; zaman geçirirken de durup sana sorar. Doktor, <b>112</b>, kask, kemer, baca temizliği, kapanan bir borç gerçekten işe yarar. Can pazarında her düğmenin yanında yaşama şansı yazar. Bunu istemeyen <b>Mola</b> menüsünden "yalnız yaşlılıktan" der.</p>
      <h3>Kolundaki saat</h3><p>Alttaki sırada nabzın ve saatin durur; dokun ya da <b>B</b>'ye bas. Nabız, uyku, adım herkeste var; stres, oksijen, su, idman ve pusula Çark Koşu'da, ateş ve düşünce 112'yi araması Çark Usta'da. Ritim bozulursa ilk o söyler, adını doktor koyar. Şarjı biter, evde unutulur, çalınır; eskisi Elden'de satılır. Suçta da kolundaysa dosyaya nabzın girer: çıkarmak akıllıcadır. Saatçi Nubar, Sahaf Pasajı'nın merdiven altında.</p>
      <h3>Adı olan yerler</h3><p>Sokkum Sokak'ın dibinde Sokhane (perşembe, cuma, cumartesi gecesi; perşembeleri mikrofon elden ele gezer), Amvere Çıkmazı'nda Amhane, meydanda Amgülü Çiçekçilik ve Ampınar Çeşmesi, halı sahanın deniz tarafında Amağacı Çay Bahçesi, Amcıklı Yokuşu'nun dibinde Amıvar Tekel, kanalın yanında Amısulu Parkı, denizde Sikkale ve Kangele İskelesi. Kangele Motoru iki iskele arasını on dakikada geçer.</p>
      <h3>Kapalı zarf</h3><p>Bir geceden bir şey kalabilir: çoğu belirti vermez. Kondom riski çok düşürür, sıfırlamaz. Köşe Han'ın giriş katında tahlil verirsin, iki güne çıkar; tedavi bir haftadır. Evde biri varsa ona söyleyip söylememek senin; söylemezsen geri gelebilir.</p>
      <h3>Ömrün sonu ve sonrası</h3><p>Yaşı gelenin son mevsimi haber verir. Hayat bitince çocuklarından biriyle sürdürürsün: aynı sokak, aynı ev, senden kalan mal ve borç. Mirası olduğu gibi alır, sattırıp bölüştürür ya da reddedersin; iyi adının yarısı, dargınlığının tamamı geçer. Daha erken bırakmak istersen, ellinden sonra Telefon › Aile › Çocuk sayfasında <b>Anahtarı ona ver</b> dersin: sen memlekete dönersin, sıra ona geçer. Defter'in <b>Hayat</b> sayfasında soy ağacın durur.</p>
      <h3>Selvili</h3><p>Caminin ötesinde, tramvayın son iki durağında Selvili var: salı günleri pazar kurulur, Çifte Hamam her gün açıktır, muhtarlık hafta içi dertlere bakar, akşamları halı sahada maç olur. Pazardan ya da bakkaldan haftalık erzak alıp evde ocağın başında <b>E</b> ile yemek pişirirsen lokantanın yarı fiyatına doyarsın.</p>
      <h3>Komşuluk</h3><p>Konuştukça, iş gördükçe, çay ısmarladıkça insanlar seni benimser; ahbap olduğun esnaf sana indirim yapar. Her ayın biri kira günüdür: ${tl(w.player.home.rent || RENT)} kirayı ev sahibin Şükran Hanım'a elden ödersin.</p>
      <h3>Komşular</h3><p>Herkesin bir derdi, bir niyeti var; ahbap olunca "Aklın bir yerde. Hayırdır?" diye sor. Para, araya girmek ya da bir çift laf işe yarar. Yaptığını görenler anlatır, duyanlar da anlatır: adın böyle yayılır. Hakkında kötü bir laf dolaşıyorsa birine doğrusunu anlat, o da başkasına anlatsın. Onlar da yaşlanır, evlenir, taşınır, ölür; yerine gelenin adı ne olursa olsun mahalle dükkânın lakabını, zilin adını söylemeye devam eder.</p>
      <h3>Tayfa ve bölgeler</h3><p>Mahalle dört bölge: Çarşı, Rıhtım, Değirmenaltı, Selvili. Hangisinin kimde olduğu haritada renkle, sokakta köşedeki işaretle belli olur. Racon 10 ya da itibar 40 olunca ahbabın olan birine "Benimle çalışır mısın?" diyebilirsin. Telefondaki <b>Tayfa</b> uygulamasından nöbet, tahsilat ya da baskı görevi verirsin. Cuma haftalık, cumartesi zarf günüdür. Bölgeni kollamak az kazandırır ama seni sevdirir; haraca bağlamak çok kazandırır, dosyanı kabartır.</p>
      <h3>Karanlık işler</h3><p><b>F</b> tuşu kimse bakmıyorken yapılanları açar: yankesicilik, tezgâhtan aşırma, kavga, gasp, haraç, mal satmak, gece dükkân soymak. Her biri iz bırakır. Tanık varsa aranırsın; yakalanırsan nezaret, duruşma ve belki hapis seni bekler. Sahaf Pasajı'ndaki avukat dosyana bakar.</p>
      <h3>Karakter</h3><p>Altı niteliğin var: <b>İrade, Beden, Zihin, Karizma, Sokak, Maske</b>. Yaptığın işle büyürler: koşmak ve yük taşımak Bedeni, sohbet ve ısmarlamak Karizmayı, banka, evrak ve kitap Zihni, alışkanlığa direnmek, kirayı vaktinde ödemek ve yatağında uyumak İradeyi, arka kapılar ve karanlık işler Sokağı, kimse fark etmeden iş çevirmek Maskeyi geliştirir. Her nitelik oyunda bir şeyi değiştirir: güçlü beden az yorulur, güçlü irade alışkanlığa geç yakalanır, maske dosyandaki delili zayıflatır.</p>
      <p>Her şey deneyim de kazandırır; seviye atladıkça bir <b>yetenek puanı</b> alırsın. <b>K</b> tuşu ya da sağ üstteki seviye rozeti yetenek ağacını açar: her nitelikte üç basamak var, basamak için nitelik 3, 5 ya da 7 olmalı.</p>
      <p>İtibar, tanınırlık, sosyallik, bürokratik güç, moral, sağlık ve güç de yaptıklarınla değişir; Defter'in <b>Ben</b> sayfasında görürsün.</p>
      <h3>Hikâyeler ve zar</h3><p>Mahallede ${STORY_PEOPLE.length} kişinin hikâyesi var; kimisi ilk günden, kimisi seni tanıyınca anlatır. Sırası gelenin başında sarı bir <b>!</b> görürsün; konuşunca sahne açılır. ${icon("zar", 1)} işaretli seçenek bir niteliğe zar atar; şansın yanında yazar (ör. “Karizma 5 · %63”). Tutmasa da hikâye sürer, yalnız başka yöne gider. Tanıdığın herkese günde bir kez “gönlünü kazanmaya çalış” zarı atabilirsin. Hikâyelerin nasıl bittiğini mahalle hatırlar. Defter'in <b>Bugün</b> sayfasında, <b>Hikâyeler</b> altında hepsinin durumu yazar.</p>
      <h3>Kavga</h3><p>Kavga tur tur oynanır: yumruk, ağır vuruş, gard, kirli oyun, yatıştırma, kaçma. Her hamlenin tutma şansı yanında yazar; düğmeye ya da <b>1–7</b> tuşlarına bas. Sağlığın 12'nin altına inerse yere serilirsin. Gece yarısından sonra arka sokaklarda cebinde parayla yalnız yürürsen önün kesilebilir; bıçaklıya parayı vermek çoğu zaman en akıllıcasıdır, çünkü bıçak hayatı bitirebilir.</p>
      <h3>Yeni yerler</h3><p><b>Değirmen Kıraathanesi</b> (Değirmenaltı): çay içip etrafı dinlersin, tavla ve okey oynarsın. <b>Halı saha</b>: gündüz idman yapıp Beden'i büyütürsün. <b>Muhtarlığın alt katı</b>: perşembe 20:00'de toplantı; bir alışkanlığı bırakmak isteyenler için.</p>
      <h3>Sokakta kendiliğinden</h3><p>Yolda bir şeye rastlarsan (düşen biri, kaçan biri, kaybolmuş bir çocuk, bozuk bir araba) <b>Yaklaş</b> düğmesi çıkar. Karışabilirsin, geçip gidebilirsin; mahalle ikisini de görür. Kapkaççı önünden koşar: peşinden koşarsan yakalanır. Kalbi duran birine <b>kendi ellerinle</b> masaj yaparsın. Köşe Han'da cumartesi 13.00'te <b>ilk yardım kursu</b> vardır; bilenin eli şaşmaz.</p>
      <h3>Küçük işler</h3><p>Sabah 05.00-06.40 arası Sahaf'ın önünde <b>gazete destesi</b> bekler: sekiz kapı, 07.30'a kadar. Berberin yanındaki aralıkta <b>Hurdacı Cabbar</b> çekçek verir: çöplerin başında dur, ayır, kiloyla sat. Dolu araba yavaş gider.</p>
      <h3>Yolculuk</h3><p>Yokuş Han'ın altındaki <b>Rüzgâr Turizm</b>'de iki günlük kaçamak, bir haftalık tatil ve yurt dışı vardır. Bileti alan, günü gelince sabah 08.00'de servisin önünde olur. Anahtarı kime bıraktığın önemli: kedi, köpek, saksı orada kalır. Bazı ülkelere kimlik yeter, bazısı <b>pasaport</b>, bazısı bir de <b>vize</b> ister; pasaporta 2018 baharına kadar karakolda, sonra muhtarlıkta başvurulur.</p>
      <h3>Yılların getirdiği</h3><p>Bazı günler takvimden gelir: bir dolu akşamı, on beş saniyelik bir sarsıntı, kapılara kâğıt asılan iki yıl. O yıllarda kıraathane, hamam, spor salonu kapanır, sokağa çıkılmayan saatler olur (sağ üstte yazar): işine giden, paket taşıyan, köpek gezdiren ve gündüz ekmeğe yürüyen durdurulmaz; ötekine önce söz, sonra haftada en çok bir makbuz. Ders ekrana taşınır, kulüp de. Önceden ödenmiş bir şey ertelenirse parası döner. Yaş sırası gelince <b>Köşe Han</b>'da aşı olunur. <b>Değirmen Nalburiye</b>'de kapının yanında duracak bir çanta tek tek doldurulur; evin varsa bankada <b>deprem sigortası</b> vardır. Elektrik ve su da arada bir kesilir.</p>
      <h3>Verilen sözler</h3><p>Birinin kredisine kefil olabilirsin; kendi kredin için de <b>Daramcık Bankası</b>'nda yakın birinden imza istersin. <b>Tepe Mobilya</b> tanıdığa altı senetle verir. Annen ya da baban yaşlanınca tek başına kalamayabilir: yanına alırsın, bakıcı tutarsın, huzurevi bulursun. <b>Selvili Muhtarlığı</b>'nda koruyucu aile başvurusu yapılır, vasiyet yazılır; altmış beşini doldurup geliri olmayan aylık için dilekçe verir. <b>Elden</b>'de paran yetmezse takas da olur.</p>
      <h3>Oyun, top, yarış</h3><p>Rüzgâr Apartmanı'nın altındaki <b>Jeton</b>'da iki bilardo masası, iki makine, dört bilgisayar durur: ıstakayı eline alırsın ya da zarı atarsın. Arka avlusunda bir de beton <b>masa tenisi</b> masası var; yağmurda ıslanır. <b>Selvili Potası</b> pazar yerinin kenarında; tek başına şut at, teke tek oyna, cumartesi sabahı çocukları çalıştır. Ayda bir <b>kupa</b> yazılır: tavla kıraathanede, bilardo Jeton'da, maç halı sahada; üç akşam, sonuncusu kupa. Araç buluşması gecesi sahil yolunda yarışılır: kazanan bahsi alır, hız iz bırakır.</p>
      <h3>Su, çimen, lunapark, kar</h3><p>Denizin açık olduğu aylarda merdivenden kulaç atar, havluya uzanırsın: krem sürmeyen yanar. Sikkale'nin dibinde dalınır; nefesini sen bilirsin. İkinci iskelede <b>Sandalcı Dursun</b> kayık verir: açıkta misina da atılır, fırtına da çıkar. Birini çimende bir öğleye ya da sandala telefondan çağırırsın. 20 Temmuz'dan 5 Ağustos'a Selvili'de <b>lunapark</b> kurulur; kar yatınca meydanda kardan adam yapılır, leğenle kayılır.</p>
      <h3>Sert dil (18+)</h3><p>Mola menüsündeki <b>Sert dil</b> düğmesi kapalıyken kimse küfretmez. Açarsan Kaan, Cemo ve Sedat Reis sokakta konuşulduğu gibi konuşur.</p>
      <h3>Çanta</h3><p><b>C</b> ile açılır. Bedenin kadar yük taşırsın; ağır bir şey sığmazsa bir şey bırakmalı ya da Sahaf Pasajı'nda Nurettin Bey'den sırt çantası almalısın. Kitap da ondan alınır: günde bir oturuş, bir bankta ya da bir çatı altında okunur.</p>
      <h3>Tramvay</h3><p>Çarşı Sokağı boyunca ${TRAM_STOPS.length} durak var: ${TRAM_STOPS.map((t) => t.name).join(", ")}. Durak levhasının yanında <b>E</b> ile bin, ineceğin durağı seç. Bilet ${tl(TRAM_FARE)}; yolculuk birkaç dakika sürer, gece yarısından sabah altıya kadar sefer yok.</p>
      <h3>Fotoğraf modu</h3><p>Mola menüsünden (<b>Esc</b>) açılır. Oyun durur; saati, havayı ve mevsimi seçer, <b>WASD</b> ile gezip tekerlekle yaklaşır, <b>Kaydet</b> ile gördüğünü PNG olarak indirirsin. Seçtiklerin yalnızca fotoğraf içindir; oyunun kendi saati ve havası değişmez. <b>GIF</b> iki buçuk saniyesini hareketli verir.</p>
      <h3>Bir ömür Daramcık</h3><p>Mola menüsünden ya da bir hayat bitince açılır: o hayatın kartı ve üç saniyelik filmi. Telefonda paylaşırsın, masaüstünde indirirsin. GIF'leri gifenc sarar (MIT, © 2017 Matt DesLauriers).</p>
      <h3>Kış</h3><p>Aralık sonundan şubat sonuna kar yatar. Sokakta kaldıkça üşürsün: enerjin daha çabuk düşer, uzun kalırsan moralin ve sağlığın da. Herhangi bir dükkâna ya da evine gir; çabucak ısınırsın.</p>
      <h3>Vapur</h3><div class="times">${FERRIES.map((a) => `<span>${clockText(a)}</span>`).join("")}</div>
      <div class="menu"><button class="primary" data-a="pause">Geri</button></div></div>`;
  } else if (name === "saves") {
    const metas = listSlots(store);
    const row = (slot: string, label: string) => {
      const meta = metas.find((x) => x.slot === slot),
        shutBy = meta && slot !== "auto" ? sealed(slot) : 0,
        state = shutBy ? "bitti" : slotState(store, slot),
        why = { acilir: "", bos: "", eski: " · eski sürüm, açılmaz", yeni: " · daha yeni bir sürümden, açılmaz", bozuk: " · bozulmuş, açılmaz", bitti: ` · bu hayat ${dateText(shutBy)} günü bitti` }[state],
        info = meta ? `${meta.name ? `${esc(meta.name)} · ${dateText(meta.minute)} ${clockText(meta.minute)}` : "okunamadı"}${why}` : "boş";
      return `<div class="slot"><span><b>${label}</b> · ${info}</span>${slot === "auto" ? "" : `<button data-save="${slot}">Kaydet</button>`}<button data-load="${slot}" ${state === "acilir" ? "" : "disabled"}>Yükle</button></div>`;
    };
    el.innerHTML = `<div class="sheet card"><h2>Kayıtlar</h2><p>Oyun her saat başı ve sayfadan ayrılırken kendiliğinden kaydedilir. Kayıtlar yalnız bu tarayıcıda durur; uzun süre uğramazsan tarayıcı silebilir. Dosyaya aldığın hayat senindir, başka telefonda da açılır.</p>
      ${heldOnly() ? `<p class="warn">${esc(NO_ROOM)}</p>` : ""}${saveSaid ? `<p class="said" role="status">${esc(saveSaid)}</p>` : ""}
      ${row("auto", "Otomatik")}${row("1", "1. kayıt")}${row("2", "2. kayıt")}${row("3", "3. kayıt")}
      <div class="menu"><button class="primary" data-a="pause">Geri</button><button data-a="tofile">Dosyaya al</button><button data-a="fromfile">Dosyadan aç</button></div></div>`;
    saveSaid = "";
  } else {
    el.innerHTML = book(w, tab);
    if (!touching()) el.querySelector<HTMLButtonElement>(".book-top .on")?.focus({ preventScroll: true });
    return;
  }
  crossOut(el);
  if (!touching()) el.querySelector<HTMLButtonElement>("button.primary")?.focus({ preventScroll: true });
}
/** The cross in the corner of a sheet: always in reach, however long the page. */
function crossOut(el: HTMLElement): void {
  el.querySelector(".sheet")?.insertAdjacentHTML("afterbegin", `<button type="button" class="x" data-a="close" aria-label="Kapat">${icon("kapat", 1.5)}</button>`);
}
let mapK = 12;

$("hud-level").onclick = () => {
  const w = ready();
  if (w) press(w, "KeyK");
};
$("mini-open").onclick = () => {
  if (ready()) openPanel("map");
};
$("panel").addEventListener("click", (e) => {
  const cv = e.target as HTMLElement;
  if (cv.id !== "city" || !world) return;
  const [x, y] = cityAt(cv as HTMLCanvasElement, e.clientX, e.clientY, mapK);
  closePanel();
  tapWorld(world, x, y);
});
$("menu-button").onclick = () => {
  if (mode === "play" && !panel && !world?.convo) openPanel("pause");
};
$("panel").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
  if (!b || !world) return;
  const a = b.dataset.a;
  audio.ui.pick();
  if (b.dataset.z) return zoomBy(b.dataset.z);
  if (b.dataset.t) return timeButton(world, b.dataset.t);
  if (b.dataset.kol) {
    const to = kolPress(world, b.dataset.kol);
    if (to) tel.app = "mesaj";
    return openPanel(to || "kol");
  }
  if (b.dataset.sex) return whoIs(world, b.dataset.sex as "k" | "e");
  if (b.dataset.w) return deskPress(world, b.dataset.w);
  if (b.dataset.heir) {
    const next = heirPress(world, b.dataset.heir);
    if (next !== "sokak") return openPanel(next);
    // somebody else's life: taken up as one that has been put away and opened again, so that nothing on the page remembers the last one
    keep(world);
    return begin(decodeSave(encodeSave(world))!);
  }
  if (b.dataset.wear) {
    closetPress(world, b.dataset.wear);
    if (/^\d+$/.test(b.dataset.wear)) audio.ui.cloth();
    return openPanel("closet");
  }
  if (b.dataset.ph) {
    const ask = phonePress(world, b.dataset.ph, document.querySelector<HTMLInputElement>("#dk-ad")?.value ?? "");
    if (ask?.shop === "tezgah") {
      closePanel();
      return void (world.toast = { text: tend(world), tick: world.tick });
    }
    if (ask?.shop === "birak") {
      closePanel();
      return void (world.toast = { text: stepOut(world), tick: world.tick });
    }
    if (ask?.svc) return openService(ask.svc);
    if (ask?.close) return closePanel();
    if (ask?.decor) return decorOpen();
    if (ask?.panel) return ask.panel === "journal" ? openPanel("journal", page) : openPanel(ask.panel);
    if (ask?.walk) {
      closePanel();
      return walk(world, ask.walk[0], ask.walk[1], { kind: "at", x: ask.walk[0], y: ask.walk[1] });
    }
    if (world.player.phone.call && b.dataset.ph.startsWith("ara")) audio.ui.ring();
    return openPanel("phone");
  }
  if (b.dataset.place) {
    const q = places(world).find((x) => x.id === b.dataset.place)!;
    closePanel();
    return walk(world, q.x, q.y, q.act ? { kind: "at", x: q.x, y: q.y } : null);
  }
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
    store.setItem(HARSH_KEY, isHarsh() ? "1" : "0");
    openPanel("pause");
  } else if (a?.startsWith("omur:")) {
    const o = omurOf(world);
    if (a === "omur:yasli") o.ayar = "yasli";
    else delete o.ayar;
    openPanel("pause");
  } else if (a === "way") {
    showWay = !showWay;
    store.setItem(WAY_KEY, showWay ? "1" : "0");
    openPanel("pause");
  } else if (a === "tofile" && world) {
    saveSaid = `${toFile(world)} indirildi.`;
    openPanel("saves");
  } else if (a === "fromfile") {
    openFile((why) => {
      saveSaid = why;
      if (panel === "saves") openPanel("saves");
    });
  } else if (a === "quit") toTitle();
  else if (a === "yenihayat") {
    toTitle();
    $("new").click();
  }
  else if (a === "go") {
    closePanel();
    goThere(world, lead);
  } else if (a === "photo") photoOpen();
  else if (a === "share") {
    sendLife(world);
    openPanel("send");
  } else if (b.dataset.send) {
    const drawn = (): void => {
      if (panel === "send") openPanel("send");
    };
    if (sendPress(b.dataset.send, drawn)) drawn();
  }
  else if (a) openPanel(a);
  else if (b.dataset.svc) {
    const id = b.dataset.svc,
      box = document.getElementById("svc-amount") as HTMLInputElement | null,
      money = world.player.money,
      away = world.player.held;
    svc.amount = box?.value ?? "";
    if (id.startsWith("go:")) openService(id.slice(3));
    else if (id === "tuval") paintHere(world);
    else if (atHand(world, svc.id, id)) return;
    else {
      // lira are typed in the lira of the day; dollars, grams and shares are what they are
      const inLira = serviceView(world, svc.id).groups.some((g) => g.actions.some((q) => q.id === id && q.amount === "TL")),
        said = serviceAct(world, svc.id, id, inLira ? ofToday(amountOf(svc.amount)) : amountOf(svc.amount));
      const now = performance.now(),
        diff = world.player.money - money;
      if (diff) floats.push({ text: `${diff > 0 ? "+" : "−"}${tl(Math.abs(diff))}`, x: world.player.x, y: world.player.y, born: now, col: diff > 0 ? "#9be7a8" : "#ffd27a" });
      // whatever takes the player away for a while (a tram ride, a match, the bath-house, a cell) happens out in the
      // world, not at a counter: close the panel and say what happened in a toast
      if (world.fight || ["isbasi", "nizam", "huy", "un", "mah", "hal", "aks", "dis"].includes(world.player.career.at?.k ?? "")) closePanel(); // what comes next has a page of its own
      else if (world.player.held && world.player.held !== away) {
        world.toast = { text: said, tick: world.tick };
        closePanel();
      } else openService(svc.id, said);
    }
  } else if (b.dataset.posta) {
    postaPress(world, b.dataset.posta);
    openPanel("journal", "gazete");
  } else if (b.dataset.raf) {
    raf.sec = raf.sec === b.dataset.raf ? "" : b.dataset.raf;
    openPanel("journal", "raf");
  } else if (b.dataset.tab) {
    perkMsg = "";
    posta.said = "";
    svc.id = "";
    openPanel("journal", b.dataset.tab);
  } else if (b.dataset.perk) {
    perkMsg = learnPerk(world, b.dataset.perk);
    openPanel("journal", "skills");
  }
  else if (b.dataset.save) {
    keep(world, b.dataset.save);
    saveSaid = heldOnly() ? "" : `${b.dataset.save}. kayda yazıldı.`;
    openPanel("saves");
  } else if (b.dataset.load) {
    if (!load(b.dataset.load)) {
      saveSaid = "Bu kayıt açılamadı.";
      openPanel("saves");
    }
  }
});
/** What the page of saves has to say about the last thing done there. */
let saveSaid = "";

function autosave(w: World): void {
  const hour = Math.floor(minuteOf(w) / 60);
  if (hour === lastAutosaveHour || w.convo) return;
  if (lastAutosaveHour !== -1 && keep(w)) w.toast = { text: NO_ROOM, tick: w.tick };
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
  feel.leave();
  auto = null;
  run = null;
  zaman.left = null;
  zaman.tab = "gec";
  keys.clear();
  acc = 0;
  lastArea = "";
  lastAutosaveHour = -1;
  toastTick = w.toast ? w.toast.tick : -1;
  pinged = -1;
  pingUntil = 0;
  tel.app = "home";
  view.x = w.player.x;
  view.y = w.player.y;
  $("title").hidden = true;
  $("panel").hidden = true;
  $("hud").hidden = false;
}

function toTitle(): void {
  if (world) keep(world);
  mode = "title";
  world = null;
  run = null;
  paused = false;
  panel = null;
  feel.leave();
  $("panel").hidden = true;
  $("hud").hidden = true;
  $("talk").hidden = true;
  $("sleep").hidden = true;
  $("title").hidden = false;
  $("creator").hidden = true;
  $("menu").hidden = false;
  refreshContinue();
}

function refreshContinue(): void {
  const ok = openable(),
    torn = damaged(),
    old = listSlots(store).length - ok.length - torn.length;
  $<HTMLButtonElement>("continue").disabled = ok.length === 0;
  if (mode !== "title") return;
  if (torn.length) $("boot").textContent = ok.length ? "Bir kaydın bozulmuş; Devam et, açılabilen en yeni hayatı açar." : "Kaydın bozulmuş, açılmıyor. Dosyaya aldığın bir hayat varsa oradan aç, yoksa yenisini başlat.";
  else if (old && !ok.length) $("boot").textContent = OLD_SAVE;
}

/** The pages of the game come after the first screen; whoever is quicker than they are waits a moment. */
const onceHere = (then: () => void): void =>
  whenHere(
    then,
    () => ($("boot").textContent = "Mahalle toparlanıyor…"),
    () => ($("boot").textContent = "Bağlantı koptu. Sayfayı yenileyip yeniden dene."),
  );
let creator: ReturnType<typeof mountCreator> | null = null;
const theCreator = (): ReturnType<typeof mountCreator> => (creator ??= mountCreator({
  leave: () => {
    $("creator").hidden = true;
    $("menu").hidden = false;
  },
  start: (b) => {
    // every life is another one; the automatic player may ask for one it has lived before
    const w = createWorld((qa && Number(new URLSearchParams(location.search).get("seed"))) || (Date.now() % 2147483000) + 1, b.name, b.look, true, { sex: b.sex, origin: b.origin, faith: b.faith, age: b.age, traits: b.traits, spend: b.spend, ev: b.ev, town: b.town });
    openingStart(w);
    const moved = setAside(store);
    begin(w);
    if (moved) w.toast = { text: `Önceki hayatın ${moved}. kayda alındı.`, tick: w.tick };
    caption(`Daramcık'ta ilk sabah`, `${dateText(minuteOf(w))} · ${DAY_NAMES[dowOf(minuteOf(w))]}`);
  },
}));
$("new").onclick = () => onceHere(() => {
  $("boot").textContent = "";
  $("menu").hidden = true;
  $("creator").hidden = false;
  const lost = atStake();
  $("creator-risk").hidden = !lost;
  if (lost) $("creator-risk").textContent = `Kayıt yerlerin dolu: yeni hayat, otomatik kayıttaki ${lost.name} (${dateText(lost.minute)}) üstüne yazılır. Saklamak istersen önce ona dön, Kayıtlar'dan dosyaya al.`;
  theCreator().open();
  if (!touching()) $<HTMLInputElement>("name").focus();
});
$("continue").onclick = () => onceHere(() => {
  for (const m of openable()) if (load(m.slot)) return;
});
/** A life from a file takes the street at once and is written down like any other. */
const openFile = (refuse: (why: string) => void): void =>
  fromFile((w) => {
    const moved = setAside(store);
    begin(w);
    keep(w);
    w.toast = { text: `${w.player.name} kaldığı yerden devam ediyor.${moved ? ` Önceki hayat ${moved}. kayda alındı.` : ""}`, tick: w.tick };
  }, refuse);
$("open-file").onclick = () => onceHere(() => openFile((why) => ($("boot").textContent = why)));
// ---- input ---------------------------------------------------------------------------------
/** A saz, an easel, a rack of pots, or whatever has given up: beside those there is something to choose first. */
function ownWork(w: World, id: string): string {
  const i = w.player.house.items.find((q) => String(q.id) === id);
  return !i ? "" : w.player.ev?.boz.some((q) => q.id === i.id) ? "tamirat" : ["saz", "boya", "saksi"].includes(i.k) ? "hobi" : ["daktilo", "orgu", "foto", "durbun"].includes(i.k) ? "zanaat" : i.k === "konsol" ? "konsol" : "";
}
/** The game's own actions, by the key that does them: the keyboard, the bar's buttons and the prompt all come here. */
function press(w: World, code: string): boolean {
  if (code === "KeyB") {
    kol.said = "";
    openPanel("kol");
    return true;
  }
  if (code === "KeyN") {
    openPanel("zaman");
    return true;
  }
  if (code === "KeyE") {
    if (w.player.routine.on) {
      handOver(w, false);
      return true;
    }
    const t = findTarget(w);
    // beside the swings there is nothing to look up first
    if (t?.kind === "svc" && t.label.startsWith("Salıncak")) w.toast = { text: serviceAct(w, t.id, "salincak", 0), tick: w.tick };
    else if (t?.kind === "svc") openService(t.id);
    else if (t?.kind === "steal") openService("suc");
    else if (t?.kind === "dolap") {
      closet.said = "";
      openPanel("closet");
    }
    else if (t?.kind === "cook" && allHere()) openService("mutfak");
    else if (t?.kind === "use" && allHere() && ownWork(w, t.id)) openService(ownWork(w, t.id));
    else if (t?.kind === "job" && allHere() && t.label.startsWith(HAL_LABELS[1])) onStage(w);
    else interact(w);
    return true;
  }
  if (code === "KeyT") {
    tel.app = "home";
    openPanel("phone");
    return true;
  }
  if (code === "Space" && w.player.on !== null) {
    honk(w);
    return true;
  }
  if (code === "KeyJ") {
    // the book opens where it was last closed
    openPanel("journal", page);
    return true;
  }
  if (code === "KeyK") {
    openPanel("journal", "skills");
    return true;
  }
  if (code === "KeyM") {
    openPanel("map");
    return true;
  }
  if (code === "KeyG") {
    lead = leadOf(w, lead?.id); // as things stand now, not as the card last had them
    goThere(w, lead);
    return true;
  }
  if (code === "KeyC" || code === "KeyH" || code === "KeyF") {
    openService(code === "KeyC" ? "canta" : code === "KeyH" ? "hayat" : "suc");
    return true;
  }
  return false;
}
function honk(w: World): void {
  const before = w.player.phone.f.horn ?? 0;
  horn(w);
  if (w.player.phone.f.horn !== before) audio.ui.beep();
}
/** The last message shown at the top of the street, until when, and who it was from; when the present call began. */
let pinged = -1,
  pingUntil = 0,
  pingFrom = "",
  callAt = 0;
$("chase-stop").onclick = () => {
  if (!world?.chase || world.convo) return;
  const said = pullOver(world);
  if (said) world.toast = { text: said, tick: world.tick };
};
$("horn").addEventListener("pointerdown", (e) => {
  e.preventDefault();
  if (world) honk(world);
});
/** What a word brought back, if it was for the player's own eyes. */
const sozDedi = (w: World, said: string): void => void (said && (w.toast = { text: said, tick: w.tick }));
$("soz").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>("[data-s]"),
    w = ready();
  b?.blur();
  if (b && w) sozDedi(w, sozBas(w, b.dataset.s!, performance.now()));
});
$("ping").addEventListener("click", () => {
  if (!ready()) return;
  pingUntil = 0;
  tel.app = "konu";
  tel.arg = pingFrom;
  openPanel("phone");
});
const ready = (): World | null => (mode === "play" && world && !photo && !decor.on && !panel && !world.convo ? world : null);
$("prompt").addEventListener("click", (e) => {
  (e.currentTarget as HTMLElement).blur(); // so that Enter afterwards is the game's, not the button's
  const w = ready();
  if (!w) return;
  // with nothing in reach the button is the way to the next goal, and the brake once walking there
  if (w.player.routine.on || inHand(w, findTarget(w)) || !touching()) press(w, "KeyE");
  else if (auto) auto = null;
  else press(w, "KeyG");
});
$("goal").addEventListener("click", (e) => {
  (e.currentTarget as HTMLElement).blur();
  const w = ready();
  if (w) press(w, "KeyG");
});
$("time-open").addEventListener("click", (e) => {
  (e.currentTarget as HTMLElement).blur();
  if (ready()) openPanel("zaman");
});
$("self").addEventListener("click", (e) => {
  (e.currentTarget as HTMLElement).blur();
  const w = ready();
  if (w?.player.routine.on) handOver(w, false);
  else if (w) openPanel("zaman");
});
$("need").addEventListener("click", (e) => {
  (e.currentTarget as HTMLElement).blur();
  const w = ready();
  if (w) goThere(w, (need = needOf(w)));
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
  if (decor.on) {
    if (e.code === "Escape" || e.code === "Enter") {
      decor.hand = null;
      decorClose();
      e.preventDefault();
    }
    return;
  }
  if (photo) {
    // the keys frame the picture and nothing else
    if (e.code === "Escape") photoClose();
    else if (/^Key[WASD]$/.test(e.code)) photoKeys.add(e.code);
    else return; // Tab, Space and Enter still work the controls
    e.preventDefault();
    return;
  }
  if (allHere() && yuzlesiyor()) {
    if (yuzlesKey(e.code)) e.preventDefault();
    return;
  }
  if (allHere() && elOynuyor()) {
    if (elKey(e.code, true, e.repeat)) e.preventDefault();
    return;
  }
  if (allHere() && !panel && !w.convo && !e.repeat) {
    const said = sozTus(w, e.code, e.key, performance.now());
    if (said !== null) {
      e.preventDefault();
      return sozDedi(w, said);
    }
  }
  if (e.code === "Escape") {
    e.preventDefault();
    if (panel === "fight") {
      if (w.fight?.done) {
        fightClose(w);
        closePanel();
      }
    } else if (w.convo && !panel) talkEnd(w); // what lies on top goes first
    else if (panel === "gecis" && run && !run.stops && !run.end) endRun(w, run, "dur");
    else if (panel === "gecis") leaveRun(w);
    else if (panel === "mesai") {
      if (desk.over) deskPress(w, "kapat"); // a question put to one's face does not go away by itself
    } else if (panel === "kimlik") return;
    else if (panel) closePanel();
    else openPanel("pause");
    return;
  }
  if (panel === "mesai" && e.code !== "Tab" && e.code !== "Escape") {
    const all = $("panel").querySelectorAll<HTMLButtonElement>("[data-w]"),
      n = desk.over ? (e.code === "Enter" || e.code === "Space" || e.code === "KeyE" ? 1 : 0) : Number(e.key);
    if (n >= 1 && n <= all.length) {
      e.preventDefault();
      deskPress(w, all[n - 1].dataset.w!);
    }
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
  if (panel && e.code === "Tab" && panel !== "journal") {
    // the page is all there is while it is open: Tab goes round inside it
    const all = [...$("panel").querySelectorAll<HTMLElement>("button:not(:disabled), input, select, summary, a[href]")].filter((q) => q.getClientRects().length),
      i = all.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    all[(i + (e.shiftKey ? (i < 0 ? 0 : -1) : 1) + all.length) % all.length]?.focus();
    return;
  }
  if (panel) {
    if (panel === "gecis") return;
    if (panel === "kol" && e.code === "KeyB") return closePanel();
    if (panel === "zaman" && e.code === "KeyN") return closePanel();
    if (panel === "phone" && e.code === "KeyT") return closePanel();
    if (panel !== "svc" && (e.code === "KeyJ" || e.code === "Tab" || (panel === "map" && e.code === "KeyM"))) {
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
    else if ((e.code === "Enter" || e.code === "Space") && !e.repeat && !spellOut()) document.querySelector<HTMLButtonElement>("#talk-opts .lead")?.click(); // the way on, if one is marked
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
document.addEventListener("keyup", (e) => {
  keys.delete(e.code);
  if (allHere() && elOynuyor()) elKey(e.code, false);
});
window.addEventListener("blur", () => keys.clear());
/** A telephone may throw the page away once it is out of sight, without a word: the life is written down as it goes. */
const leaving = (): void => {
  if (mode === "play" && world && !world.over) keep(world);
};
document.addEventListener("visibilitychange", () => {
  keys.clear();
  last = performance.now();
  if (document.hidden) leaving();
});
window.addEventListener("pagehide", leaving);
window.addEventListener("resize", () => {
  renderer.resize();
  // a telephone turned on its side still shows the last thing somebody wrote
  document.querySelectorAll<HTMLElement>("[data-end]").forEach((b) => (b.scrollTop = b.scrollHeight));
});
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  // a mouse wheel notch is about 100 pixels; a trackpad sends many small steps; a pinch arrives as a
  // wheel with the Ctrl key held and small steps that should count for more
  const px = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1),
    k = Math.max(0.8, Math.min(1.25, Math.exp(-px * (e.ctrlKey ? 0.01 : 0.0016))));
  if (photo) photo.zoom = Math.max(0.45, Math.min(2.6, photo.zoom * k));
  else zoomTo(zoomGoal * k);
}, { passive: false });
const zoomBy = (z: string): void => zoomTo(z === "in" ? zoomGoal * 1.15 : z === "out" ? zoomGoal / 1.15 : 1);
$("zoom").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-z]");
  if (!b) return;
  b.blur();
  zoomBy(b.dataset.z!);
});

// ---- fingers and the mouse on the picture ------------------------------------------------------
function groundAt(clientX: number, clientY: number): [number, number] {
  const dpr = renderer.dpr(),
    r = canvas.getBoundingClientRect();
  return renderer.pick((clientX - r.left) * dpr, (clientY - r.top) * dpr);
}
function tapAt(clientX: number, clientY: number): void {
  if (mode !== "play" || !world || panel || world.convo || photo || world.fight) return;
  const [tx, ty] = groundAt(clientX, clientY);
  tapWorld(world, tx, ty);
}
const stick = createStick($("stick"), tapAt);
watchPicture(canvas, {
  tap: tapAt,
  pinch: (k) => {
    if (photo) photo.zoom = Math.max(0.45, Math.min(2.6, photo.zoom * k));
    else if (mode === "play" && !panel) zoomTo(zoomGoal * k);
  },
  drag: (dx, dy) => {
    // in photograph mode a finger moves the frame
    if (!photo) return;
    const [tw, th] = renderer.tile();
    photo.x -= dx / tw;
    photo.y -= dy / th;
  },
});
watchHand((touch) => {
  document.querySelector(".photo .hint")!.textContent = touch ? "Parmağınla gez · iki parmakla yaklaş" : "WASD ile gez · tekerlekle yaklaş · Esc ile çık";
  $("prompt").dataset.h = "";
});
paintIcons(document);
logo($<HTMLCanvasElement>("logo"));
hostInsets();
window.addEventListener("resize", hostInsets);
canvas.addEventListener("gesturestart", (e) => e.preventDefault()); // on the picture a pinch is the game's; anywhere else it is the browser's

// ---- boot ----------------------------------------------------------------------------------
renderer.resize();
$<HTMLButtonElement>("new").disabled = false;
$("boot").textContent = "";
refreshContinue();
requestAnimationFrame(frame);

if (qa) {
  const dataUrl = (b: Blob): Promise<string> => new Promise((ok) => {
    const f = new FileReader();
    f.onload = () => ok(String(f.result));
    f.readAsDataURL(b);
  });
  Object.assign(window, {
    __se: {
      yuz: () => yuzDurum(),
      el: () => elDurum(),
      elKendi: () => elKendi(),
      world: () => world,
      /** Start a fight with a stranger, for the bot. */
      fight: (foe: { name: string; skill: number; armed?: number }) => world && startFight(world, foe, "darp", false),
      /** Begin a conversation from wherever the player stands. */
      talk: (id: string) => world && talkStart(world, id, true),
      mode: () => mode,
      errors: () => errors,
      /** Open the telephone on a page, for looking it over. */
      phone: (app = "home", arg = "") => {
        tel.app = app;
        tel.arg = arg;
        openPanel("phone");
      },
      /** What leaves a mark for a moment (render/fx.ts), and where the player's bed stands: for looking at both. */
      fx: () => renderer.fx,
      banner: (text: string, sub = "") => feel.banner(text, sub, "#7dffb0"),
      bed: () => (world ? Object.values(SPOTS).flatMap((q) => (q.t === "bed" && venueAt(q.x, q.y)?.id === homeOfTier(world!.player.home.tier) ? [[q.x, q.y]] : []))[0] : null),
      target: () => (world ? findTarget(world) : null),
      venue: () => (world ? (venueAt(world.player.x, world.player.y)?.id ?? null) : null),
      goto: (x: number, y: number) => {
        if (world) walk(world, x, y);
      },
      arrived: () => auto === null,
      /** Whether somebody can stand at a spot: ground, and nothing put down on it. */
      free: (x: number, y: number) => isOpen(Math.floor(x), Math.floor(y)),
      /** Open any panel by name ("svc:banka" for a counter), for looking it over. */
      open: (name: string, tab?: string) => {
        if (!world) return false;
        if (name === "photo") photoOpen();
        else if (name.startsWith("svc:")) {
          try {
            openService(name.slice(4));
          } catch {
            return false;
          }
        } else openPanel(name, tab);
        return true;
      },
      /** Where a spot on the ground is on the screen, in CSS pixels. */
      toScreen: (x: number, y: number) => {
        const [tw, th] = renderer.tile();
        return [innerWidth / 2 + (x - view.x) * tw, innerHeight / 2 + (y - view.y) * th + (11 * tw) / 20];
      },
      speed: (v: number) => {
        speed = Math.max(0.25, Math.min(16, v));
      },
      minute: () => (world ? minuteOf(world) : 0),
      /** Show the district as on a day of the year (month, day); 0 goes back to the game's own date. */
      season: (mo: number, d = 15) => showSeason(mo, d),
      /** The card of this life and its film, as data addresses: for looking at them without a finger on a button. */
      card: async (at?: { x: number; y: number; up: number }) => dataUrl(await lifeCard(world!, at)),
      film: async () => dataUrl(await (await import("./gif.ts")).reel(await lifeReel(world!, () => undefined), () => undefined)),
      /** Every resident's portrait on one sheet, as a data URL: for looking the cast over. */
      portraits: () => {
        const cv = document.createElement("canvas"),
          cols = 9,
          px = FACE * 4;
        cv.width = cols * px;
        cv.height = Math.ceil(PEOPLE.length / cols) * px;
        const c2 = cv.getContext("2d")!;
        c2.imageSmoothingEnabled = false;
        PEOPLE.forEach((q, i) => c2.drawImage(portrait(faceLook(q.id, q.look)).canvas(), (i % cols) * px, Math.floor(i / cols) * px, px, px));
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
      grid: () => renderer.grid(),
      sums: () => ({ ...sums }),
      perf: () => {
        const sorted = [...drawMs].sort((a, b) => a - b);
        return { frames: sorted.length, median: sorted[Math.floor(sorted.length / 2)] ?? 0, p95: sorted[Math.floor(sorted.length * 0.95)] ?? 0 };
      },
      hm,
    },
  });
}
