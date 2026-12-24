// Boardworld ile Daramcık paketi arasındaki bağ. Paket durumu s.daramcik altında yaşar ve
// oyuncu mahalle/gece katmanına ilk kez dokunduğunda açılır; dokunmayan bir kayıt Gold
// davranışını birebir korur (RNG tüketilmez, ihtiyaçlar ve takvim aynı işler).
import {
  DAY, HELD_TEXT, coldNight, createPack, elapse, findAction, isHeld, packMenu, packTry, validatePack,
} from "./daramcik-pack.mjs";
import { HOMES, NPCS } from "./content.mjs";
import { ITEMS, LINES, RESIDENTS } from "./daramcik-lines.mjs";

const NEIGHBOURHOOD = { RESIDENTS, ITEMS, LINES };

const WHOLE = new Intl.NumberFormat("tr-TR");
const START = Date.UTC(2026, 8, 7);
const STOVE_HOMES = new Set(["room"]);
const lookupHome = (s) => HOMES.find((h) => h.id === s.housing.id);

function ageOf(s, api) {
  const family = s.expansion?.family;
  const person = family?.people?.find((p) => p.id === s.expansion.playerId);
  if (!person || !Number.isFinite(person.born)) return 25;
  return Math.floor((api.dayOf(s) - person.born) / 30);
}

/** Paketin beklediği arabirim: zaman, para, beden, kalabalık, ev. */
export function boardHost(s, api, { view = false } = {}) {
  const dayIndex = () => Math.floor(s.time / DAY);
  const atHome = () => {
    const home = lookupHome(s);
    return Boolean(home) && api.playerPresent(s, home.district);
  };
  const rand = () => {
    if (view) return 0.5;
    s.rng = (Math.imul(s.rng, 1664525) + 1013904223) >>> 0;
    return s.rng / 4294967296;
  };
  const change = (key, d) => {
    if (!view && Number.isFinite(d) && d) api.change(s, { [key]: d });
  };
  return {
    timeless: false,
    now: () => s.time,
    tod: () => s.time % DAY,
    dow: () => dayIndex() % 7,
    date: () => {
      const d = new Date(START + dayIndex() * 86400000);
      return { y: d.getUTCFullYear(), mo: d.getUTCMonth() + 1, d: d.getUTCDate() };
    },
    rand,
    px: (base) => Math.max(1, Math.round(base * 15 * (s.world?.priceIndex || 1))),
    fmt: (n) => `${WHOLE.format(Math.round(n))} TL`,
    cash: () => s.cash,
    pay: (n, label) => {
      n = Math.max(0, Math.round(n));
      if (view || n > s.cash) return false;
      api.spend(s, n, label, "cash");
      return true;
    },
    gain: (n, label) => {
      n = Math.max(0, Math.round(n));
      if (!view && n) api.receive(s, n, label, "cash");
    },
    mood: (d) => change("stress", -d),
    health: (d) => change("health", d),
    energy: (d) => change("energy", d),
    appetite: (d) => change("hunger", -d),
    healthValue: () => s.player.health,
    energyValue: () => s.player.energy,
    age: () => ageOf(s, api),
    lover: () => NPCS.find((n) => n.id === s.flags?.partner)?.name ?? "",
    loverHears: () => {
      const known = !view && s.npcs?.[s.flags?.partner];
      if (known) known.trust = Math.max(0, known.trust - 5);
    },
    hold: () => {},
    die: (text) => {
      if (view) return;
      if (s.expansion && api.playerDeath) api.playerDeath(s, text);
      else {
        s.player.health = 1;
        s.daramcik.held = { why: "hastane", until: s.time + 5 * DAY };
      }
    },
    news: (text) => {
      if (!view) api.news(s, text);
    },
    crowd: () => {
      const t = s.time % DAY;
      const base = t >= 480 && t < 1200 ? 3 : t >= 1200 || t < 60 ? 2 : 0;
      return base + Math.floor(rand() * 3);
    },
    patrol: () => rand() < (s.time % DAY >= 1320 || s.time % DAY < 360 ? 0.12 : 0.08),
    outdoors: () => !atHome(),
    atHome,
    stove: () => STOVE_HOMES.has(s.housing.id),
    snowy: () => {
      const mo = new Date(START + dayIndex() * 86400000).getUTCMonth() + 1;
      return (mo === 12 || mo <= 2) && s.world?.weather === "Yağmurlu";
    },
    investments: true,
    lines: NEIGHBOURHOOD,
    playerName: () => s.player.name,
  };
}

const viewPack = (s) => s.daramcik ?? createPack();

// Aynı oyun anı için menü bir kez kurulur; motor eylem nesnelerini değiştirdiği için
// eylemler her çağrıda yeniden üretilir.
const menuCache = new WeakMap();
function menuOf(s, api) {
  const key = `${s.time}|${s.revision}|${s.cash}|${s.location}|${s.housing.id}|${s.player.health}|${s.player.energy}`;
  const hit = menuCache.get(s);
  if (hit?.key === key && hit.pack === s.daramcik) return hit.sections;
  const host = boardHost(s, api, { view: true });
  const sections = packMenu(viewPack(s), host);
  // Basılabilen her düğme bir iş yapar: geri çevrilecek olan (parası yetmeyen, kapıdan dönecek olan) baştan
  // kapalıdır ve cevabını üstünde taşır. Kopya üstünde, yalnız bakan arabirimle denenir; oyunda iz bırakmaz.
  const pack = JSON.stringify({ ...viewPack(s), last: viewPack(s).last || s.time });
  let copy = null;
  const bets = new Map(); // at ve rulette cevabı yalnız konan para değiştirir: her basamak bir kez sorulur
  for (const section of sections)
    for (const a of section.actions) {
      if (a.off) continue;
      const bet = /^(at|rulet):.*:(\d+)$/.exec(a.id), known = bet && `${bet[1]}:${bet[2]}`;
      if (bets.has(known)) {
        if (bets.get(known)) a.off = bets.get(known);
        continue;
      }
      const { message, refused } = packTry((copy ??= JSON.parse(pack)), host, a.id, pack);
      if (refused) a.off = message;
      else copy = null; // denenen iş kopyayı değiştirmiş olabilir
      if (known) bets.set(known, refused ? message : "");
    }
  menuCache.set(s, { key, pack: s.daramcik, sections });
  return sections;
}

/** Paket menüsünü Boardworld eylemlerine çevirir (kategori: daramcik). */
export function daramcikActions(s, api) {
  if (s.version < 3) return [];
  const actions = [];
  for (const section of menuOf(s, api)) {
    for (const a of section.actions) {
      actions.push({
        id: `daramcik:${a.id}`,
        label: `${section.title} · ${a.label}`,
        description: a.note || section.note || section.sub,
        category: "daramcik",
        section: section.id,
        minutes: Math.max(0, Math.min(2 * DAY, Math.round(a.minutes || 0))),
        cost: 0,
        disabled: Boolean(a.off),
        reason: a.off || "",
        run: (next) => {
          next.daramcik ??= createPack();
          next.daramcik.last ||= next.time;
          const { message, refused } = packTry(next.daramcik, boardHost(next, api), a.id);
          if (refused) next._refused = true;
          return message;
        },
      });
    }
  }
  return actions;
}

/** İçerideyken (hastane, nezaret, tutukluluk, cezaevi) yalnız beklemek ve olay kartları kalır. */
export function adaptDaramcikActions(s, actions) {
  if (!s.daramcik || !isHeld(s.daramcik, s.time)) return actions;
  const reason = HELD_TEXT[s.daramcik.held.why] || "İçeridesin.";
  for (const a of actions) {
    if (a.id.startsWith("daramcik:") || a.category === "event") continue;
    a.disabled = true;
    a.reason = reason;
  }
  return actions;
}

/** Zaman geçtikçe beden, hukuk, kış, ganyan ve piyasa işler. */
export function tickDaramcik(s, api, from, to) {
  const pk = s.daramcik;
  if (!pk || !(to > from)) return;
  const h = boardHost(s, api);
  const notes = elapse(pk, h, from, to);
  for (const text of notes) api.log(s, text);
  // İçeride yemek ve yatak verilir; açlıktan ölünmez.
  if (isHeld(pk, to)) {
    if (s.player.hunger < 55) s.player.hunger = 55;
    if (s.player.energy < 35) s.player.energy = 35;
  }
}

/** Bazı Gold eylemlerinin mahalle karşılığı: evde uyumak kışın sobayı sınar. */
export function afterDaramcikAction(s, api, id) {
  const pk = s.daramcik;
  if (!pk || id !== "sleep") return "";
  const text = coldNight(pk, boardHost(s, api));
  if (text) api.log(s, text);
  return text;
}

export function validateDaramcik(s) {
  return s.daramcik === undefined || (validatePack(s.daramcik) && s.daramcik.last <= s.time);
}

export function daramcikView(s, api) {
  const pk = viewPack(s);
  return { sections: packMenu(pk, boardHost(s, api, { view: true })), feed: pk.feed.slice(-8), started: Boolean(s.daramcik) };
}

export { findAction };
