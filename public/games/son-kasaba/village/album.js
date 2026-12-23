// The village album: one short line per month with everything the picture needs, kept
// in the save. The living view, the look back and the film are all drawn from it.
// It is a picture book, not a rule: a page nobody can read is dropped, never the save.
import { COHORT_ORDER, HOUSEHOLD, HOUSES } from "./plan.js";

export const BUILDING_ORDER = [
  "hall",
  "market",
  "fuel",
  "pharmacy",
  "clinic",
  "school",
  "bus",
  "hotel",
  "workshop",
  "cafe",
  "factory",
  "farms",
  "heritage",
];
export const INVESTOR_ORDER = ["hotel", "factory", "solar", "logistics", "hospital", "mine", "agriculture"];
export const METRIC_ORDER = [
  "road",
  "water",
  "energy",
  "pollution",
  "agriculture",
  "tourism",
  "production",
  "enterprise",
  "social",
  "trust",
  "company",
  "inequality",
  "supply",
  "services",
];
const LENGTH = COHORT_ORDER.length * 2 + BUILDING_ORDER.length + METRIC_ORDER.length + 2 + 1;
const PAGE = new RegExp(`^[0-9a-z]{${LENGTH}}$`);
const NEWS = /^[a-z-]+(:[a-z0-9-]+){0,2}$/;
const digit = (n) => Math.max(0, Math.min(35, Math.round(n))).toString(36);

/** The village as it stands, in 46 letters. */
export function pageOf(s) {
  const of = (list, id) => list.find((x) => x.id === id),
    used = s.used || [];
  const people = COHORT_ORDER.map((id) => Math.min(1295, of(s.cohorts, id)?.count || 0).toString(36).padStart(2, "0")).join(""),
    houses = BUILDING_ORDER.map((id) => {
      const b = of(s.buildings, id);
      return digit(Math.min(17, Math.floor((b.condition / 100) * 18)) + (b.open ? 18 : 0));
    }).join(""),
    values = METRIC_ORDER.map((key) => digit((s.metrics[key] / 100) * 35)).join(""),
    signed = INVESTOR_ORDER.reduce((sum, id, i) => sum + (of(s.investors, id)?.status === "accepted" ? 1 << i : 0), 0),
    flood = s.month % 6 === 3 && s.events.some((e) => e.id === "flood" && e.status === "open"),
    party = used.includes("civic:festival") || (used.includes("event:festival") && of(s.events, "festival")?.choice === "act");
  return people + houses + values + signed.toString(36).padStart(2, "0") + digit((flood ? 1 : 0) + (party ? 2 : 0));
}
/** The same line as numbers. */
export function readPage(text) {
  let at = 0;
  const take = (n) => parseInt(text.slice(at, (at += n)), 36);
  const people = Object.fromEntries(COHORT_ORDER.map((id) => [id, take(2)])),
    places = Object.fromEntries(
      BUILDING_ORDER.map((id) => {
        const v = take(1);
        return [id, { open: v >= 18, condition: Math.round(((v % 18) + 0.5) * (100 / 18)) }];
      }),
    ),
    metrics = Object.fromEntries(METRIC_ORDER.map((key) => [key, Math.round((take(1) / 35) * 100)])),
    signed = take(2),
    marks = take(1);
  return {
    people,
    population: Object.values(people).reduce((a, b) => a + b, 0),
    places,
    metrics,
    signed: INVESTOR_ORDER.filter((_, i) => signed & (1 << i)),
    flood: Boolean(marks & 1),
    party: Boolean(marks & 2),
  };
}

/** What people will remember of a month: one id, told in the reader's language later. */
export function newsOf(s, before) {
  const used = s.used || [],
    last = s.album?.length ? readPage(s.album[s.album.length - 1].r) : null;
  const signed = s.investors.find((o) => o.status === "accepted" && o.acceptedMonth === s.month);
  if (signed) return `signed:${signed.id}`;
  const elif = s.npcs.find((n) => n.id === "elif");
  if (before.present.includes("elif") && elif && !elif.present) return "teacher:left";
  const gone = s.npcs.find((n) => before.present.includes(n.id) && !n.present);
  if (gone) return `gone:${gone.id}`;
  const back = s.npcs.find((n) => !before.present.includes(n.id) && n.present);
  if (back) return back.id === "elif" ? "teacher:back" : `back:${back.id}`;
  if (before.stage !== s.progression.stage) return `stage:${s.progression.stage}`;
  if (last)
    for (const id of BUILDING_ORDER) {
      const now = s.buildings.find((b) => b.id === id);
      if (last.places[id].open !== now.open) return `${now.open ? "opened" : "closed"}:${id}`;
    }
  const answered = s.events.find((e) => used.includes(`event:${e.id}`) && e.choice === "act");
  if (answered) return `event:${answered.id}`;
  if (before.lastBreak !== s.maintenance?.lastBreak && s.maintenance?.lastBreak === s.month) return "breakdown";
  if (used.includes("civic:festival")) return "festival";
  if (last)
    for (const id of BUILDING_ORDER)
      if (used.includes(`building:${id}`) && s.buildings.find((b) => b.id === id).condition > last.places[id].condition + 8) return `repaired:${id}`;
  if (used.includes("civic:road")) return "road";
  const late = s.events.find((e) => e.status === "expired" && e.expires === Math.min(24, s.month + 1));
  if (late) return `unanswered:${late.id}`;
  return "";
}
export const newPage = (month, r, news = "") => (news && NEWS.test(news) ? { m: month, r, h: news } : { m: month, r });

/** Keeps the pages that can be read, in order, and makes sure there is one for today. */
export function ensureAlbum(s) {
  const pages = (Array.isArray(s.album) ? s.album : [])
    .filter((p) => p && Number.isInteger(p.m) && p.m >= 0 && p.m <= s.completedMonths && typeof p.r === "string" && PAGE.test(p.r))
    .map((p) => newPage(p.m, p.r, typeof p.h === "string" && p.h.length < 48 ? p.h : ""));
  const kept = pages.filter((p, i) => !i || p.m > pages[i - 1].m);
  if (!kept.length || kept[kept.length - 1].m < s.completedMonths) kept.push(newPage(s.completedMonths, pageOf(s)));
  s.album = kept.slice(-25);
  return s.album;
}

/* ---- from pages to a village ---- */
/** Homes with somebody in them on the day the campaign opens, and the ruins next to them. */
const FIRST = { young: 120, retired: 200, families: 240, trades: 80, farmers: 100, workers: 90, newcomers: 30, educated: 40 };
const RUINS = { young: 1, retired: 2, families: 2, trades: 1, farmers: 1, workers: 1, newcomers: 0, educated: 0 };
export const homesFor = (people) => (people <= 0 ? 0 : Math.max(1, Math.round(people / HOUSEHOLD)));

/**
 * Everything the painter needs for the last page of a list. `month` sets the season;
 * it is the month being lived, or the one the page was closed in.
 */
export function sceneOf(pages, month) {
  // A record that starts later knows only that those houses have been dark for a while.
  const since = pages[0].m || 0;
  const read = pages.map((p) => readPage(typeof p === "string" ? p : p.r)),
    now = read[read.length - 1],
    homes = [];
  for (const kind of COHORT_ORDER) {
    const first = homesFor(FIRST[kind]),
      counts = read.map((p) => homesFor(p.people[kind]));
    HOUSES[kind].forEach((home, rank) => {
      let is = rank < first ? "lived" : rank < first + RUINS[kind] ? "ruin" : "none",
        months = is === "ruin" ? 40 : 0;
      counts.forEach((n, i) => {
        const lives = rank < n;
        if (lives) {
          if (is === "none") [is, months] = i ? ["new", 0] : ["lived", 0];
          else if (is === "new" || is === "ruin") [is, months] = ["fresh", 0];
          else if (is === "empty") [is, months] = months > 11 ? ["fresh", 0] : ["lived", 0];
          else [is, months] = ["lived", months + 1];
        } else if (is === "lived" || is === "new" || is === "fresh") [is, months] = ["empty", i ? 0 : since];
        else if (is === "empty" || is === "ruin") months++;
      });
      if (is !== "none") homes.push({ home, state: { is, months } });
    });
  }
  return { ...now, homes, month, lit: homes.filter((h) => h.state.is !== "empty" && h.state.is !== "ruin").length };
}
