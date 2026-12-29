import type { World } from "../core/types.ts";
import type { Building } from "../world/district.ts";
import type { Target } from "../sim/player.ts";
import type { Out } from "../world/time/fairs.ts";

export type View = { x: number; y: number; zoom: number };

export type Frame = {
  /** Interpolated position of a moving thing, by id. */
  at: (id: string, x: number, y: number) => [number, number];
  /** Fraction of the current tick already elapsed, for the clock-driven ferry. */
  alpha: number;
  target: Target | null;
  showPlayer: boolean;
  /** Short texts that rise and fade over a spot in the world (prices paid, a new acquaintance). */
  floats: { text: string; x: number; y: number; born: number; col: string; size?: number }[];
  /** Neighbours the player is looking for right now (a parcel to hand over, rent to pay). */
  marks?: Record<string, string>;
  /** Where the player is walking to of their own accord. */
  going?: [number, number] | null;
  /** The next thing to do, on the ground: a ring, and an arrow over it (`id` if it is a neighbour). */
  goal?: { x: number; y: number; id?: string } | null;
  /** The way there, a cell at a time. */
  trail?: [number, number][];
  /** No speech bubbles or street cries (the title menu covers a phone's screen). */
  quiet?: boolean;
  /** A photograph: the player is one of the people in it, with no line round them and no arrow overhead. */
  plain?: boolean;
  /** The picture closed down to a hole round the player: 1 is wide open, 0 is shut. */
  iris?: number;
  /** A picture set up for its own sake (ui/share.ts): no tram or ferry to jump about in it, a lamp on whoever is posing, and a
   *  bright line round the one it is about. */
  posed?: { x: number; y: number; r: number; who: string };
  /** The flat being arranged: which cells are free for the thing in hand, the thing itself where it would go, and the one picked up. */
  decor?: { cells: [number, number, boolean][]; ghost: { k: string; x: number; y: number; ok: boolean } | null; held: number | null };
};

export const goalSpot = (f: Frame): [number, number] => (f.goal!.id ? f.at(f.goal!.id, f.goal!.x, f.goal!.y) : [f.goal!.x, f.goal!.y]);

/** Something to draw, and how far down the picture its foot stands: the scene is drawn from the back to the front. */
type Node = { d: number; draw: () => void };

export type Cues = { blow?: (mine: boolean, weight: number) => void; fall?: () => void; flash?: () => void };

/** The same clock, camera and draw queues for every layer. Entries with equal depth keep their insertion order. */
export type Scene = {
  w: World;
  f: Frame;
  m: number; // world minute
  now: number; // minute of the day
  tod: number; // minute of the day including the fraction of the current tick
  stride: (id: string, x: number, y: number, t: number) => number;
  still: boolean; // hold decorative movement without stopping the world clock
  t: number; // animation clock in milliseconds
  dt: number;
  dark: number;
  raining: boolean;
  wet: number;
  season: [number, number, number, number];
  day: Out | null;
  kesik: boolean;
  pv: Building | null;
  openRoom: Building | null;
  cut: Record<string, number>;
  c: CanvasRenderingContext2D;
  ix: number;
  iy: number;
  X: (x: number) => number;
  Y: (y: number) => number;
  put: (cv: HTMLCanvasElement, x: number, y: number) => void;
  seen: (x: number, y: number, width: number, height: number) => boolean;
  nodes: Node[];
  within: Node[];
  mirrors: [number, number, number, number, string, number][]; // x, y, width, length, colour, strength
  glows: [number, number, number, string, number][]; // x, y, radius, colour, strength
  headlamps: [number, number, number, number, number][]; // x, y, heading, reach, strength
  bright: [number, number, number, number][]; // what shines by itself: the night leaves it alone
  late: (() => void)[]; // drawn over the light
};
