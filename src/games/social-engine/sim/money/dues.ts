// What comes due with the years. A rent has a year of its own: ten days before it is up the landlady says a number. The law says another one,
// and when what walls are let for has run away from what the player pays, the two are far apart: it can be paid, talked down, held to the law
// — and then somebody's nephew may need the flat, or a court may be asked what it is worth. And the summer of 2018, for whoever owes in
// dollars. In 2017 none of this comes up. What is said is in world/money/dues.ts; both come after the first screen (core/late.ts).
import type { Home, Npc, World } from "../../core/types.ts";
import { DAY, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { num, r2, tl } from "../../core/money.ts";
import { able } from "./purse.ts";
import { plEvde } from "./varsova.ts";
import { level } from "../../core/prices.ts";
import { dative } from "../../core/suffix.ts";
import { COURT_SAID, FALLING, NEED_IT, RENT_SAID, RENT_TALK } from "../../world/money/dues.ts";
import type { View, WayOut } from "../work/career.ts";
import { fromPurse } from "./estate.ts";
import { homeName } from "../../world/district.ts";
import { rentalNow } from "../family/life.ts";
import { text } from "../phone.ts";
import { rentCap } from "./prices.ts";
import { evSahibi, moveOver } from "../player.ts";
import { chanceOf } from "../people/story.ts";
import { bump } from "../stats.ts";
import { gunAct, gunView } from "./nest.ts";

const YEAR = 365.25 * DAY,
  /** Nearest ten lira of the day or so: a rent is a round number. */
  round = (n: number): number => {
    const k = level(),
      s = n * k < 2000 ? 10 : n * k < 10000 ? 50 : 100;
    return r2((Math.round((n * k) / s) * s) / k);
  },
  busy = (w: World): boolean => {
    const p = w.player;
    return !!(p.held || p.sleepUntil || p.career.at || w.convo || w.fight || w.over);
  },
  of = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(hash(w.seed, dayOf(minuteOf(w)), 7401) * 1e9, k, 3) * l.length)],
  lady = (w: World): Npc | undefined => w.npcs.find((n) => n.id === evSahibi(w)),
  warm = (w: World): number => lady(w)?.rel.player ?? 0;
const like = (w: World, id: string, v: number): void => {
  const n = w.npcs.find((q) => q.id === id);
  if (n) n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v));
};

// ---- the rent ------------------------------------------------------------------------------------------------------------------------------------
/** How many years of the contract are over, reckoned ten days early: that is when it is spoken of. */
const yearsOf = (h: Home, m: number): number => Math.floor((m + 10 * DAY - (h.since ?? 0)) / YEAR);
/** What the law allows, what the same rooms are let for now, and what she will ask. */
export function rentTalk(w: World, m = minuteOf(w)): { was: number; law: number; market: number; ask: number; over: boolean } {
  const h = w.player.home,
    law = round(h.rent * (1 + rentCap(m))),
    market = round(rentalNow(w, h.tier)),
    rel = warm(w),
    // whoever is liked is asked for less of the difference; whoever is not hears all of it
    part = rel >= 40 ? 0.35 : rel <= -10 ? 0.95 : 0.62,
    over = market > law * 1.12,
    ask = over ? round(law + (market - law) * part) : Math.max(h.rent, Math.min(law, round(market * 1.04)));
  return { was: h.rent, law, market, ask, over };
}
/** The papers in the drawer: what comes out of them, a few times a day. */
export function duesMinute(w: World, m: number): void {
  if (level() === 1 || todOf(m) % 10) return;
  const p = w.player,
    h = p.home,
    tod = todOf(m),
    raise = (id: string, what: string): void => void (p.career.at = { k: "para", id, m, what });
  // the week the lira fell: a shutter down the street owes in dollars
  if (dayOf(m) >= 482 && dayOf(m) < 490 && !p.done.kur && tod >= hm(17) && tod < hm(20) && !busy(w)) {
    const one = ["hasan", "zeki", "kadir", "cemil"].map((id) => w.npcs.find((n) => n.id === id)).filter((n): n is Npc => !!n && !!p.met[n.id]).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))[0];
    p.done.kur = dayOf(m);
    if (one) return raise("kur", one.id);
  }
  if (h.kind !== "kira" || h.rent <= 0 || p.held === "asker" || plEvde(w)) return; // (in Warsaw the year is reckoned otherwise: sim/money/varsova.ts)
  const f = (h.f ??= {});
  f.yil ??= yearsOf(h, m); // a contract from before anybody counted
  if (f.cik && m >= f.cik) return putOut(w, m);
  if (f.dava && m >= f.dava) {
    f.dava = 0;
    if (hash(hash(w.seed, dayOf(m), 7411) * 1e9, 1, 5) < 0.55) {
      f.cik = m + 30 * DAY;
      text(w, "muhtar", `${COURT_SAID.cik} Son gün ${dateText(f.cik, false)}.`, { kind: "bilgi" });
    } else text(w, "muhtar", COURT_SAID.kal, { kind: "bilgi" });
    return;
  }
  if (f.tespit && m >= f.tespit) {
    f.tespit = 0;
    f.son = yearsOf(h, m); // for five years nobody may ask again
    h.rent = Math.max(h.rent, round(rentalNow(w, h.tier) * 0.88));
    text(w, "muhtar", COURT_SAID.tespit.replace("{son}", tl(h.rent)), { kind: "bilgi" });
    return;
  }
  if (tod < hm(9) || tod > hm(21) || busy(w)) return;
  if (f.ihtiyac && m >= f.ihtiyac) {
    f.ihtiyac = 0;
    return raise("ihtiyac", String(Math.floor(hash(w.seed, dayOf(m), 7421) * NEED_IT.text.length)));
  }
  if (yearsOf(h, m) > f.yil && !f.cik) {
    f.yil = yearsOf(h, m);
    const t = rentTalk(w, m),
      fits = RENT_TALK.filter((q) => !!q.over === t.over && !!q.near === warm(w) >= 40);
    if (t.ask > t.was) raise("kira", `${of(w, fits, 1).id}:${t.ask}:${t.law}`);
  }
}
/** The day has come and the boxes are not packed: somewhere else is found, and it is the cheapest there is. */
function putOut(w: World, m: number): void {
  const p = w.player;
  moveOver(w, p.home.tier === 0 ? 1 : 0, m);
  bump(p, "moral", -10);
  const said = COURT_SAID.dolu.replace("{ev}", dative(homeName(p.home))).replace("{son}", tl(p.home.rent)).replace("{n}", lady(w)?.title ?? "Ev sahibin");
  w.toast = { text: said, tick: w.tick };
  w.feed.push({ m, text: `${w.player.name} evinden çıktı; kutular merdivende.` });
}

// ---- asked and answered ---------------------------------------------------------------------------------------------------------------------------------------------
const cost = (fx: string): number => Number(/(?:^| )p-(\d+)/.exec(fx)?.[1] ?? 0);
export function duesView(w: World): View | null {
  const p = w.player,
    at = p.career.at;
  if (at?.id === "gun" || at?.id === "gunde") return gunView(w);
  const n = at?.id === "kur" ? w.npcs.find((q) => q.id === at.what) : lady(w);
  if (!at || at.k !== "para" || !n) return null;
  const who = { name: n.title, look: n.look };
  if (at.id === "kur")
    return {
      k: "para", title: "Dolar yazı", who, text: FALLING.text[hashStr(n.id) % FALLING.text.length].replaceAll("{a}", n.title),
      ways: FALLING.ways.map(([label, check, , fx], i): WayOut => ({ id: String(i), label: `${label}${cost(fx) ? ` · ${tl(cost(fx))}` : ""}`, ...(check ? { check, chance: chanceOf(p, { attr: check[0], diff: check[1] }) } : {}), ...(cost(fx) > 50 ? { far: true } : {}), ...(cost(fx) > able(p) ? { off: "Yetmiyor" } : {}) })).filter((q) => !("off" in q)),
    };
  if (at.id === "ihtiyac") {
    const t = rentTalk(w);
    return {
      k: "para", title: "Bana lazım", who, text: NEED_IT.text[Number(at.what) % NEED_IT.text.length].replaceAll("{n}", n.title),
      ways: [{ id: "anlas", label: `Orta yolu bul · ${tl(t.ask)}` }, { id: "dava", label: "\"Mahkemeye gideriz\" de" }, { id: "para", label: `Taşınma parası verirse çık · ${tl(r2(t.market * 3))}`, far: true }],
    };
  }
  const [id, ask, law] = (at.what ?? "").split(":"),
    q = RENT_TALK.find((x) => x.id === id) ?? RENT_TALK[0],
    check: WayOut["check"] = ["karizma", q.over ? 6 : 5],
    say = (s: string): string => s.replaceAll("{n}", n.title).replace("{eski}", tl(p.home.rent)).replace("{yeni}", tl(Number(ask))).replace("{kanun}", tl(Number(law))).replace("{tavan}", num(rentCap(at.m) * 100, 1));
  return {
    k: "para", title: "Yılın doldu", who, text: say(q.text),
    ways: [
      ...(q.over ? [{ id: "kanun", label: `Kanunun dediğini öderim · ${tl(Number(law))}` }] : []),
      { id: "tamam", label: `Tamam de · ${tl(Number(ask))}`, ...(q.over ? { far: true } : {}) },
      { id: "pazarlik", label: "Pazarlık et", check, chance: chanceOf(p, { attr: check[0], diff: check[1] }) },
    ],
  };
}
export function duesAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    at = p.career.at!;
  if (at.id === "gun" || at.id === "gunde") return gunAct(w, id);
  const m = minuteOf(w),
    h = p.home,
    n = at.id === "kur" ? w.npcs.find((q) => q.id === at.what)! : lady(w)!;
  p.career.at = null;
  if (at.id === "kur") {
    const way = FALLING.ways[Number(id)];
    for (const q of ((ok ? way[3] : way[5]) ?? "").split(" ")) {
      const v = Number(q.slice(1));
      if (q[0] === "r") like(w, n.id, v);
      else if (q[0] === "i") bump(p, "itibar", v);
      else if (q[0] === "m") bump(p, "moral", v);
      else if (q[0] === "p") fromPurse(w, -v, "ikram");
    }
    return ((ok ? way[2] : way[4]) ?? way[2]).replaceAll("{a}", n.title);
  }
  const f = (h.f ??= {}),
    say = (l: readonly string[] | string, son = h.rent, para = 0): string => (typeof l === "string" ? l : of(w, l, 2)).replaceAll("{n}", n.title).replace("{son}", tl(son)).replace("{para}", tl(para));
  if (at.id === "ihtiyac") {
    const t = rentTalk(w);
    if (id === "anlas") {
      h.rent = t.ask;
      like(w, n.id, 5);
      return say(NEED_IT.anlas);
    }
    if (id === "para") {
      const sum = r2(t.market * 3);
      p.fin.bank = r2(p.fin.bank + sum);
      f.cik = m + 45 * DAY;
      return say(NEED_IT.para, h.rent, sum);
    }
    f.dava = m + (280 + Math.floor(hash(w.seed, dayOf(m), 7431) * 200)) * DAY;
    like(w, n.id, -14);
    return say(NEED_IT.dava);
  }
  const [, a, l] = (at.what ?? "").split(":"),
    ask = Number(a),
    law = Number(l),
    was = h.rent;
  if (id === "tamam") {
    h.rent = ask;
    like(w, n.id, ask > law ? 8 : 3);
    return say(RENT_SAID.tamam);
  }
  if (id === "pazarlik" && ok) {
    h.rent = ask > law ? round(law + (ask - law) * 0.3) : round(was + (ask - was) * 0.55);
    like(w, n.id, 1);
    return say(RENT_SAID.indi);
  }
  h.rent = Math.min(ask, law);
  if (id === "pazarlik") {
    like(w, n.id, -3);
    return say(RENT_SAID.inmedi);
  }
  // held to the law: she goes to think about it, and the further apart the two sums are, the longer she thinks
  const gap = ask / law - 1,
    h1 = hash(hash(w.seed, dayOf(m), 7441) * 1e9, 1, 5);
  like(w, n.id, -Math.min(14, 4 + gap * 20));
  if (f.yil - (f.son ?? 0) >= 5 && gap > 0.12 && h1 < 0.6) f.tespit = m + (150 + Math.floor(h1 * 200)) * DAY;
  else if (gap > 0.25 && h1 < 0.25 + gap * 0.4 - warm(w) / 200) f.ihtiyac = m + (25 + Math.floor(h1 * 60)) * DAY;
  return say(RENT_SAID.kanun);
}
/** What stands about the roof in the agenda: the day the year is talked about, and the day to be out by. */
export function roofDates(w: World): { id: string; m: number; title: string; note: string; heavy: boolean }[] {
  const h = w.player.home,
    f = h.f ?? {},
    m = minuteOf(w);
  if (h.kind !== "kira" || level() === 1) return [];
  const talk = (dayOf((h.since ?? 0) + ((f.yil ?? yearsOf(h, m)) + 1) * YEAR) - 10) * DAY + hm(9);
  return [...(f.cik ? [{ id: "bosalt", m: f.cik, title: "Evi boşaltma günü", note: "kutular, bir de yeni bir kapı", heavy: true }] : []), ...(f.cik || talk < m ? [] : [{ id: "yil", m: talk, title: "Kiranın yılı doluyor", note: `şimdi ${tl(h.rent)}`, heavy: false }])];
}
/** What stands about the contract on the page on one's own life. */
export function contractLines(w: World, m: number): [string, string][] {
  const h = w.player.home,
    f = h.f ?? {};
  if (h.kind !== "kira" || level() === 1) return [];
  const next = (h.since ?? 0) + ((f.yil ?? yearsOf(h, m)) + 1) * YEAR;
  return [["Sözleşme yılı", dateText(next, true)], ...(f.cik ? ([["Boşaltma günü", dateText(f.cik, false)]] as [string, string][]) : []), ...(f.dava ? ([["Tahliye davası", "sürüyor"]] as [string, string][]) : []), ...(f.tespit ? ([["Kira davası", "bilirkişide"]] as [string, string][]) : [])];
}
