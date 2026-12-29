import { MOTION } from "../render/motion.ts";
// How the game feels: whatever happens to the player is seen and heard at the same moment, in one place. Every frame
// the life is compared with how it was a moment ago; a difference that matters (a coin, a door, a level, the end) gets
// its small picture (render/fx.ts), its sound (ui/audio.ts) and, for the few big ones, a line across the screen.
import type { World } from "../core/types.ts";
import { dateOf, minuteOf } from "../core/time.ts";
import { seasonShown } from "../core/season.ts";
import { homeOfTier, isSheltered, T, tileAt, venueAt } from "../world/district.ts";
import { KINDS, VEHICLES, rideOf } from "../sim/street/wheels.ts";
import { word } from "../render/font.ts";
import { Pix, OUT, hex, lt } from "../render/pix.ts";
import type { Fx, Ground } from "../render/fx.ts";
import type { createAudio } from "./audio.ts";

type Seen = { jobs: number; goals: number; love: number; minute: number; w: World; money: number; level: number; venue: string | null; over: boolean; toast: number; on: number | null; crash: number; a: number };

const completed = (p: World["player"]): number => (p.done.errand ?? 0) + (p.done.mesai ?? 0) + (p.done.shovel ?? 0);
const chapters = (p: World["player"]): number => Object.keys(p.done).filter((k) => k.startsWith("g:") && p.done[k]).length;

export function createFeel(o: { fx: Fx; audio: ReturnType<typeof createAudio>; banner: HTMLElement; still: (v: boolean) => void }) {
  let was: Seen | null = null,
    foot = 0,
    stepAt = 0,
    trackAt = 0,
    screechAt = 0,
    bannerOff = 0,
    /** When the life on screen ended, in the page's own milliseconds; 0 while it goes on. */
    overAt = 0,
    /** When this life was first shown, for the picture to open on. */
    openAt = 0,
    /** Asleep: the picture closes to a small round of light and opens again in the morning. */
    asleep = false,
    lidAt = 0;
  const less = matchMedia("(prefers-reduced-motion: reduce)"),
    still = (): boolean => less.matches;

  for (const k of ["press", "settle", "notice"] as const)
    document.documentElement.style.setProperty(`--${k}-ms`, `${MOTION[k]}ms`);

  function ground(w: World, x: number, y: number): Ground {
    const t = tileAt(Math.floor(x), Math.floor(y)),
      m = minuteOf(w),
      d = dateOf(m),
      snow = seasonShown(d.mo, d.d)[3] > 0.5;
    if (t === T.FLOOR || t === T.PIER || venueAt(x, y)) return "wood";
    if (isSheltered(x, y)) return "stone";
    if (snow) return "snow";
    if (w.weather.kind === "rain" && m >= w.weather.from && m < w.weather.to + 30) return "wet";
    return t === T.GRASS ? "grass" : "stone";
  }

  /** Big letters off a shop sign, across the picture for two seconds. */
  function banner(text: string, sub = "", ink = "#ffc93f"): void {
    const fits = (w: number): number => Math.max(1, Math.min(6, Math.floor((innerWidth * 0.86) / (w + 4)))),
      whole = word(text, hex(ink), OUT),
      // Keep a small screen's notice in a single row between the cards and the controls.
      parts = !document.body.hasAttribute("data-touch") && text.includes(" ") && fits(whole.w) < 4 ? text.split(" ").map((q) => word(q, hex(ink), OUT)) : [whole],
      g = new Pix(Math.max(...parts.map((l) => l.w)) + 2, parts.reduce((h, l) => h + l.h + 1, 2));
    let top = 0;
    for (const l of parts) {
      const x0 = Math.floor((g.w - l.w) / 2),
        one = new Pix(l.w, l.h + 1);
      one.put(l, 0, 1).over(0, 0, one.w, one.h, (c) => (c === OUT ? OUT : hex("#7a2f0e")));
      one.put(l, 0, 0);
      for (let y = 0; y < 5; y++) for (let x = 0; x < one.w; x++) if (one.at(x, y) === hex(ink)) one.p(x, y, lt(hex(ink), 1.6));
      g.put(one, x0, top + 1);
      top += l.h + 1;
    }
    g.line(OUT, true);
    const cv = g.canvas();
    o.banner.innerHTML = "";
    const pic = document.createElement("canvas");
    pic.setAttribute("aria-label", text);
    pic.width = cv.width;
    pic.height = cv.height;
    pic.getContext("2d")!.drawImage(cv, 0, 0);
    const k = fits(g.w);
    pic.style.width = `${cv.width * k}px`;
    pic.style.height = `${cv.height * k}px`;
    o.banner.append(pic);
    if (sub) {
      const p = document.createElement("span");
      p.textContent = sub;
      o.banner.append(p);
    }
    o.banner.hidden = false;
    o.banner.classList.remove("in");
    void o.banner.offsetWidth;
    o.banner.classList.add("in");
    clearTimeout(bannerOff);
    bannerOff = window.setTimeout(() => (o.banner.hidden = true), MOTION.notice);
  }

  function watch(w: World, now: number): void {
    const p = w.player,
      venue = venueAt(p.x, p.y)?.id ?? null;
    o.still(still());
    if (was?.w !== w) {
      // a life just begun or just loaded: nothing has happened yet
      was = { jobs: completed(p), goals: chapters(p), love: p.love.stage, minute: minuteOf(w), w, money: p.money, level: p.rpg.level, venue, over: !!w.over, toast: w.toast?.tick ?? -1, on: p.on, crash: p.phone.f.crash ?? 0, a: 0 };
      overAt = w.over ? now - 1e6 : 0;
      openAt = now;
      asleep = p.sleepUntil > 0 && !p.held;
      lidAt = now - 1e6;
      return;
    }

    // ---- feet ----
    if (p.moving && p.on === null && !p.sleepUntil && now - stepAt > (p.run ? MOTION.run : MOTION.walk)) {
      stepAt = now;
      foot ^= 1;
      const g = ground(w, p.x, p.y);
      o.audio.ui.step(g, foot, p.run);
      o.fx.step(p.x, p.y, g, p.run, foot, p.fx, p.fy);
    }

    // ---- wheels ----
    const c = rideOf(w);
    if (p.on !== was.on) {
      const k = c?.k ?? "";
      if (p.on === null) o.audio.ui.getoff();
      else if (KINDS[k]) o.audio.ui.start(KINDS[k].two);
      was.on = p.on;
      was.a = c?.a ?? 0;
    }
    if (c && now - trackAt > 46) {
      const g = ground(w, c.x, c.y),
        swing = Math.abs(Math.atan2(Math.sin(c.a - was.a), Math.cos(c.a - was.a))) / Math.max(0.016, (now - trackAt) / 1000),
        speed = Math.abs(c.v), direction = Math.sign(c.v),
        slide = speed > 2.6 && (swing > 2.4 || !!p.brake);
      trackAt = now;
      was.a = c.a;
      if (speed > 0.4) o.fx.wheel(c.x, c.y, Math.cos(c.a) * direction, Math.sin(c.a) * direction, speed, g, slide, VEHICLES[c.k].two ? 0 : 0.3);
      if (slide && g !== "grass" && g !== "snow" && now - screechAt > MOTION.skid) {
        screechAt = now;
        o.audio.ui.skid(g === "wet");
      }
    }
    const crash = p.phone.f.crash ?? 0;
    if (crash !== was.crash) {
      was.crash = crash;
      const heavy = Math.min(1, 0.35 + (p.phone.f.fast ?? 0) / 9);
      o.fx.crash(p.x + p.fx * 0.6, p.y + p.fy * 0.6, p.fx, p.fy, heavy);
      o.audio.ui.crash(heavy);
    }

    // ---- doors ----
    if (venue !== was.venue) {
      const id = venue ?? was.venue!;
      o.fx.door(p.x, p.y, !!venue);
      o.audio.ui.door(id === homeOfTier(p.home.tier), !venue);
      was.venue = venue;
    }

    // ---- money ----
    if (Math.abs(p.money - was.money) > 0.004) {
      const by = p.money - was.money;
      o.fx.coins(p.x, p.y, by, by > 0);
      if (by > 0) o.audio.ui.coin(1 + Math.round(Math.log2(by + 1.5)));
      else o.audio.ui.spend();
      was.money = p.money;
    }

    // Only acknowledge completed work, never a parcel that timed out.
    const jobs = completed(p), minute = minuteOf(w),
      goals = minute !== was.minute ? chapters(p) : was.goals;
    if (jobs > was.jobs || goals > was.goals) o.fx.complete(p.x, p.y);
    if (p.love.stage > was.love) o.fx.feeling(p.x, p.y, true);
    was.jobs = jobs;
    was.goals = goals;
    was.love = p.love.stage;
    was.minute = minute;

    // ---- a level ----
    const gained = p.rpg.level > was.level;
    if (gained) {
      o.fx.level(p.x, p.y);
      o.audio.ui.level();
    }
    was.level = p.rpg.level;

    // ---- a chapter behind you, and the knock at the door ----
    const fresh = w.toast && w.toast.tick !== was.toast;
    const done = fresh ? /^«(.+?)» tamam/.exec(w.toast!.text) : null;
    if (gained && !done) banner(`SEVİYE ${p.rpg.level}`, "Bir yetenek puanın var");
    if (w.toast && fresh) {
      was.toast = w.toast.tick;
      if (done) {
        banner(done[1].toLocaleUpperCase("tr"), gained ? `Sv ${p.rpg.level} · Bir yetenek puanın var` : "Bölüm tamam", "#7dffb0");
        o.audio.ui.chapter();
      } else if (/^Tak tak/.test(w.toast.text)) o.audio.ui.knock();
      else o.audio.ui.note();
    }

    // ---- eyes shut, eyes open ----
    const lies = p.sleepUntil > 0 && !p.held;
    if (lies !== asleep) {
      asleep = lies;
      lidAt = now;
    }

    // ---- the end ----
    if (w.over && !was.over) {
      was.over = true;
      overAt = now;
      o.audio.ui.death();
      document.body.classList.add("dying");
    }
  }

  return {
    watch,
    still,
    banner,
    /** How long ago the life ended, in milliseconds (0 while it goes on): the last page waits for the picture to close. */
    ended: (now: number): number => (overAt ? now - overAt : 0),
    /** How far the picture is open: it opens on a new life, half closes on a sleeper, and closes on the dead. */
    iris(w: World, now: number): number {
      if (still()) return 1;
      const ease = (k: number) => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3,
        open = ease((now - openAt) / MOTION.open);
      if (overAt) return Math.min(open, 1 - 0.74 * ease((now - overAt) / MOTION.farewell));
      const lid = ease((now - lidAt) / (asleep ? MOTION.sleep : MOTION.wake));
      return Math.min(open, asleep ? 1 - 0.42 * lid : 0.58 + 0.42 * lid);
    },
    /** Leaving a life for the title. */
    leave(): void {
      clearTimeout(bannerOff);
      o.banner.hidden = true;
      was = null;
      overAt = 0;
      document.body.classList.remove("dying");
    },
  };
}
