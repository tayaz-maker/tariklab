// Where lives are kept: the browser's own store, which may be closed, full or cleared behind the player's back, and a
// file, which is the player's own and opens on any other device.
import type { World } from "../core/types.ts";
import { asFile } from "../core/name.ts";
import { START_MIN, dayOf, minuteOf } from "../core/time.ts";
import { SLOTS, backedUp, decodeFile, encodeSave, inspectSlots, listSlots, previewSlot, setAside, slotState, writeSlot, type SaveMeta, type Storage } from "../sim/save.ts";
import { step } from "../sim/engine.ts";

/** What the browser would not take is held here for as long as the page is open, and is newer than anything it has. */
const held = new Map<string, string>(),
  AUTO = "tariklab.social-engine.auto";
function onDisk(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
let expected: string | null = null;

export const store: Storage = {
  getItem(k) {
    if (!held.has(k) || ((k === AUTO || k === AUTO + ".meta") && otherTab())) return onDisk(k);
    return held.get(k)!;
  },
  isHeld: (k) => held.has(k),
  setItem(k, v) {
    try {
      localStorage.setItem(k, v);
      if (k === AUTO) expected = v;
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

const NO_ROOM = "Tarayıcı kayıt tutamıyor: deposu dolu ya da kapalı. Hayatın yalnız bu sayfada duruyor; Kayıtlar'dan dosyaya al ki kaybolmasın.";
const OTHER_TAB = "Başka sekme otomatik kaydı değiştirdi. Bu sekmede otomatik kayıt durdu. İlerlemeni saklamak için başka bir yere kaydet ya da dosyaya al.";
let only = false, stale = false;
export const saveWarning = (): string => stale ? OTHER_TAB : only ? NO_ROOM : "";
/** Only opening a life deliberately authorises replacing the automatic slot again. */
export function trackSave(): void {
  if (stale) {
    held.delete(AUTO);
    held.delete(AUTO + ".meta");
  }
  expected = onDisk(AUTO);
  stale = false;
  only = held.has(AUTO);
}
/** Compare the actual bytes. The same minute and seed can hold different decisions in two tabs. */
function otherTab(): boolean {
  const current = onDisk(AUTO);
  if (current !== null && current !== expected) stale = true;
  return stale;
}
/** A waiting title can continue now. A running life gets the warning before its next automatic save. */
export function watchSaves(current: () => World | null, refresh: () => void): void {
  window.addEventListener("storage", ({ key }) => {
    if (key !== AUTO) return;
    const w = current();
    if (!w) return refresh();
    if (!stale && otherTab()) w.toast = { text: OTHER_TAB, tick: w.tick };
  });
}
export function keep(w: World, slot = "auto"): boolean {
  const before = saveWarning(),
    kept = (slot !== "auto" || !otherTab()) && writeSlot(store, slot, w, minuteOf(w), Date.now());
  only = !kept || held.has(AUTO);
  const text = saveWarning();
  if (text && text !== before) w.toast = { text, tick: w.tick };
  return kept;
}
/** A refused backup is just as important as a shelf with all three slots taken. */
export function savePrevious(): string | null {
  const moved = setAside(store);
  if (moved !== null) return moved;
  return window.confirm("Otomatik kaydını başka bir yere alamadık. Devam edersen önceki hayatının üstüne yazılabilir. Devam etmek istiyor musun?") ? "" : null;
}
export function canLeave(w: World): boolean {
  keep(w);
  return !stale || window.confirm(OTHER_TAB + " Yine de çıkmak istiyor musun?");
}

/** Lives this version can open, newest first. Others stay in the list of saves, with the reason, but cannot be loaded. */
export function titleSaves() {
  const closed = shutList(),
    ok: SaveMeta[] = [],
    torn: SaveMeta[] = [];
  let old = 0;
  for (const { meta, state, life } of inspectSlots(store)) {
    if (state === "bozuk") torn.push(meta);
    else if (state === "acilir" && life && !shutAt(life, closed)) ok.push(meta);
    else old++;
  }
  return { ok: ok.sort((a, b) => b.savedAt - a.savedAt), torn, old };
}
export const openable = (): SaveMeta[] => titleSaves().ok;
/** The life a new one would write over, when there is no empty slot left to move it to. */
export function atStake(): SaveMeta | null {
  if (slotState(store, "auto") !== "acilir" || backedUp(store) || SLOTS.slice(1).some((s) => slotState(store, s) === "bos")) return null;
  try {
    if (previewSlot(store, "auto").over) return null;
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
  if (otherTab()) return; // this tab no longer owns the saved life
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
    return shutAt(previewSlot(store, slot), l);
  } catch {
    return 0;
  }
}
function shutAt(w: ReturnType<typeof previewSlot>, l: Shut[]): number {
  const q = l.find((x) => x.seed === w.seed && x.gen === w.gen);
  return q && !w.over && w.minute <= q.m ? q.m : 0;
}
