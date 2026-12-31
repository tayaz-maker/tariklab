import { burasi, disarida, evSemti, evdenUzak, ulkesi } from "../yer.ts";
import { cayYeri } from "../people/yerel.ts";
import { tarifler, ucakKapisi } from "../street/isaret.ts";
import { kayitOf } from "../../world/areas/index.ts";
import type { Npc, World } from "../../core/types.ts";
import { tl } from "../../core/money.ts";
import { clockText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { BUILDINGS, FIRST, SERVICES, SPOTS, buildingById, homeOfTier, homeSpots, isHere, isOpenAt, venueAt } from "../../world/district.ts";
import { ITEMS } from "../../world/people.ts";
import { ROOMS } from "../../world/work/shops.ts";
import { goalMet, hedefler, nextGoal, type Goal } from "./goals.ts";
import { moving, visible } from "../people/npc.ts";
import { openingLead } from "./opening.ts";
import { BUCKET, atWork, evSahibi, dative, homeId, priceFor, tillOf, wantsRunner } from "../player.ts";
import { groceryPrice } from "../street/selvili.ts";
import { dueScene } from "../people/story.ts";
import { workStop } from "../work/career.ts";
import { NUMBER_AT, canDo, hasNumber, phoneLead, rentPlan } from "../phone.ts";
import { crewLead } from "../crime/crew.ts";
import { eldenLead } from "../money/trade.ts";
import { tramRuns } from "../street/tram.ts";
import { acikana } from "../street/karin.ts";
import { allHere } from "../../core/late.ts";

// What to do next, and where. The goals say it in words; this says it as a place on the ground, a neighbour to walk up
// to or a counter to open, so that the interface can point at it: a ring and a trail on the street, an arrow at the edge
// of the screen, a mark on both maps. Nothing here changes the world: it only reads it.

export type Lead = {
  id: string;
  /** The heading and the line of the goal card. */
  chapter: string;
  text: string;
  /** Where to go; missing when there is nowhere to be sent just now. */
  at?: [number, number];
  /** The exact service to open at an interchange. */
  sayfa?: string;
  /** Not a place but a page of the telephone. */
  app?: string;
  /** And which of its pages. */
  tab?: string;
  /** The neighbour to talk to there, or the counter to open. */
  npc?: string;
  svc?: string;
  /** Beginnings of the conversation options that move it on. */
  opts?: string[];
};

type Place = Pick<Lead, "at" | "npc" | "svc" | "opts" | "app" | "tab" | "sayfa"> & { text?: string };
const far = (w: World, x: number, y: number): number => Math.abs(x - w.player.x) + Math.abs(y - w.player.y);
/** The nearest neighbour out and about whom `fit` accepts. */
function nearest(w: World, fit: (n: Npc) => boolean, opts: string[] = []): Place | null {
  let best: Npc | null = null,
    bd = 1e9;
  for (const n of w.npcs) {
    if (!visible(n) || !fit(n)) continue;
    // somebody standing still is easier to walk up to than somebody on their way
    const d = far(w, n.x, n.y) + (moving(n) ? 12 : 0);
    if (d < bd) {
      bd = d;
      best = n;
    }
  }
  return best && { at: [best.x, best.y], npc: best.id, opts };
}
const spot = (w: World, type: string): Place | null => {
  let best: Place | null = null,
    bd = 1e9;
  for (const id in SPOTS) {
    const s = SPOTS[id];
    if (s.t !== type || w.spots[id]) continue;
    const d = far(w, s.x, s.y);
    if (d < bd) {
      bd = d;
      best = { at: [s.x, s.y] };
    }
  }
  return best;
};
const counter = (w: World, id: string): Place => {
  const s = SERVICES.filter((q) => q.id === id).sort((a, b) => far(w, a.x, a.y) - far(w, b.x, b.y))[0];
  return s ? { at: [s.x, s.y], svc: id } : {};
};
const at = (id: string): Place => ({ at: [SPOTS[id].x, SPOTS[id].y] });
/** Whoever is at a counter now with something the purse can pay for that does `what` ("ate", "tea"). */
const seller = (w: World, what: string): Place | null => {
  const m = minuteOf(w),
    wares = (n: Npc): string[] => (atWork(n) ? (n.job?.sells ?? []).filter((i) => ITEMS[i].done === what && (!ITEMS[i].cold || dayOf(m) > 170) && priceFor(n, i, w.player, w) <= w.player.money) : []),
    found = nearest(w, (n) => wares(n).length > 0);
  if (!found) return null;
  const n = w.npcs.find((q) => q.id === found.npc)!;
  // the most filling of what they have
  const dish = wares(n).sort((a, b) => ITEMS[a].hunger - ITEMS[b].hunger)[0];
  return { ...found, opts: [`buy:${dish}`] };
};
const isNight = (w: World): boolean => {
  const t = todOf(minuteOf(w));
  return t >= hm(20) || t < hm(5);
};
const jobs = (w: World): Place | null => (w.player.errand || !wantsRunner(w) ? null : nearest(w, (n) => atWork(n) && !!wantsRunner(w, n), ["job"]));
/** Whoever has something to tell; if none of them is out just now, the nearest door one of them is behind. */
const scene = (w: World): Place | null => {
  const out = nearest(w, (n) => !!dueScene(w, n), ["story:"]);
  if (out) return out;
  let best: Place | null = null,
    bd = 1e9;
  for (const n of w.npcs) {
    const b = n.hidden && dueScene(w, n) ? buildingById(n.hidden) : undefined,
      d = b?.door ?? null,
      to: [number, number] | null = d ? [d.out[0] + 0.5, d.out[1] + 0.5] : b?.res ? [b.res[0] + 0.5, b.res[1] + 0.5] : null;
    if (to && far(w, to[0], to[1]) < bd) {
      bd = far(w, to[0], to[1]);
      best = { at: to };
    }
  }
  return best;
};
/** Someone met but not yet a friend, and not already spoken to today. */
const friend = (w: World): Place | null => {
  const day = dayOf(minuteOf(w));
  return nearest(w, (n) => !!w.player.met[n.id] && (n.rel.player ?? 0) < 20 && w.player.met[n.id].small !== day, ["dice:gonul", "treat", "small"]) ?? nearest(w, (n) => !w.player.met[n.id]);
};
const stranger = (w: World): Place | null => nearest(w, (n) => !w.player.met[n.id]);
function rent(w: World): Place | null {
  const p = w.player;
  if (!p.rent.owed) return null;
  const { month, deposit, missing } = rentPlan(p);
  if (p.fin.bank >= month) return { app: "banka", text: `Bankam › Kirayı gönder · ${tl(month)}` };
  if (p.money >= month) {
    const owner = evSahibi(w),
      hand = nearest(w, (n) => n.id === owner && isHere(n), ["rent"]);
    if (hand) return { ...hand, text: `Kirayı elden öde · ${tl(month)}` };
    if (missing) return { app: "kisi", tab: owner, text: `Ev sahibine elden öde · ${tl(month)}` };
  }
  if (!missing) {
    const atm = counter(w, "atm");
    return atm.at && isHere({ x: atm.at[0] }) ? { ...atm, text: `Kira için ATM'ye ${tl(deposit)} yatır` } : { app: "banka", text: "Kira için en yakın ATM'ye bak" };
  }
  const short = `Kiraya ${tl(missing)} eksik`,
    task = jobs(w);
  if (task) return { ...task, text: `${short}. Esnafa iş sor` };
  const daily = p.phone.offers.some((g) => g.kind !== "gece" && g.until > minuteOf(w) && !canDo(w, g));
  return { app: "is", tab: daily ? "" : p.career.job ? "evden" : "kadro", text: `${short}. İş Kapısı'na bak` };
}

/** Where each goal is to be had. A goal that is only a matter of time, or of many small things, has no place. */
const WHERE: Record<string, (w: World) => Place | null> = {
  out: (w) => {
    const [x, y] = buildingById(homeId(w)).door!.out;
    return { at: [x + 0.5, y + 0.5] };
  },
  met: stranger,
  known: stranger,
  tea: (w) => seller(w, "tea"),
  ate: (w) => seller(w, "ate"),
  errand: jobs,
  errands: jobs,
  fish: (w) => {
    const p = w.player,
      full = p.fish >= Math.min(5, BUCKET),
      kaptan = nearest(w, (n) => atWork(n) && tillOf(n) === "balik", ["sell"]);
    if (!p.fish && disarida(w) && !Object.values(SPOTS).some((s) => s.t === "fish" && isHere(s))) {
      return { at: [-1, -1], text: "Daramcık’a git, Rıhtım’da olta at" };
    }
    if (p.fish && !kaptan && disarida(w)) return { at: [-1, -1] }; // (nobody buys any here: the way to Daramcık)
    if (p.fish && (full || !p.seat) && kaptan) return { ...kaptan, text: "Kovandaki balıkları Kaptan'ın tezgâhında sat" };
    if (full && !p.seat) {
      const shift = w.npcs.find((n) => n.job?.spot === "w.balik")?.job;
      if (shift) return { ...at("c.balik"), text: `Balıkları Kaptan'a sat · Rıhtım ${clockText(shift.start)}–${clockText(shift.end)}` };
    }
    if (p.seat && SPOTS[p.seat].t === "fish") return {}; // at the rail already: wait for a bite
    // Kaptan's tea break is no reason to send anybody away from the water: he is back before the bucket is full
    return kaptan || (!full && todOf(minuteOf(w)) >= hm(6) && todOf(minuteOf(w)) < hm(16)) ? spot(w, "fish") : null;
  },
  treat: (w) => nearest(w, (n) => n.act.type === "tea" && !moving(n) && w.player.met[n.id]?.treat !== dayOf(minuteOf(w)), ["treat"]),
  slept: (w) => (isNight(w) ? at(homeSpots(homeId(w)).bed) : null),
  tram: (w) => (tramRuns(minuteOf(w)) ? counter(w, "tramvay") : null),
  friends: friend,
  friends8: friend,
  number: (w) => nearest(w, (n) => !hasNumber(w, n.id) && (n.rel.player ?? 0) >= NUMBER_AT, ["numara"]) ?? friend(w),
  gig: () => ({ app: "is" }),
  elden: () => ({ app: "elden" }),
  nest: () => ({ app: "esya" }),
  // somebody who has something on their mind, and would say so
  wish: (w) => nearest(w, (n) => n.aim?.st === "yolda" && (n.rel.player ?? 0) >= 10 && !(n.aim.spoke === 1), ["dert:"]) ?? friend(w),
  guest: () => ({ app: "rehber" }),
  drive: (w) => counter(w, "kiralik"),
  rent,
  rents: rent,
  story: scene,
  storyEnd: scene,
  kadro: () => ({ app: "is", tab: "kadro" }),
  bank: (w) => (w.player.money > 100 ? counter(w, "atm") : null),
  cook: (w) => ((w.player.inv.erzak ?? 0) > 0 ? at(homeSpots(homeId(w)).cook) : nearest(w, (n) => atWork(n) && groceryPrice(n) > 0, ["erzak"])),
  // the nearest of the rooms that stand empty
  biz: (w) => {
    const [id, x, y] = ROOMS.map((r): [string, number, number] => [r.id, ...buildingById(r.id).door!.out]).sort((a, b) => far(w, a[1], a[2]) - far(w, b[1], b[2]))[0];
    return { at: [x + 0.5, y + 0.6], svc: `yer:${id}` };
  },
  home: (w) => counter(w, "pasaj"),
  plev: (w) => counter(w, "emlak"),
  pldil: () => ({ app: "lehce" }),
  plpas: (w) => {
    const desk = counter(w, "daire");
    if (desk.at && desk.at[0] >= 0 && ulkesi(burasi(w)) === "pl") return desk;
    const road = firstLeg(w, "srodmiescie");
    return road && { ...road, svc: "daire", text: "Pasaport için Śródmieście’ye git · Yabancılar Dairesi" };
  },
  plucus: (w) => {
    const k = ucakKapisi(w);
    return k && ulkesi(burasi(w)) === "pl" ? { at: [k.x, k.y], svc: "ucak", sayfa: "kapi:ucak:istanbul", text: "İstanbul’a uç · " + k.ad } : null;
  },
  plcay: (w) => {
    if (disarida(w)) return firstLeg(w, FIRST);
    const [x, y] = buildingById("cay").door!.out;
    return nearest(w, (n) => atWork(n) && tillOf(n) === "cay", ["buy:cay"]) ?? { at: [x + 0.5, y + 0.5] };
  },
};

const place = (w: World, g: Goal): Place | null => WHERE[g.id]?.(w) ?? null;

/** The post calls, or whoever hires. */
function workLead(w: World): Lead | null {
  const s = workStop(w);
  return s && { id: "mesai", chapter: `${s.label.startsWith("Görüşme") ? "Görüşme" : /ders|sınav/i.test(s.label) ? "Okul" : /asker/i.test(s.label) ? "Sevk" : "İş"} · ${clockText(s.m)}`, text: `${s.label}: ${s.name}`, at: [s.x, s.y] };
}
/** What to do next: the first morning, then something being carried, then the goals in their order. `held` is the goal the
 *  player is already on the way to: as long as it can be had it stays, so that nobody is sent back and forth. */
export function leadOf(w: World, held = ""): Lead | null {
  const lead = leadAt(w, held);
  if (!lead?.at || !disarida(w) || lead.id === "mesai") return lead;
  const n = lead.npc ? w.npcs.find((q) => q.id === lead.npc) : undefined;
  if (n && visible(n)) return lead;
  if (lead.id === "bulusma" && w.player.phone.meets.some((q) => !q.home && q.x === lead.at![0] && q.y === lead.at![1] && q.place === cayYeri(w).place)) return lead; // (at this quarter's own café)
  const amac = !TELDEN.has(lead.id), evde = amac ? EVDE.has(lead.id) : lead.id === "bulusma" && !!w.player.phone.meets.find((q) => q.m - minuteOf(w) < 60)?.home;
  // what an aim asks for is looked for on the map of this quarter, and what is not on it lies nowhere (world/map.ts: lay)
  if (evde ? !evdenUzak(w) : amac && lead.at[0] >= 0) return lead;
  const nerede = evde ? evSemti(w) : FIRST;
  const chapter = `${lead.chapter} · ${kayitOf(nerede)?.ad ?? "Daramcık"}`;
  const route = firstLeg(w, nerede);
  return route ? { ...lead, chapter, ...route, npc: undefined } : { id: lead.id, chapter, text: lead.text };
}

/** A nearby gate may run the other way. Take the same first leg and transfer page as the map. */
function firstLeg(w: World, to: string): Place | null {
  if (ulkesi(to) !== ulkesi(burasi(w))) return null;
  const trip = tarifler(w).flatMap((city) => city.semtler).find((t) => t.to === to);
  if (!trip) return null;
  const k = trip.yol[0];
  return { at: [k.x, k.y], svc: "kapi", sayfa: trip.sayfa };
}
/** Those that come over the telephone or from a neighbour rather than from the list of aims; and the aims that are met at home. */
const TELDEN = new Set(["baskin", "gig", "bulusma", "elden", "is", "sabah"]), EVDE = new Set(["out", "slept", "cook"]);
function leadAt(w: World, held: string): Lead | null {
  const p = w.player,
    m = minuteOf(w),
    morning = openingLead(w),
    e = p.errand;
  const carry = (): Lead | null => {
    const to = e && w.npcs.find((n) => n.id === e.to);
    return to && visible(to) ? { id: "is", chapter: "Emanet", text: `${e.what.charAt(0).toLocaleUpperCase("tr")}${e.what.slice(1)} ${dative(to.title)} götür`, at: [to.x, to.y], npc: to.id, opts: ["give"] } : null;
  };
  // an errand about to run out goes before a visit
  if (e && e.due - m < 60) {
    const now = carry();
    if (now) return now;
  }
  // work taken on the telephone, or somebody waiting at a table
  const told = crewLead(w) ?? workLead(w) ?? phoneLead(w) ?? eldenLead(w);
  if (told) return told;
  if (morning) {
    const n = w.npcs.find((q) => q.id === morning.id)!;
    return { id: "sabah", chapter: "İlk gün", text: morning.text, ...(visible(n) ? { at: [n.x, n.y] as [number, number], npc: n.id } : {}), opts: ["give", "story:"] };
  }
  const load = carry();
  if (load) return load;
  const first = nextGoal(w);
  if (!first) return null;
  // a goal that cannot be had just now (the bed at noon, a shut shop) gives way to the next one that can
  const l = hedefler(w),
    from = l.indexOf(first),
    chapter = l.slice(from).filter((g) => g.chapter === first.chapter && !goalMet(w, g)).sort((a, b) => Number(b.id === held) - Number(a.id === held));
  for (const g of chapter) {
    const where = place(w, g);
    if (where) return { id: g.id, chapter: g.chapter, text: g.text(w), ...where };
  }
  return { id: first.id, chapter: first.chapter, text: first.text(w) };
}

export type Need = { id: "aclik" | "yorgun" | "hasta" | "moral" | "soguk"; text: string; at?: [number, number]; npc?: string; svc?: string; opts?: string[]; /** Where it is put right, in a word or two. */ yer?: string };
/** The one thing the body cannot wait for, if there is one: what it is and where it is put right. */
export function needOf(w: World): Need | null {
  const need = needAt(w);
  return need?.at && !isHere({ x: need.at[0] }) ? { ...need, at: undefined, yer: undefined } : need;
}
export const ACIKTI = 62;
function needAt(w: World): Need | null {
  const p = w.player;
  if (p.held || p.sleepUntil) return null;
  // (before everything has come, whoever is at a counter just now)
  const aclik = (text: string): Need => ({ id: "aclik", text, ...(allHere() ? acikana(w) : seller(w, "ate")) });
  if (p.hunger >= 75) return aclik(p.hunger >= 92 ? "Açlıktan başın dönüyor" : "Karnın acıktı");
  if ((p.cold ?? 0) >= 45) {
    // the nearest open door with a stove behind it
    const tod = todOf(minuteOf(w)),
      open = BUILDINGS.filter((b) => b.door && (b.id === homeOfTier(p.home.tier) || (isOpenAt(b.id, tod) && !/^(marti|fener|poyraz|lale)$/.test(b.id)))).sort((a, b) => far(w, a.door!.in[0], a.door!.in[1]) - far(w, b.door!.in[0], b.door!.in[1]))[0];
    if (!venueAt(p.x, p.y)) return { id: "soguk", text: "Üşüyorsun", ...(open ? { at: [open.door!.in[0] + 0.5, open.door!.in[1] + 0.5] as [number, number] } : {}) };
  }
  if (p.energy <= 15) {
    const bed = at(homeSpots(homeId(w)).bed),
      bench = p.seat ? {} : spot(w, "bench");
    return { id: "yorgun", text: p.energy <= 5 ? "Ayakta duramıyorsun" : "Yoruldun", ...((isNight(w) && !evdenUzak(w)) || !bench ? bed : bench) };
  }
  if (p.stats.saglik < 25) return { id: "hasta", text: "Sağlığın kötü", ...counter(w, "eczane") };
  if (p.stats.moral < 20) return { id: "moral", text: "Moralin dipte", ...(seller(w, "tea") ?? {}) };
  // said early enough for whoever is far from a cook, and after everything that is worse
  return p.hunger >= ACIKTI ? aclik("Acıkıyorsun") : null;
}

/** Which options in the open conversation move the next goal, or a pressing need, along. */
export function leadOpts(w: World, lead: Lead | null, need: Need | null): Set<string> {
  const out = new Set<string>(),
    c = w.convo;
  if (!c) return out;
  const want = [...(lead && (!lead.npc || lead.npc === c.npc) ? (lead.opts ?? []) : []), ...(need && need.npc === c.npc ? (need.opts ?? []) : []), "give"];
  for (const k of want) {
    const o = c.opts.find((q) => q.id === k || (k.endsWith(":") && q.id.startsWith(k)));
    if (o) {
      out.add(o.id);
      break; // one finger points at one thing
    }
  }
  return out;
}
