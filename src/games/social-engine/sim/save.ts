import { fitNpc } from "./people/npc.ts";
import { emptyCareer, emptyCrew, emptyElden, emptyFree, emptyRoutine, emptyService, rivalsAtStart, schoolingOf, turfAtStart } from "./bare.ts";
import { emptyTalk } from "./people/gossip.ts";
import { moveIn } from "./work/shop.ts";
import { settleIn } from "./money/estate.ts";
import { SALES } from "./family/life.ts";
import { afterMap, yerles } from "./yer.ts";
import { restoreStreet } from "./save-map.ts";
import { giveAims } from "./people/aims.ts";
import type { World } from "../core/types.ts";
import { hashStr } from "../core/rng.ts";
import { START_MIN, TPM, dateOf, minuteOf } from "../core/time.ts";
import { SAVE_VERSION, makeNpc } from "./create.ts";
import { EDEBIYAT, PEOPLE } from "../world/people.ts";
import { fitPhone } from "./phone.ts";
import { streetAtStart } from "./street/wheels.ts";
import { emptyHouse } from "./family/house.ts";
import { emptyCloset } from "./body/wear.ts";
import { settleKids } from "./family/child.ts";

// A save is the whole world as JSON plus a checksum. Old SOCIAL ENGINE saves are a
// different game and are deliberately not readable here.
export function encodeSave(w: World): string {
  const body = JSON.stringify(w);
  return JSON.stringify({ game: "social-engine", v: SAVE_VERSION, sum: hashStr(body), body });
}

type Envelope = { game: string; v: number; sum: number; body: string };
function envelope(text: string): Envelope {
  let outer: Envelope;
  try {
    outer = JSON.parse(text);
  } catch {
    throw new Error("Kayıt okunamadı.");
  }
  if (!outer || (outer.game !== "social-engine" && outer.game !== "social-engine-next") || typeof outer.body !== "string") throw new Error("Bu kayıt bu oyuna ait değil.");
  return outer;
}
function bodyOf(outer: Envelope): World {
  if (hashStr(outer.body) !== outer.sum) throw new Error("Kayıt bozulmuş.");
  let w: World;
  try {
    w = JSON.parse(outer.body);
  } catch {
    throw new Error("Kayıt bozulmuş.");
  }
  if (!Number.isFinite(w?.tick) || !Number.isFinite(w.seed) || typeof w.player?.name !== "string" || !Array.isArray(w.npcs)) throw new Error("Kayıt eksik.");
  return w;
}

function savedWorld(text: string): World {
  const outer = envelope(text);
  // Versions 1 and 2 were priced in 2026 lira on an undated calendar; the game now runs on
  // the 2017 calendar and its prices, and a life cannot be carried across that change.
  if (outer.v === 1 || outer.v === 2) throw new Error("Bu kayıt Türkiye 2017 güncellemesinden öncesine ait. Yeni bir hayat başlat.");
  // Version 9 made the player a role-playing character (attributes, traits, level, skills, a bag with a
  // limit). The owner chose a clean start: older lives are not carried over.
  if (typeof outer.v === "number" && outer.v < 9) throw new Error(OLD_SAVE);
  if (!OPENS.includes(outer.v ?? 0)) throw new Error("Kayıt başka bir sürüme ait.");
  const w = bodyOf(outer);
  if (outer.v === 9) {
    // version 10 brought the stories: six people move into Daramcık and every life starts with none told
    w.player.story = {};
    w.player.dice = {};
    w.fight = null;
    for (const d of PEOPLE) if (!EDEBIYAT.includes(d.id) && !w.npcs.some((n) => n.id === d.id)) {
      const n = makeNpc(w, d);
      w.npcs.push(n);
      for (const o of w.npcs) if (o !== n) o.rel[n.id] ??= 0;
    }
  }
  return w;
}
export function decodeSave(text: string): World {
  return bringForward(savedWorld(text));
}
/** The versions this one can open: 9 (before the stories), 10 (before the telephone) and its own. */
const OPENS = [9, 10, 11];
/** Hand an older life whatever came after it was saved. Looks at what is missing rather than at the number, so a life
 * saved between two updates of the same version is completed too. */
export function bringForward(w: World): World {
  const p = w.player;
  const ready = yerles(w, true);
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
  p.routine ??= emptyRoutine();
  if (p.love?.kids.some((k) => !k.look)) settleKids(w);
  p.career ??= emptyCareer(); // out of work, with nothing paid in
  p.school ??= schoolingOf(p.bio.origin); // what they came with
  p.service ??= emptyService(); // nobody is called before they have said whether they are a man or a woman (ui/app.ts)
  w.turf ??= turfAtStart();
  w.rivals ??= rivalsAtStart();
  w.talk ??= emptyTalk();
  giveAims(w);
  w.npcs = w.npcs.map(fitNpc);
  // whoever has come behind somebody's bell since used to lose that on the way to the disk: the name still tells it, and the street's own book says when
  for (const n of w.npcs) if (n.gen === undefined && PEOPLE.some((d) => d.id === n.id && d.name !== n.name)) {
    const came = (w.folk?.log ?? []).filter((q) => q.k === "yeni" && q.a === n.id);
    n.gen = Math.max(1, came.length);
    n.since = dateOf(came.at(-1)?.m ?? minuteOf(w)).y;
    n.kin = "";
  }
  p.shop ??= null;
  p.free ??= emptyFree();
  moveIn(w);
  for (const q of p.props) q.label = SALES[q.id]?.label ?? q.label; // every deed has a door now, and the door a name
  settleIn(w);
  delete w.player.brake;
  w.v = SAVE_VERSION;
  if (ready) restoreStreet(w);
  else afterMap.set(w, restoreStreet);
  return w;
}
export const OLD_SAVE = "Bu kayıt karakter güncellemesinden önceki bir hayata ait; o hayat bu sürümde açılmaz. Yeni bir hayat başlat.";

/** What a slot holds: a life that opens, one from before a change it cannot cross, one from a later game than this,
 * one that was damaged on the way to the disk, or nothing. */
export type SlotState = "acilir" | "eski" | "yeni" | "bozuk" | "bos";
type Preview = { name: string; minute: number; seed: number; gen: number; over: boolean };
function inspect(text: string | null): { state: SlotState; life?: Preview } {
  if (!text) return { state: "bos" };
  let state: SlotState = "bozuk";
  try {
    const q = envelope(text);
    if (typeof q.v === "number" && q.v < OPENS[0]) state = "eski";
    if (typeof q.v === "number" && q.v > SAVE_VERSION) state = "yeni";
    const life = preview(bodyOf(q));
    return { state: OPENS.includes(q.v) ? "acilir" : state, life };
  } catch {
    return { state };
  }
}
export function slotState(store: Storage, slot: string): SlotState {
  return inspect(store.getItem(KEY + slot)).state;
}
/** Whether a stored slot holds a life this version can open. */
export const slotOk = (store: Storage, slot: string): boolean => slotState(store, slot) === "acilir";

export type SaveMeta = { slot: string; name: string; minute: number; savedAt: number };
/** Where lives are put. `setItem` says no by returning false; what cannot be put there can be held while the page is open. */
export type Storage = { getItem(k: string): string | null; setItem(k: string, v: string): boolean | void; removeItem(k: string): void; hold?(k: string, v: string): void; isHeld?(k: string): boolean };

const KEY = "tariklab.social-engine.";
export const SLOTS = ["auto", "1", "2", "3"];

/** Put a life in a slot. False when there was no room for it: then its line in the list is only held as well, so that
 * nobody is shown today's date over last week's life. */
export function writeSlot(store: Storage, slot: string, w: World, minute: number, now: number): boolean {
  const kept = store.setItem(KEY + slot, encodeSave(w)) !== false,
    meta = JSON.stringify({ slot, name: w.player.name, minute, savedAt: now } satisfies SaveMeta);
  if (kept || !store.hold) store.setItem(KEY + slot + ".meta", meta);
  else store.hold(KEY + slot + ".meta", meta);
  return kept;
}
/** A copy that would vanish on closing the tab cannot protect the automatic save. */
export function backedUp(store: Storage): boolean {
  const text = store.getItem(KEY + "auto");
  return !!text && SLOTS.slice(1).some((s) => !store.isHeld?.(KEY + s) && store.getItem(KEY + s) === text);
}
/** Before a new life starts writing over the last one: that one moves to the first empty slot, if there is one. Returns
 * the slot, "" when there was nothing to move, or null when the old life cannot be safely copied. */
export function setAside(store: Storage): string | null {
  const text = store.getItem(KEY + "auto"),
    { state, life } = inspect(text);
  if (state !== "acilir") return state === "bos" || state === "eski" ? "" : null;
  if (!life || !text) return null;
  const free = SLOTS.slice(1).find((s) => !store.getItem(KEY + s));
  if (backedUp(store)) return "";
  if (!free) return life.over ? "" : null; // a life that is over makes way for the next
  if (store.setItem(KEY + free, text) === false) {
    store.removeItem(KEY + free);
    return null;
  }
  if (store.getItem(KEY + free) !== text || store.isHeld?.(KEY + free)) return null;
  const meta = metaOf(store, "auto", life);
  store.setItem(KEY + free + ".meta", JSON.stringify({ ...meta, slot: free }));
  return free;
}

// ---- a life in a file ----
/** A file can come from anybody: nothing in it may be more than plain words and numbers by the time it reaches a page. */
function plain(q: unknown): unknown {
  if (typeof q === "string") {
    let k = 0;
    return q.replace(/[<>"`]/g, (c) => (c === "<" ? "‹" : c === ">" ? "›" : c === "`" ? "’" : k++ % 2 ? "”" : "“"));
  }
  if (Array.isArray(q)) return q.map(plain);
  if (!q || typeof q !== "object") return q;
  return Object.fromEntries(Object.entries(q).filter(([k]) => !/[<>"`]|^(__proto__|constructor|prototype)$/.test(k)).map(([k, v]) => [k, plain(v)]));
}
export function decodeFile(text: string): World {
  if (text.length > 6e6) throw new Error("Bu dosya bir hayat için fazla büyük.");
  return bringForward(plain(savedWorld(text.replace(/^\uFEFF/, "").trim())) as World);
}

export function readSlot(store: Storage, slot: string): World | null {
  const text = store.getItem(KEY + slot);
  return text ? decodeSave(text) : null;
}

/** The title is already visible before the modules that upgrade a life have arrived. Read just the original record. */
export function previewSlot(store: Storage, slot: string): Preview {
  return preview(bodyOf(envelope(store.getItem(KEY + slot)!)));
}
function preview(w: World): Preview {
  // minuteOf also sets the prices for the current life. Browsing a different year must leave them alone.
  return { name: w.player.name, minute: START_MIN + Math.floor(w.tick / TPM), seed: w.seed, gen: w.nesil?.length ?? 0, over: !!w.over };
}

/** Copy working-name saves without deleting the original, even if the browser refuses the copy. */
function savedText(store: Storage, slot: string): string | null {
  const current = store.getItem(KEY + slot);
  if (current) return current;
  try {
    const old = "tariklab.social-engine-next." + slot,
      text = store.getItem(old);
    if (!text) return null;
    const meta = store.getItem(old + ".meta"),
      kept = store.setItem(KEY + slot, text) !== false;
    if (meta && kept) store.setItem(KEY + slot + ".meta", meta);
    else if (meta) store.hold?.(KEY + slot + ".meta", meta);
  } catch {
    /* the life may have been written even if the index was refused */
  }
  return store.getItem(KEY + slot);
}

/** The line a slot has in the list. When the line itself is missing or damaged it is read from the life. */
function metaOf(store: Storage, slot: string, life?: Preview): SaveMeta {
  let index: SaveMeta | null = null;
  try {
    const q = JSON.parse(store.getItem(KEY + slot + ".meta") ?? "null") as Partial<SaveMeta> | null;
    if (q && typeof q === "object" && typeof q.name === "string" && Number.isFinite(q.minute)) index = { slot, name: q.name, minute: q.minute!, savedAt: Number.isFinite(q.savedAt) ? q.savedAt! : 0 };
  } catch {
    /* damaged: ask the life itself */
  }
  if (!life) return index ?? { slot, name: "", minute: 0, savedAt: 0 };
  // A full store may have accepted the new life but not its longer index.
  const { name, minute } = life;
  return index?.name === name && index.minute === minute ? index : { slot, name, minute, savedAt: 0 };
}

/** One pass over the shelf. The name, state and closing date must all describe the same bytes.
 * Nothing is kept between passes: another tab may have changed a slot in the meantime. */
export function inspectSlots(store: Storage): { meta: SaveMeta; state: SlotState; life?: Preview }[] {
  return SLOTS.flatMap((slot) => {
    const { state, life } = inspect(savedText(store, slot));
    return state === "bos" ? [] : [{ meta: metaOf(store, slot, life), state, life }];
  });
}
export function listSlots(store: Storage): SaveMeta[] {
  return inspectSlots(store).map((q) => q.meta);
}
