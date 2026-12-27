// Sound, all of it made in the browser: no recordings. A bed of ambience that follows where
// the player stands and what time it is (the sea, the street, rain, crickets, a murmur where
// people gather), and small sounds for things that happen (steps, doors, coins, a gull, the
// ferry's horn, a siren, a saz in the square, a beat behind the pavyon's door).
import type { World } from "../core/types.ts";
import { stillAt } from "../core/season.ts";
import { hm, minuteOf, todOf } from "../core/time.ts";
import { ferryAt } from "../sim/street/ferry.ts";
import { tramCar, tramRuns } from "../sim/street/tram.ts";
import { rideOf } from "../sim/street/wheels.ts";
import { HERE, CANAL, venueAt } from "../world/district.ts";

const STORE = "tariklab.social-engine.sound";
const MUSIC = "tariklab.social-engine.music";

// The score: made on the spot, never the same twice, and quiet under the street. Three moods share
// one clock: by day a saz picking through Uşşak over a warm pad; after dark a slow neon synth with a
// round bass in Hicaz; in a fight a tight pulse with a low drum; behind
// the seventh machine a gramophone: a bass that walks, a brush, and a scratch. A mood fades into the next at a bar line.
type Mood = "day" | "night" | "fight" | "kulup";
const MAKAM: Record<Mood, number[]> = {
  // semitone steps from the tonic: Uşşak (a touch sad, a touch hopeful), Hicaz (the night's colour)
  day: [0, 1.5, 3, 5, 7, 8, 10, 12, 13.5, 15],
  night: [0, 1, 4, 5, 7, 8, 10, 12, 13, 16],
  fight: [0, 1, 4, 5, 7, 8, 10, 12],
  kulup: [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17],
};
const CHORDS: Record<Mood, number[][]> = {
  day: [[0, 7, 15], [-2, 5, 12], [-4, 3, 10], [-2, 5, 14]],
  night: [[0, 7, 16], [1, 8, 13], [-2, 5, 13], [0, 7, 12]],
  fight: [[0, 7], [1, 8], [0, 7], [-2, 5]],
  kulup: [[0, 3, 10, 14], [5, 9, 15, 19], [-2, 2, 9, 12], [3, 7, 14, 17], [-4, 0, 7, 10], [2, 5, 8, 12], [-5, -1, 5, 8], [0, 3, 10, 14]],
};
const TEMPO: Record<Mood, number> = { day: 76, night: 84, fight: 132, kulup: 72 };
const ROOT: Record<Mood, number> = { day: 146.8, night: 130.8, fight: 110, kulup: 130.8 };
type Bed = { gain: GainNode; want: number };

// Two sources per engine. A small scooter whines continuously, the motorcycle growls between shifts,
// the hatchback has a softer second harmonic and the van a slow, uneven diesel pulse.
type Voice = [OscillatorType, OscillatorType, number, number, number, number, number, number];
const engines: Record<string, Voice> = {
  // waveforms, idle Hz, pitch range, gears, second source ratio, low-pass Hz, level
  scooter: ["triangle", "sawtooth", 62, 76, 1, 2.03, 540, 0.055],
  motor: ["sawtooth", "square", 46, 68, 4, 0.51, 420, 0.075],
  araba: ["sawtooth", "triangle", 35, 46, 3, 2.005, 280, 0.07],
  panelvan: ["square", "triangle", 29, 34, 3, 1.52, 210, 0.085],
};
export function driveVoice(kind: string, speed: number, now: number, pipe: boolean) {
  if (kind === "bisiklet") return null;
  const [a, b, idle, span, gears, ratio, filter, volume] = engines[kind] ?? engines.araba,
    v = Math.min(1, Math.abs(speed)),
    gear = Math.min(gears - 1, Math.floor(v * gears)),
    revs = gears === 1 ? v : (v * gears - gear) * 0.75 + gear / gears * 0.5,
    hz = (idle + span * revs + (v < 0.03 ? Math.sin(now / 70) * 2.5 : 0)) * (pipe ? 0.86 : 1);
  return { a, b, hz, second: hz * ratio, cutoff: filter * (1 + v * 2.5) * (pipe ? 1.35 : 1), gain: volume * (0.6 + v * 0.6) * (pipe ? 1.4 : 1) };
}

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
  let lastGull = 0,
    lastNote = 0,
    lastBeat = 0,
    lastCricket = 0,
    lastFerry = -1,
    hushed = false,
    lastSiren = 0,
    lastStop = -1,
    lastBell = 0,
    lastHeld: string | null = null,
    noteIdx = 0,
    musicOn = true,
    music: GainNode | null = null,
    mood: Mood = "day",
    plak = 0,
    nextBeat = 0,
    beat = 0,
    walk = 4;
  try {
    musicOn = localStorage.getItem(MUSIC) !== "off";
  } catch {
    /* default: on */
  }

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
      music = ctx.createGain();
      music.gain.value = 0;
      music.connect(master);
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
  /** A telephone only lets sound start from inside a touch that has ended, and stops it when a call comes in: every press
   * that finds it silent wakes it again. */
  function wake(): void {
    if (ctx && on && ctx.state !== "running" && ctx.state !== "closed") ctx.resume().catch(() => undefined);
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

  /** A note of the score: an oscillator, a soft filter, its own envelope, into the music's gain. */
  function note(at: number, freq: number, dur: number, vol: number, type: OscillatorType, attack = 0.01, cut = 2400, pan = 0, detune = 0): void {
    if (!ctx || !music) return;
    const o = ctx.createOscillator(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    o.detune.value = detune;
    f.type = "lowpass";
    f.frequency.value = cut;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    let out: AudioNode = g;
    if (pan && ctx.createStereoPanner) {
      const pn = ctx.createStereoPanner();
      pn.pan.value = pan;
      g.connect(pn);
      out = pn;
    }
    o.connect(f).connect(g);
    out.connect(music);
    o.start(at);
    o.stop(at + dur + 0.05);
  }
  /** A drum of the fight's pulse: a pitched thump that drops. */
  function drum(at: number, freq: number, vol: number): void {
    if (!ctx || !music) return;
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.frequency.setValueAtTime(freq, at);
    o.frequency.exponentialRampToValueAtTime(freq * 0.45, at + 0.16);
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
    o.connect(g).connect(music);
    o.start(at);
    o.stop(at + 0.25);
  }
  const hz = (root: number, st: number): number => root * 2 ** (st / 12);
  /** Schedule the score a little ahead of the clock, a beat at a time. */
  function score(want: Mood, level: number): void {
    if (!ctx || !music) return;
    music.gain.setTargetAtTime(musicOn ? level : 0, ctx.currentTime, 0.9);
    if (!musicOn || level < 0.01) {
      nextBeat = 0;
      return;
    }
    // a fight does not wait for the bar line (nor for a clock that a browser has not started yet)
    if (want === "fight" && mood !== "fight") {
      mood = "fight";
      beat = 0;
    }
    const now = ctx.currentTime;
    if (nextBeat < now) nextBeat = now + 0.1;
    while (nextBeat < now + 0.35) {
      // a new mood waits for the bar line, except a fight, which does not wait
      if (want !== mood && (beat % 4 === 0 || want === "fight")) {
        mood = want;
        beat = 0;
      }
      const spb = 60 / TEMPO[mood],
        bar = Math.floor(beat / 4),
        inBar = beat % 4,
        root = ROOT[mood],
        chord = CHORDS[mood][bar % CHORDS[mood].length],
        sc = MAKAM[mood],
        at = nextBeat;
      if (mood === "day") {
        // a warm pad every two bars, a saz picking eighths now and then, a low drone on the one
        if (inBar === 0 && bar % 2 === 0) for (const [i, st] of chord.entries()) note(at, hz(root, st), spb * 8.4, 0.018, "triangle", 1.4, 1300, (i - 1) * 0.35, i * 4);
        if (inBar === 0) note(at, hz(root / 2, chord[0]), spb * 3.6, 0.03, "sine", 0.08, 500);
        for (const half of [0, 0.5])
          if (Math.random() < (half ? 0.32 : 0.55)) {
            walk = Math.max(0, Math.min(sc.length - 1, walk + Math.round((Math.random() - 0.5) * 3)));
            const fr = hz(root * 2, sc[walk]),
              t0 = at + half * spb;
            note(t0, fr, 0.55, 0.035, "triangle", 0.004, 3200, 0.25);
            note(t0, fr * 2.003, 0.22, 0.012, "sawtooth", 0.004, 2600, 0.25);
          }
      } else if (mood === "night") {
        // a slow neon pad, a round bass walking the chord, and a bell now and then
        if (inBar === 0 && bar % 2 === 0) for (const [i, st] of chord.entries()) note(at, hz(root, st), spb * 8.6, 0.016, "sawtooth", 1.8, 900, (i - 1) * 0.4, (i - 1) * 7);
        if (inBar === 0 || inBar === 2) note(at, hz(root / 2, chord[inBar === 0 ? 0 : 1] - (inBar === 2 ? 12 : 0)), spb * 1.7, 0.05, "sine", 0.02, 380);
        if (Math.random() < 0.28) {
          walk = Math.max(0, Math.min(sc.length - 1, walk + Math.round((Math.random() - 0.5) * 4)));
          note(at + (Math.random() < 0.5 ? 0 : spb / 2), hz(root * 2, sc[walk]), 1.4, 0.022, "sine", 0.005, 4000, Math.sin(beat) * 0.5);
        }
        if (inBar === 1 || inBar === 3) note(at, 2200, 0.05, 0.006, "square", 0.002, 6000, 0.3);
      } else if (mood === "kulup") {
        // four records: the others are the same band at another pace, a tone up or down; the last has no label and nothing on it but the scratch
        const long = spb * 0.64;
        for (let k = 0; k < 3; k++) if (Math.random() < 0.5) note(at + Math.random() * spb, 1800 + Math.random() * 2600, 0.02, 0.004 + Math.random() * 0.006, "square", 0.001, 7000, Math.random() - 0.5);
        if (plak !== 3) {
          const tone = root * [1, 1.125, 0.891][Math.max(0, plak) % 3];
          if (inBar === 0) for (const [i, st] of chord.entries()) note(at + (bar % 2) * long, hz(tone, st), spb * 3.3, 0.012, "triangle", 0.03, 1500, (i - 1.5) * 0.2, i * 3);
          note(at, hz(tone / 2, [chord[0], chord[1], chord[2], chord[0] + (bar % 2 ? 1 : -1)][inBar] - (inBar === 2 ? 12 : 0)), spb * 0.92, 0.055, "sine", 0.012, 520);
          if (inBar % 2) note(at, 5200, 0.09, 0.005, "square", 0.004, 7000, 0.25);
          if (Math.random() < 0.5) note(at + long, 5200, 0.04, 0.003, "square", 0.002, 7000, 0.25);
          if (Math.random() < 0.42) {
            walk = Math.max(0, Math.min(sc.length - 1, walk + Math.round((Math.random() - 0.5) * 4)));
            note(at + (Math.random() < 0.5 ? 0 : long), hz(tone * 2, sc[walk]), 0.9, 0.02, "sine", 0.004, 3600, -0.25);
          }
        }
      } else {
        // the fight: a drum on every beat, a low ostinato on eighths, a sting on the bar
        drum(at, inBar === 0 ? 92 : 70, inBar === 0 ? 0.32 : 0.2);
        for (const half of [0, 0.5]) note(at + half * spb, hz(root / 2, chord[(beat * 2 + half * 2) % 2 ? 1 : 0]), spb * 0.42, 0.05, "sawtooth", 0.004, 700);
        if (inBar === 0) note(at, hz(root * 2, sc[(bar * 3) % sc.length]), spb * 1.8, 0.02, "square", 0.01, 1800);
      }
      beat++;
      nextBeat += spb;
    }
  }

  /** The engine: two rough tones through a filter that opens with the speed, running for as long as one is ridden. */
  let motor: { a: OscillatorNode; b: OscillatorNode; f: BiquadFilterNode; g: GainNode; kind: string } | null = null;
  let lastThump = 0;
  function engine(kind: string | null, speed: number, now: number, mod: string[] = []): void {
    if (!ctx || !master) return;
    const voice = on && kind ? driveVoice(kind, speed, now, mod.includes("egzoz")) : null;
    if (!kind || !voice) {
      if (motor?.kind) {
        motor.g.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
        motor.kind = "";
      }
      return;
    }
    if (!motor) {
      const a = ctx.createOscillator(),
        b = ctx.createOscillator(),
        f = ctx.createBiquadFilter(),
        g = ctx.createGain();
      f.type = "lowpass";
      f.Q.value = 1.6;
      g.gain.value = 0;
      a.connect(f);
      b.connect(f);
      f.connect(g).connect(master);
      a.start();
      b.start();
      motor = { a, b, f, g, kind: "" };
    }
    // a trunk full of loudspeakers: two beats and a breath, for the whole street
    if (mod.includes("ses") && now - lastThump > 480) {
      const third = Math.floor(now / 480) % 4 === 3;
      lastThump = now;
      thud(third ? 74 : 52, third ? 0.12 : 0.24, third ? 0.05 : 0.11, "lowpass", 5);
    }
    const t = ctx.currentTime;
    if (kind !== motor.kind) {
      motor.a.type = voice.a;
      motor.b.type = voice.b;
      motor.kind = kind;
    }
    motor.a.frequency.setTargetAtTime(voice.hz, t, 0.05);
    motor.b.frequency.setTargetAtTime(voice.second, t, 0.05);
    motor.f.frequency.setTargetAtTime(voice.cutoff, t, 0.08);
    motor.g.gain.setTargetAtTime(voice.gain, t, 0.08);
  }

  /** On the way somewhere: the doors, the joints of the rails, the horn of the boat. */
  let sonRay = 0,
    sonMarti = 0;
  function yolda(y: { ray: "" | "metro" | "tramvay"; hiz: number; ilk: boolean; tur: string }, now: number): void {
    if (y.ilk) {
      if (y.ray === "metro") for (const [i, f] of [988, 784, 587].entries()) tone(f, 0.34, 0.05, "sine", 1, 0.5 + i * 0.2);
      else if (y.ray === "tramvay") ui.bell(1, 0);
      else if (y.tur === "vapur") ui.horn();
    }
    if (y.ray && y.hiz > 0.08 && now - sonRay > 520 - y.hiz * 420) {
      sonRay = now;
      for (const at of [0, 0.075]) thud(y.ray === "metro" ? 130 : 210, 0.09, (y.ray === "metro" ? 0.2 : 0.13) * Math.min(1, y.hiz + 0.3), "bandpass", 2.2, at);
      if (y.ray === "metro") thud(420, 0.42, 0.035 * y.hiz, "lowpass", 0.7);
    }
    if (y.tur === "vapur" && now - sonMarti > 1500) {
      sonMarti = now;
      for (let i = 0; i < 3; i++) tone(1500 + i * 130, 0.2, 0.022, "sawtooth", 0.62, i * 0.24, Math.sin(now) * 0.7);
    }
  }

  const ui = {
    /** A message, and somebody's telephone ringing. */
    ping: () => {
      for (const [i, f] of [1319, 1760, 2093].entries()) tone(f, 0.09, 0.045, "triangle", 0, i * 0.075);
      thud(180, 0.12, 0.12, "lowpass", 3); // it buzzes on the table
    },
    ring: () => {
      for (const at of [0, 0.42]) for (let i = 0; i < 8; i++) tone(i % 2 ? 1175 : 988, 0.04, 0.03, "square", 1, at + i * 0.04);
    },
    /** The tram's foot bell. */
    bell: (vol = 1, pan = 0) => {
      for (const at of [0, 0.2]) {
        tone(1480, 0.5, 0.06 * vol, "sine", 1, at, pan);
        tone(2217, 0.34, 0.03 * vol, "sine", 1, at, pan);
        thud(3200, 0.02, 0.05 * vol, "bandpass", 4, at);
      }
    },
    beep: (kind?: string) => {
      if (kind === "bisiklet") {
        // One thumb lever, two short metallic strikes.
        for (const at of [0, 0.12]) {
          tone(1920, 0.28, 0.048, "sine", 1, at);
          tone(3250, 0.14, 0.018, "sine", 1, at);
        }
        return;
      }
      for (const f of [415, 523]) tone(f, 0.26, 0.06, "sawtooth", 1);
    },
    /** A kick-start that catches at the second try; or a car's door and its starter. */
    start: (two: boolean) => {
      if (two) for (const at of [0, 0.22]) {
        thud(130, 0.1, 0.32, "lowpass", 2, at);
        tone(58, 0.16, 0.08, "sawtooth", 1.6, at + 0.03);
      }
      else {
        thud(120, 0.14, 0.5, "lowpass", 1);
        for (let i = 0; i < 5; i++) tone(84 + i * 3, 0.07, 0.05, "square", 0.9, 0.2 + i * 0.08);
      }
    },
    /** Something set down on the boards; and a hanger pushed along its rail. */
    put: () => {
      thud(110, 0.16, 0.6, "lowpass", 1.1);
      thud(900, 0.04, 0.14, "bandpass", 3, 0.02);
    },
    cloth: () => {
      thud(3400, 0.12, 0.07, "highpass", 0.6);
      tone(1900, 0.05, 0.016, "triangle", 1.2, 0.03);
    },
    getoff: () => {
      thud(150, 0.1, 0.34, "lowpass", 1.4);
      thud(1900, 0.03, 0.1, "bandpass", 5, 0.09); // the stand goes down
    },
    skid: (wet: boolean) => {
      thud(wet ? 2600 : 1500, 0.34, wet ? 0.09 : 0.12, "bandpass", wet ? 1 : 7);
    },
    crash: (weight = 0.5) => {
      thud(120, 0.25, 0.5 + weight * 0.4, "lowpass", 0.8);
      thud(2600, 0.3, 0.14 + weight * 0.16, "highpass", 0.7, 0.02);
      for (let i = 0; i < 4; i++) tone(2400 + Math.random() * 1800, 0.12, 0.018, "triangle", 0.8, 0.05 + i * 0.05);
    },
    open: () => tone(520, 0.07, 0.05, "triangle", 1.5),
    close: () => tone(420, 0.06, 0.04, "triangle", 0.7),
    pick: () => tone(660, 0.05, 0.04, "triangle"),
    /** The air a fist moves on its way. */
    swing: () => thud(900, 0.09, 0.09, "bandpass", 0.9),
    /** A blow that lands, and one that is taken: the heavier (0..1), the lower and the longer. */
    hit: (weight = 0.4) => {
      thud(210 - weight * 90, 0.1 + weight * 0.12, 0.42 + weight * 0.4, "lowpass", 1);
      thud(1500 - weight * 500, 0.04, 0.12 + weight * 0.12, "bandpass", 2.5, 0.01);
      if (weight > 0.6) tone(70, 0.22, 0.16, "sine", 0.5);
    },
    hurt: (weight = 0.4) => {
      thud(110 - weight * 40, 0.16 + weight * 0.14, 0.5 + weight * 0.3, "lowpass", 0.9);
      tone(230 - weight * 50, 0.16, 0.05, "sawtooth", 0.6);
    },
    /** A body on the pavement. */
    fall: () => {
      thud(70, 0.34, 0.8, "lowpass", 0.8);
      thud(420, 0.12, 0.18, "bandpass", 1, 0.06);
    },
    /** The die: it knocks its way across the table, each bounce shorter than the last, and then how it fell. */
    dice: (ok: boolean) => {
      for (const [i, at] of [0, 0.17, 0.31, 0.42, 0.5].entries()) thud(1500 + i * 190, 0.035, 0.16 - i * 0.02, "bandpass", 5, at);
      if (ok) for (const [i, f] of [523, 659, 784, 1047].entries()) tone(f, 0.16 + i * 0.05, 0.05, "triangle", 0, 0.6 + i * 0.06);
      else {
        tone(233, 0.2, 0.06, "sawtooth", 0.8, 0.6);
        tone(175, 0.34, 0.06, "sawtooth", 0.7, 0.76);
      }
    },
    /** Money coming in: a coin for every one that jumps. */
    coin: (n = 2) => {
      for (let i = 0; i < Math.max(2, Math.min(9, n)); i++) tone([1320, 1760, 1568, 2093][i % 4] * (1 + (i % 3) * 0.01), 0.1 + (i === n - 1 ? 0.12 : 0), 0.05, "sine", 0, i * 0.055);
    },
    /** Money going out: a purse, not a till. */
    spend: () => {
      tone(620, 0.06, 0.04, "triangle", 0.7);
      thud(2600, 0.07, 0.05, "highpass", 0.8, 0.05);
    },
    /** A shop's door has a bell over it; one's own has a latch. */
    door: (own = false, out = false) => {
      thud(own ? 170 : 140, 0.2, 0.42, "lowpass", 0.8);
      thud(900, 0.05, 0.12, "bandpass", 3, 0.03);
      if (own) thud(2100, 0.025, 0.14, "bandpass", 6, out ? 0.12 : 0);
      else for (const [i, f] of [1865, 2349].entries()) tone(f, 0.5 - i * 0.1, 0.028, "sine", 1, 0.05 + i * 0.09);
    },
    /** Knuckles on wood. */
    knock: () => {
      for (const at of [0, 0.19, 0.38]) {
        thud(230, 0.07, 0.6, "lowpass", 2.2, at);
        thud(780, 0.03, 0.16, "bandpass", 3, at);
      }
    },
    /** A level gained: up the scale, and a shimmer left hanging. */
    level: () => {
      for (const [i, f] of [392, 494, 587, 784, 988, 1175].entries()) tone(f, 0.2 + i * 0.05, 0.06, "triangle", 0, i * 0.075);
      for (const [i, f] of [1568, 1976, 2349].entries()) tone(f, 1.1, 0.02, "sine", 1, 0.5 + i * 0.05, (i - 1) * 0.6);
    },
    /** A chapter closed. */
    chapter: () => {
      for (const [i, f] of [294, 370, 440, 587].entries()) tone(f, 0.9 - i * 0.1, 0.05, "triangle", 0, i * 0.13);
      tone(147, 1.2, 0.06, "sine");
    },
    /** The end: a heart that slows and stops. */
    death: () => {
      for (const [i, at] of [0, 0.85, 1.85, 3.1].entries()) {
        const v = 0.6 - i * 0.12;
        thud(62, 0.16, v, "lowpass", 1.4, at);
        thud(54, 0.2, v * 0.7, "lowpass", 1.4, at + 0.24);
      }
      tone(98, 4.4, 0.07, "sine", 0.5, 0.2);
      tone(147, 3.6, 0.03, "triangle", 0.5, 0.6);
    },
    /** Someone speaking: a syllable at a time, at their own pitch. */
    voice: (pitch: number) => {
      const f = pitch * (0.92 + Math.random() * 0.2);
      tone(f, 0.055, 0.026, "triangle", 0.92);
      tone(f * 2.4, 0.035, 0.008, "sine", 0.9);
    },
    /** Thunder rolls in some time after the light. */
    thunder: () => {
      const at = 0.7 + Math.random() * 1.4;
      thud(90, 2.6, 0.55, "lowpass", 0.5, at);
      thud(48, 3.2, 0.7, "lowpass", 0.7, at + 0.35);
      thud(300, 0.5, 0.14, "lowpass", 0.6, at);
    },
    step: (ground: "stone" | "grass" | "snow" | "wet" | "wood", foot: number, run: boolean) => {
      const v = run ? 1.3 : 1;
      if (ground === "wood") thud(foot ? 190 : 230, 0.09, 0.28 * v, "lowpass", 2);
      else if (ground === "grass") thud(foot ? 2400 : 2800, 0.06, 0.05 * v, "highpass", 0.6);
      else if (ground === "snow") {
        thud(foot ? 700 : 820, 0.11, 0.13 * v, "bandpass", 0.7);
        thud(3200, 0.07, 0.04 * v, "highpass", 0.7, 0.03);
      } else if (ground === "wet") {
        thud(foot ? 1300 : 1500, 0.05, 0.1 * v, "bandpass", 2);
        thud(3000, 0.09, 0.05 * v, "highpass", 0.6, 0.02);
      } else thud(foot ? 1500 : 1750, 0.045, 0.11 * v, "bandpass", 2.2);
    },
    horn: () => {
      for (const f of [110, 138.6]) tone(f, 1.9, 0.09, "sawtooth");
      for (const f of [110, 138.6]) tone(f, 1.1, 0.07, "sawtooth", 0, 2.3);
    },
    siren: () => {
      for (let i = 0; i < 4; i++) tone(i % 2 ? 620 : 820, 0.42, 0.06, "square", 1, i * 0.42);
    },
    /** One long note over the whole city, once a year. */
    wail: () => {
      tone(292, 5.5, 0.05, "sawtooth", 1.32);
      tone(294.6, 5.5, 0.04, "sawtooth", 1.32);
    },
    /** Something to read. */
    note: () => tone(880, 0.06, 0.025, "sine"),
    good: () => {
      tone(523, 0.12, 0.05, "triangle");
      tone(784, 0.22, 0.05, "triangle", 0, 0.1);
    },
  };

  function update(w: World, playing: boolean, now: number): void {
    if (!ctx || !master) return;
    const p = w.player,
      m = minuteOf(w),
      tod = todOf(m),
      night = tod >= hm(21, 30) || tod < hm(5, 30),
      raining = w.weather.kind === "rain" && m >= w.weather.from && m < w.weather.to,
      inside = playing ? venueAt(p.x, p.y) : null,
      muffle = inside ? 0.35 : 1,
      // how near the water: the south shore and the canal
      toSea = Math.min(Math.max(0, 27 - p.y), Math.abs(p.x - (CANAL[0] + CANAL[1]) / 2)),
      sea = HERE.sea ? Math.max(0.12, 1 - toSea / 14) : 0,
      near = w.npcs.filter((n) => n.hidden === null && (n.x - p.x) ** 2 + (n.y - p.y) ** 2 < 60).length;
    // the score: by mood, quieter indoors and near the busker, the pavyon or the title screen's street
    {
      const ozan = w.npcs.find((n) => n.id === "ozan"),
        busk = ozan && ozan.act.type === "busk" && ozan.hidden === null && Math.hypot(ozan.x - p.x, ozan.y - p.y) < 16,
        pavyon = !HERE.look && (tod >= hm(20, 30) || tod < hm(2, 30)) && Math.hypot(54 - p.x, 8 - p.y) < 14,
        want: Mood = (w.fight && !w.fight.done) || w.chase ? "fight" : inside?.gizli ? "kulup" : tod >= hm(20) || tod < hm(5, 30) ? "night" : "day";
      if (inside?.gizli) plak = (p.kayip?.plak ?? 0) % 10;
      // levels found by measuring the mix: the score sits a little under the street, never over it
      score(want, w.over ? 0 : (want === "fight" ? 3 : want === "kulup" ? 5 : busk || pavyon ? 1 : (want === "night" ? 5 : 3.6) * (inside ? 0.72 : 1)) * (playing ? 1 : 0.7));
    }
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
      // (steps, doors, coins, blows and the rest are played by ui/feel.ts, together with what they look like)
      if (p.held !== lastHeld) {
        if (p.held === "nezaret" || p.held === "tutuklu") ui.siren();
        lastHeld = p.held;
      }
    }

    const after = playing ? w.chase?.units.filter((u) => u.k === "ekip") : undefined;
    if (after?.length && now - lastSiren > 1660) {
      lastSiren = now;
      const far = Math.min(...after.map((u) => Math.hypot(u.x - p.x, u.y - p.y))),
        loud = 0.055 * Math.max(0.12, 1 - far / 26) * muffle;
      for (let i = 0; i < 4; i++) tone(i % 2 ? 610 : 830, 0.4, loud, "square", 1, i * 0.41, Math.max(-0.8, Math.min(0.8, (after[0].x - p.x) / 14)));
    }
    if (playing && stillAt(m) !== hushed) {
      hushed = !hushed;
      if (hushed) ui.wail();
    }
    // the ferry sounds its horn as it comes alongside
    const fer = ferryAt(tod % 1440).phase;
    if (fer !== lastFerry) {
      if (fer === 1 && lastFerry !== -1 && toSea < 26) ui.horn();
      lastFerry = fer;
    }
    // the tram rings as it leaves a stop, and does not stop ringing at whoever is on its rails
    if (tramRuns(m)) {
      const car = tramCar(m + (w.tick % 20) / 20),
        off = car.x - p.x,
        near2 = Math.abs(off) < 14 && !inside,
        c = rideOf(w),
        coming = c && c.y > 10 && c.y < 11.9 && Math.abs(off) < 11 && Math.sign(tramCar(m + 1).x - car.x) === -Math.sign(off);
      if (near2 && ((lastStop >= 0 && car.stop < 0) || (coming && now - lastBell > 1100))) {
        lastBell = now;
        ui.bell(coming ? 1.5 : Math.max(0.15, 1 - Math.abs(off) / 15), Math.max(-0.8, Math.min(0.8, off / 9)));
      }
      lastStop = car.stop;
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
  function setMusic(v: boolean): void {
    musicOn = v;
    try {
      localStorage.setItem(MUSIC, v ? "on" : "off");
    } catch {
      /* not remembered */
    }
  }
  return {
    boot, wake, update, engine, yolda, ui, setOn, setMusic,
    isOn: () => on,
    musicOn: () => musicOn,
    mood: () => mood,
    state: () => (ctx ? ctx.state : "none"),
  };
}
