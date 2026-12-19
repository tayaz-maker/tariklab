// Sound, all of it made in the browser: no recordings. A bed of ambience that follows where
// the player stands and what time it is (the sea, the street, rain, crickets, a murmur where
// people gather), and small sounds for things that happen (steps, doors, coins, a gull, the
// ferry's horn, a siren, a saz in the square, a beat behind the pavyon's door).
import type { World } from "../core/types.ts";
import { hm, minuteOf, todOf } from "../core/time.ts";
import { ferryAt } from "../sim/ferry.ts";
import { T, CANAL, tileAt, venueAt } from "../world/map.ts";

const STORE = "tariklab.social-engine.sound";
type Bed = { gain: GainNode; want: number };

export function createAudio() {
  let ctx: AudioContext | null = null,
    master: GainNode | null = null,
    on = true,
    noise: AudioBuffer | null = null;
  try {
    on = localStorage.getItem(STORE) !== "off";
  } catch {
    /* default: on */
  }
  const beds: Record<string, Bed> = {};
  let lastStep = 0,
    lastGull = 0,
    lastNote = 0,
    lastBeat = 0,
    lastCricket = 0,
    lastMoney = NaN,
    lastVenue: string | null | undefined,
    lastFerry = -1,
    lastHeld: string | null = null,
    lastToast = 0,
    stepFoot = 0,
    noteIdx = 0;

  function boot(): void {
    if (ctx || !on) return;
    try {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.0001;
      master.gain.exponentialRampToValueAtTime(0.9, ctx.currentTime + 1.2);
      // a gentle limiter so nothing ever jumps out
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 6;
      master.connect(comp).connect(ctx.destination);
      const len = ctx.sampleRate * 3;
      noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noise.getChannelData(0);
      let b = 0;
      // pinkish noise: white, leaned towards the low end
      for (let i = 0; i < len; i++) {
        b = b * 0.985 + (Math.random() * 2 - 1) * 0.12;
        d[i] = b * 2.2 + (Math.random() * 2 - 1) * 0.25;
      }
      bed("sea", "lowpass", 420, 0.6);
      bed("hum", "lowpass", 150, 0.8);
      bed("air", "bandpass", 2400, 0.4);
      bed("rain", "highpass", 1800, 0.5);
      bed("crowd", "bandpass", 620, 0.9);
    } catch {
      ctx = null;
    }
  }
  function bed(name: string, type: BiquadFilterType, freq: number, q: number): void {
    if (!ctx || !master || !noise) return;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    src.playbackRate.value = 0.7 + Math.random() * 0.6;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = 0;
    src.connect(f).connect(g).connect(master);
    src.start(0, Math.random() * 2);
    beds[name] = { gain: g, want: 0 };
  }
  /** A short tone with its own little envelope. */
  function tone(freq: number, dur: number, vol: number, type: OscillatorType = "sine", slide = 0, delay = 0, pan = 0): void {
    if (!ctx || !master) return;
    const t = ctx.currentTime + delay,
      o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + Math.min(0.02, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let out: AudioNode = g;
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(p);
      out = p;
    }
    o.connect(g);
    out.connect(master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  /** A burst of filtered noise: steps, doors, a splash. */
  function thud(freq: number, dur: number, vol: number, type: BiquadFilterType = "bandpass", q = 1.2, delay = 0): void {
    if (!ctx || !master || !noise) return;
    const t = ctx.currentTime + delay,
      src = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain();
    src.buffer = noise;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.setValueAtTime(Math.max(0.0002, vol), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(master);
    src.start(t, Math.random() * 2, dur + 0.05);
  }

  const ui = {
    open: () => tone(520, 0.07, 0.05, "triangle", 1.5),
    close: () => tone(420, 0.06, 0.04, "triangle", 0.7),
    pick: () => tone(660, 0.05, 0.04, "triangle"),
    /** A blow that lands, and one that is taken. */
    hit: () => {
      thud(180, 0.12, 0.5, "lowpass", 1);
      thud(1400, 0.04, 0.14, "bandpass", 2.5, 0.01);
    },
    hurt: () => {
      thud(90, 0.2, 0.6, "lowpass", 0.9);
      tone(220, 0.16, 0.05, "sawtooth", -90);
    },
    /** The dice: a short rattle, then how it fell. */
    dice: (ok: boolean) => {
      for (let i = 0; i < 4; i++) thud(1800 + i * 260, 0.03, 0.1, "bandpass", 4, i * 0.045);
      tone(ok ? 660 : 300, 0.12, 0.05, "triangle", ok ? 220 : -80, 0.22);
    },
    coin: () => {
      tone(1320, 0.12, 0.06, "sine");
      tone(1760, 0.2, 0.05, "sine", 0, 0.07);
    },
    spend: () => tone(300, 0.14, 0.05, "triangle", 0.6),
    door: () => {
      thud(140, 0.22, 0.5, "lowpass", 0.8);
      thud(900, 0.05, 0.12, "bandpass", 3, 0.03);
    },
    horn: () => {
      for (const f of [110, 138.6]) tone(f, 1.9, 0.09, "sawtooth");
      for (const f of [110, 138.6]) tone(f, 1.1, 0.07, "sawtooth", 0, 2.3);
    },
    siren: () => {
      for (let i = 0; i < 4; i++) tone(i % 2 ? 620 : 820, 0.42, 0.06, "square", 1, i * 0.42);
    },
    good: () => {
      tone(523, 0.12, 0.05, "triangle");
      tone(784, 0.22, 0.05, "triangle", 0, 0.1);
    },
  };

  function update(w: World, playing: boolean, now: number): void {
    if (!ctx || !master) return;
    if (ctx.state === "suspended") void ctx.resume();
    const p = w.player,
      m = minuteOf(w),
      tod = todOf(m),
      night = tod >= hm(21, 30) || tod < hm(5, 30),
      raining = w.weather.kind === "rain" && m >= w.weather.from && m < w.weather.to,
      inside = playing ? venueAt(p.x, p.y) : null,
      muffle = inside ? 0.35 : 1,
      // how near the water: the south shore and the canal
      toSea = Math.min(Math.max(0, 27 - p.y), Math.abs(p.x - (CANAL[0] + CANAL[1]) / 2)),
      sea = Math.max(0.12, 1 - toSea / 14),
      near = w.npcs.filter((n) => n.hidden === null && (n.x - p.x) ** 2 + (n.y - p.y) ** 2 < 60).length;
    const set = (name: string, v: number) => {
      const b = beds[name];
      if (b) b.gain.gain.setTargetAtTime(v, ctx!.currentTime, 0.6);
    };
    // the sea breathes: a slow swell on top of the wash
    set("sea", (0.16 + 0.07 * Math.sin(now / 2300) + 0.04 * Math.sin(now / 870)) * sea * muffle);
    set("hum", (night ? 0.05 : 0.11) * muffle);
    set("air", (night ? 0.012 : 0.02) * muffle);
    set("rain", raining ? 0.16 * (inside ? 0.45 : 1) : 0);
    set("crowd", Math.min(0.11, near * 0.012) * (night ? 0.4 : 1) * (inside ? 1.2 : 1) * (0.75 + 0.25 * Math.sin(now / 700)));

    if (playing) {
      // footsteps: wood on the pier and the bridges, stone elsewhere, soft indoors
      const speedMs = p.run ? 240 : 360;
      if (p.moving && !p.sleepUntil && now - lastStep > speedMs) {
        lastStep = now;
        stepFoot ^= 1;
        const t = tileAt(Math.floor(p.x), Math.floor(p.y));
        if (t === T.PIER) thud(stepFoot ? 190 : 230, 0.09, 0.3, "lowpass", 2);
        else if (t === T.FLOOR) thud(stepFoot ? 420 : 500, 0.05, 0.1, "bandpass", 1.5);
        else if (t === T.GRASS) thud(stepFoot ? 2400 : 2800, 0.06, 0.05, "highpass", 0.6);
        else thud(stepFoot ? 1500 : 1750, 0.045, 0.11, "bandpass", 2.2);
      }
      const v = inside?.id ?? null;
      if (lastVenue !== undefined && v !== lastVenue) ui.door();
      lastVenue = v;
      if (!Number.isNaN(lastMoney) && Math.abs(p.money - lastMoney) > 0.004) (p.money > lastMoney ? ui.coin : ui.spend)();
      lastMoney = p.money;
      if (p.held !== lastHeld) {
        if (p.held === "nezaret" || p.held === "tutuklu") ui.siren();
        lastHeld = p.held;
      }
      if (w.toast && w.toast.tick !== lastToast) {
        lastToast = w.toast.tick;
        tone(880, 0.06, 0.025, "sine");
      }
    } else {
      lastMoney = NaN;
      lastVenue = undefined;
    }

    // the ferry sounds its horn as it comes alongside
    const fer = ferryAt(tod % 1440).phase;
    if (fer !== lastFerry) {
      if (fer === 1 && lastFerry !== -1 && toSea < 26) ui.horn();
      lastFerry = fer;
    }
    // gulls over the water by day
    if (!night && !raining && !inside && now - lastGull > 9000 + Math.random() * 16000) {
      lastGull = now;
      if (sea > 0.3) {
        const pan = Math.random() * 1.6 - 0.8,
          n = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) tone(1500 + Math.random() * 500, 0.22, 0.03 * sea, "sawtooth", 0.62, i * 0.27, pan);
      }
    }
    // crickets after dark, away from the shops
    if (night && !raining && !inside && now - lastCricket > 520) {
      lastCricket = now;
      if (Math.random() < 0.8) for (let i = 0; i < 3; i++) tone(4300 + Math.random() * 120, 0.03, 0.008, "sine", 1, i * 0.045, Math.sin(now / 5000));
    }
    // the busker in the square: a saz picking its way through a hicaz
    const ozan = w.npcs.find((n) => n.id === "ozan");
    if (ozan && ozan.act.type === "busk" && ozan.hidden === null && !inside) {
      const d = Math.hypot(ozan.x - p.x, ozan.y - p.y);
      if (d < 16 && now - lastNote > 300) {
        lastNote = now;
        const scale = [293.7, 311.1, 370, 392, 440, 466.2, 523.3, 587.3],
          step = [0, 1, 2, 1, 3, 2, 4, 3, 2, 1, 0, 2, 4, 5, 4, 3][noteIdx++ % 16],
          vol = 0.07 * Math.max(0, 1 - d / 16);
        if (noteIdx % 8 !== 7) {
          tone(scale[step], 0.5, vol, "triangle", 1, 0, (ozan.x - ozan.y - p.x + p.y) / 12);
          tone(scale[step] * 2.005, 0.25, vol * 0.4, "sawtooth", 1, 0, (ozan.x - ozan.y - p.x + p.y) / 12);
        }
      }
    }
    // a beat behind the pavyon's door after dark
    if ((tod >= hm(20, 30) || tod < hm(2, 30)) && !inside) {
      const d = Math.hypot(54 - p.x, 8 - p.y);
      if (d < 14 && now - lastBeat > 500) {
        lastBeat = now;
        const vol = 0.22 * Math.max(0, 1 - d / 14);
        thud(70, 0.16, vol, "lowpass", 4);
        if (Math.floor(now / 500) % 2) thud(240, 0.07, vol * 0.3, "bandpass", 3, 0.25);
      }
    }
  }

  function setOn(v: boolean): void {
    on = v;
    try {
      localStorage.setItem(STORE, v ? "on" : "off");
    } catch {
      /* not remembered */
    }
    if (v) boot();
    if (ctx && master) master.gain.setTargetAtTime(v ? 0.9 : 0, ctx.currentTime, 0.08);
  }
  return {
    boot, update, ui, setOn,
    isOn: () => on,
    state: () => (ctx ? ctx.state : "none"),
  };
}
