import type { World } from "../core/types.ts";
import { hashStr } from "../core/rng.ts";
import { DAY, minuteOf } from "../core/time.ts";
import { SAVE_VERSION, firstRentDue } from "./create.ts";

// A save is the whole world as JSON plus a checksum. Old SOCIAL ENGINE saves are a
// different game and are deliberately not readable here.
export function encodeSave(w: World): string {
  const body = JSON.stringify(w);
  return JSON.stringify({ game: "social-engine-next", v: SAVE_VERSION, sum: hashStr(body), body });
}

export function decodeSave(text: string): World {
  let outer: { game?: string; v?: number; sum?: number; body?: string };
  try {
    outer = JSON.parse(text);
  } catch {
    throw new Error("Kayıt okunamadı.");
  }
  if (outer.game !== "social-engine-next" || typeof outer.body !== "string") throw new Error("Bu kayıt bu oyuna ait değil.");
  if (outer.v !== 1 && outer.v !== SAVE_VERSION) throw new Error("Kayıt başka bir sürüme ait.");
  if (hashStr(outer.body) !== outer.sum) throw new Error("Kayıt bozulmuş.");
  const w = JSON.parse(outer.body) as World;
  if (outer.v === 1) {
    // version 1 knew nothing of errands, fishing or rent: start those from a clean slate,
    // with the first rent due on the Sunday that is still ahead
    let due = firstRentDue();
    while (due <= minuteOf(w)) due += 7 * DAY;
    Object.assign(w.player, { errand: null, jobDay: -1, jobs: 0, fish: 0, rent: { due, owed: 0, since: 0 } });
    w.v = SAVE_VERSION;
  }
  return w;
}

export type SaveMeta = { slot: string; name: string; minute: number; savedAt: number };
export type Storage = { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void };

const KEY = "tariklab.social-engine-next.";
export const SLOTS = ["auto", "1", "2", "3"];

export function writeSlot(store: Storage, slot: string, w: World, minute: number, now: number): void {
  store.setItem(KEY + slot, encodeSave(w));
  store.setItem(KEY + slot + ".meta", JSON.stringify({ slot, name: w.player.name, minute, savedAt: now } satisfies SaveMeta));
}

export function readSlot(store: Storage, slot: string): World | null {
  const text = store.getItem(KEY + slot);
  return text ? decodeSave(text) : null;
}

export function listSlots(store: Storage): SaveMeta[] {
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
