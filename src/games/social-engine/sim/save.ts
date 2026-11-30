import type { World } from "../core/types.ts";
import { hashStr } from "../core/rng.ts";
import { SAVE_VERSION, makeNpc } from "./create.ts";
import { minuteOf } from "../core/time.ts";
import { createMarket } from "./market.ts";
import { emptyFin } from "./finance.ts";
import { emptyBody, emptyLaw } from "./vice.ts";
import { emptyLove } from "./life.ts";
import { PEOPLE, RENT } from "../world/people.ts";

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
  if (outer.v !== 3 && outer.v !== 4 && outer.v !== 5 && outer.v !== 6 && outer.v !== 7 && outer.v !== SAVE_VERSION) throw new Error("Kayıt başka bir sürüme ait.");
  if (hashStr(outer.body) !== outer.sum) throw new Error("Kayıt bozulmuş.");
  const w = JSON.parse(outer.body) as World;
  if (outer.v === 3) {
    // version 3 had no bank and no markets: the life carries on with an empty account and
    // a board that opens at its April 2017 levels
    w.eco = createMarket();
    w.player.fin = emptyFin();
  }
  if (outer.v === 3 || outer.v === 4) {
    // before version 5 nobody carried anything, drank anything or had a record
    Object.assign(w.player, { inv: {}, body: emptyBody(), law: emptyLaw(), bets: [], bj: null, poker: null, held: null });
    w.over = null;
  }
  if (outer.v !== SAVE_VERSION) {
    // before version 7 the law kept a record but no file: no heat, no charges, no court
    w.player.law = { ...emptyLaw(), ...w.player.law };
  }
  // before version 8 there was no Değirmenaltı: its people move in overnight
  for (const d of PEOPLE)
    if (!w.npcs.some((n) => n.id === d.id)) {
      const n = makeNpc(w, d);
      n.act = { type: "sleep", until: minuteOf(w) + 1 };
      w.npcs.push(n);
    }
  if (outer.v !== SAVE_VERSION && outer.v !== 6 && outer.v !== 7) {
    // before version 6: one rented flat, no property, no marriage, no business
    Object.assign(w.player, { home: { kind: "kira", tier: 1, rent: RENT, prop: null }, props: [], love: emptyLove(), biz: null });
    w.player.stats.maneviyat = 30;
    w.player.fin.mortgage = null;
    w.eco.emlak = 1;
  }
  w.v = SAVE_VERSION;
  return w;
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
