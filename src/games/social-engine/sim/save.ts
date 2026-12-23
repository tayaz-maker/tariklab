import { emptyCrew, rivalsAtStart, turfAtStart } from "./crew.ts";
import { emptyTalk } from "./gossip.ts";
import { emptyElden } from "./trade.ts";
import { giveAims } from "./aims.ts";
import type { World } from "../core/types.ts";
import { hashStr } from "../core/rng.ts";
import { SAVE_VERSION, makeNpc } from "./create.ts";
import { PEOPLE } from "../world/people.ts";
import { fitPhone } from "./phone.ts";
import { streetAtStart } from "./wheels.ts";
import { emptyHouse } from "./house.ts";
import { emptyCloset } from "./wear.ts";

// A save is the whole world as JSON plus a checksum. Old SOCIAL ENGINE saves are a
// different game and are deliberately not readable here.
export function encodeSave(w: World): string {
  const body = JSON.stringify(w);
  return JSON.stringify({ game: "social-engine", v: SAVE_VERSION, sum: hashStr(body), body });
}

export function decodeSave(text: string): World {
  let outer: { game?: string; v?: number; sum?: number; body?: string };
  try {
    outer = JSON.parse(text);
  } catch {
    throw new Error("Kayıt okunamadı.");
  }
  if ((outer.game !== "social-engine" && outer.game !== "social-engine-next") || typeof outer.body !== "string") throw new Error("Bu kayıt bu oyuna ait değil.");
  // Versions 1 and 2 were priced in 2026 lira on an undated calendar; the game now runs on
  // the 2017 calendar and its prices, and a life cannot be carried across that change.
  if (outer.v === 1 || outer.v === 2) throw new Error("Bu kayıt Türkiye 2017 güncellemesinden öncesine ait. Yeni bir hayat başlat.");
  // Version 9 made the player a role-playing character (attributes, traits, level, skills, a bag with a
  // limit). The owner chose a clean start: older lives are not carried over.
  if (typeof outer.v === "number" && outer.v < 9) throw new Error(OLD_SAVE);
  if (!OPENS.includes(outer.v ?? 0)) throw new Error("Kayıt başka bir sürüme ait.");
  if (hashStr(outer.body) !== outer.sum) throw new Error("Kayıt bozulmuş.");
  const w = JSON.parse(outer.body) as World;
  if (outer.v === 9) {
    // version 10 brought the stories: six people move into Daramcık and every life starts with none told
    w.player.story = {};
    w.player.dice = {};
    w.fight = null;
    for (const d of PEOPLE) if (!w.npcs.some((n) => n.id === d.id)) {
      const n = makeNpc(w, d);
      w.npcs.push(n);
      for (const o of w.npcs) if (o !== n) o.rel[n.id] ??= 0;
    }
  }
  return bringForward(w);
}
/** The versions this one can open: 9 (before the stories), 10 (before the telephone) and its own. */
const OPENS = [9, 10, 11];
/** Hand an older life whatever came after it was saved. Looks at what is missing rather than at the number, so a life
 * saved between two updates of the same version is completed too. */
export function bringForward(w: World): World {
  const p = w.player;
  w.rng2 ??= (w.seed ^ 0x5ee0d1a) >>> 0;
  fitPhone(w);
  p.cars ??= [];
  p.on ??= null;
  p.licence ??= { st: 0, at: 0 };
  w.street ??= streetAtStart(w);
  p.house ??= emptyHouse();
  p.closet ??= emptyCloset(p.look);
  p.crew ??= emptyCrew();
  p.elden ??= emptyElden();
  w.turf ??= turfAtStart();
  w.rivals ??= rivalsAtStart();
  w.talk ??= emptyTalk();
  giveAims(w);
  w.v = SAVE_VERSION;
  return w;
}
export const OLD_SAVE = "Bu kayıt karakter güncellemesinden önceki bir hayata ait; o hayat bu sürümde açılmaz. Yeni bir hayat başlat.";

/** Whether a stored slot holds a life this version can open. */
export function slotOk(store: Storage, slot: string): boolean {
  try {
    const text = store.getItem(KEY + slot);
    const v = text ? JSON.parse(text).v : 0;
    return OPENS.includes(v);
  } catch {
    return false;
  }
}

export type SaveMeta = { slot: string; name: string; minute: number; savedAt: number };
export type Storage = { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void };

const KEY = "tariklab.social-engine.";
export const SLOTS = ["auto", "1", "2", "3"];

export function writeSlot(store: Storage, slot: string, w: World, minute: number, now: number): void {
  store.setItem(KEY + slot, encodeSave(w));
  store.setItem(KEY + slot + ".meta", JSON.stringify({ slot, name: w.player.name, minute, savedAt: now } satisfies SaveMeta));
}

export function readSlot(store: Storage, slot: string): World | null {
  const text = store.getItem(KEY + slot);
  return text ? decodeSave(text) : null;
}

/** Lives saved while the rebuild was still under its working name move to the game's own keys. */
function adopt(store: Storage): void {
  for (const slot of SLOTS) {
    try {
      const old = "tariklab.social-engine-next." + slot;
      const text = store.getItem(old),
        meta = store.getItem(old + ".meta");
      if (text && meta && !store.getItem(KEY + slot)) {
        store.setItem(KEY + slot, text);
        store.setItem(KEY + slot + ".meta", meta);
      }
      if (text) store.removeItem(old);
      if (meta) store.removeItem(old + ".meta");
    } catch {
      /* nothing to adopt */
    }
  }
}

export function listSlots(store: Storage): SaveMeta[] {
  adopt(store);
  const out: SaveMeta[] = [];
  for (const slot of SLOTS) {
    try {
      const meta = store.getItem(KEY + slot + ".meta");
      if (meta && store.getItem(KEY + slot)) out.push(JSON.parse(meta));
    } catch {
      /* an unreadable entry is simply not offered */
    }
  }
  return out;
}
