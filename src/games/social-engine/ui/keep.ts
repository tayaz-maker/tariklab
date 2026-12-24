// Where lives are kept: the browser's own store, which may be closed, full or cleared behind the player's back, and a
// file, which is the player's own and opens on any other device.
import type { World } from "../core/types.ts";
import { asFile } from "../core/name.ts";
import { START_MIN, dayOf, minuteOf } from "../core/time.ts";
import { SLOTS, decodeFile, encodeSave, listSlots, readSlot, slotState, writeSlot, type SaveMeta, type Storage } from "../sim/save.ts";
import { step } from "../sim/engine.ts";

/** What the browser would not take is held here for as long as the page is open, and is newer than anything it has. */
const held = new Map<string, string>();
export const store: Storage = {
  getItem(k) {
    if (held.has(k)) return held.get(k)!;
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  setItem(k, v) {
    try {
      localStorage.setItem(k, v);
      held.delete(k);
      return true;
    } catch {
      held.set(k, v);
      return false;
    }
  },
  removeItem(k) {
    held.delete(k);
    try {
      localStorage.removeItem(k);
    } catch {
      /* closed: there was nothing in it */
    }
  },
  hold: (k, v) => void held.set(k, v),
};

/** Whether the last life written is only held by this page. */
let only = false;
export const heldOnly = (): boolean => only;
export const NO_ROOM = "Tarayıcı kayıt tutamıyor: deposu dolu ya da kapalı. Hayatın yalnız bu sayfada duruyor; Kayıtlar'dan dosyaya al ki kaybolmasın.";
/** Write a life down. True the first time the browser will not have it, so that it is said once and not every hour. */
export function keep(w: World, slot = "auto"): boolean {
  const before = only;
  only = !writeSlot(store, slot, w, minuteOf(w), Date.now());
  return only && !before;
}

/** Lives this version can open, newest first. Others stay in the list of saves, with the reason, but cannot be loaded. */
export const openable = (): SaveMeta[] => listSlots(store).filter((m) => slotState(store, m.slot) === "acilir" && !sealed(m.slot)).sort((a, b) => b.savedAt - a.savedAt);
/** The slots that hold something damaged. */
export const damaged = (): SaveMeta[] => listSlots(store).filter((m) => slotState(store, m.slot) === "bozuk");
/** The life a new one would write over, when there is no empty slot left to move it to. */
export function atStake(): SaveMeta | null {
  if (slotState(store, "auto") !== "acilir" || SLOTS.slice(1).some((s) => slotState(store, s) === "bos" || store.getItem(`tariklab.social-engine.${s}`) === store.getItem("tariklab.social-engine.auto"))) return null;
  try {
    if (readSlot(store, "auto")!.over) return null;
  } catch {
    return null;
  }
  return listSlots(store).find((m) => m.slot === "auto") ?? null;
}

// ---- a life in a file ----
export function toFile(w: World): string {
  const name = `daramcik-${asFile(w.player.name)}-${dayOf(minuteOf(w)) - (w.player.done.miras ?? dayOf(START_MIN)) + 1}-gun.json`,
    url = URL.createObjectURL(new Blob([encodeSave(w)], { type: "application/json" })),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return name;
}
/** Ask for a file and open the life in it. The life is let run for an hour on the side first: a file that would stop the
 * street is turned away at the door. */
export function fromFile(open: (w: World) => void, refuse: (why: string) => void): void {
  const box = document.createElement("input");
  box.type = "file";
  box.accept = ".json,application/json";
  box.hidden = true;
  box.id = "life-file";
  document.getElementById(box.id)?.remove();
  document.body.append(box);
  box.onchange = async () => {
    const f = box.files?.[0];
    box.remove();
    if (!f) return;
    try {
      const text = await f.text(),
        trial = decodeFile(text);
      try {
        for (let i = 0; i < 1200; i++) step(trial);
      } catch {
        throw new Error("Bu dosyadaki hayat yürümüyor; dosya eksik ya da elle değiştirilmiş.");
      }
      open(decodeFile(text));
    } catch (err) {
      refuse(err instanceof Error ? err.message : "Dosya açılamadı.");
    }
  };
  box.click();
}

// ---- a life that has ended --------------------------------------------------------------------------------------------------------------
/** Which lives have come to their end, and when: whoever had it by then, by the street it was lived in and how many had the keys before. */
type Shut = { seed: number; gen: number; m: number };
const SHUT = "tariklab.social-engine.bitti";
const shutList = (): Shut[] => {
  try {
    const l = JSON.parse(store.getItem(SHUT) ?? "[]") as Shut[];
    return Array.isArray(l) ? l.filter((q) => q && Number.isFinite(q.seed) && Number.isFinite(q.m)) : [];
  } catch {
    return [];
  }
};
export function seal(w: World): void {
  const one = { seed: w.seed, gen: w.nesil?.length ?? 0, m: minuteOf(w) },
    l = shutList().filter((q) => q.seed !== one.seed || q.gen !== one.gen);
  store.setItem(SHUT, JSON.stringify([...l, one].slice(-40)));
}
/** Whether what lies in a slot is an earlier hour of a life that has ended since: the minute it ended, or nought. Nothing is thrown away; it is
 *  only not opened from here. */
export function sealed(slot: string): number {
  const l = shutList();
  if (!l.length || slotState(store, slot) !== "acilir") return 0;
  try {
    const w = readSlot(store, slot)!,
      q = l.find((x) => x.seed === w.seed && x.gen === (w.nesil?.length ?? 0));
    return q && !w.over && minuteOf(w) <= q.m ? q.m : 0;
  } catch {
    return 0;
  }
}
