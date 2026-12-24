import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import {
  coverage as townCoverage,
  EXTRA_EVENTS as TOWN_EXTRA,
  TOWN_ARCS,
} from "../public/games/son-kasaba/content.js";
import { EVENTS as TOWN_EVENTS, NPCS, GROUPS, INVESTORS, ENDINGS } from "../public/games/son-kasaba/data.js";
import {
  applyTownAction,
  createTown,
  eventEligible,
  normalizeTown,
  advanceTown,
  validateTown,
  population,
  endingFor,
} from "../public/games/son-kasaba/sim.js";

const copy = (value) => JSON.parse(JSON.stringify(value));
const root = new URL("../", import.meta.url).pathname;
const read = (relative) => readFileSync(join(root, relative), "utf8");

function finiteTree(value, path = "root") {
  if (value == null) return;
  if (typeof value === "number") {
    assert.ok(Number.isFinite(value), `NaN/Inf at ${path}`);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, i) => finiteTree(item, `${path}[${i}]`));
    return;
  }
  if (typeof value === "object") {
    for (const [key, item] of Object.entries(value)) finiteTree(item, `${path}.${key}`);
  }
}

test("Wave 2 content coverage: unique ids, floors met, no filler-count cheat", () => {
  const town = townCoverage();
  assert.ok(town.extraEvents >= 90, `town extra ${town.extraEvents}`);
  assert.ok(town.chains >= 24, `town chains ${town.chains}`);
  assert.ok(town.delayed >= 35, `town delayed ${town.delayed}`);
  assert.ok(town.memorySensitive >= 30, `town memory ${town.memorySensitive}`);
  assert.ok(town.institutionStage >= 20, `town stage ${town.institutionStage}`);
  assert.ok(town.migrationInvestor >= 15, `town mig/inv ${town.migrationInvestor}`);
  assert.ok(town.exclusive >= 10, `town exclusive ${town.exclusive}`);
  assert.ok(town.finalTraces >= 8);
  assert.equal(town.npcs, 12);
  assert.equal(town.groups, 9);
  assert.equal(NPCS.length, 12);
  assert.equal(GROUPS.length, 9);
  assert.equal(INVESTORS.length, 7);
  assert.equal(Object.keys(ENDINGS).length, 7);
  assert.equal(new Set(TOWN_EVENTS.map((e) => e.id)).size, TOWN_EVENTS.length);
  assert.equal(new Set(TOWN_EXTRA.map((e) => e.id)).size, TOWN_EXTRA.length);
  assert.equal(TOWN_ARCS.length, town.chains);
  const coreTown = new Set(TOWN_EVENTS.map((e) => e.id).filter((id) => !TOWN_EXTRA.some((x) => x.id === id)));
  for (const ev of TOWN_EXTRA) assert.equal(coreTown.has(ev.id), false, `town extra collides ${ev.id}`);
});

test("SON KÖY MANAGER: well-war and workshop chains, exclusive lock, delayed once, save/load", () => {
  const s = createTown();
  s.month = 2;
  s.completedMonths = 1;
  s.budget = 300000;
  s.metrics.water = 0;
  s.seenEvents = ["well-clock"];
  s.events = [{ id: "well-clock", status: "open", opened: 2, expires: 5 }];
  assert.equal(applyTownAction(s, "event:well-clock:act"), true);
  assert.equal(s.flags.townArcs["well-war"], "repair");
  const tanker = TOWN_EVENTS.find((e) => e.id === "well-tanker");
  s.metrics.water = 0;
  assert.equal(eventEligible(s, tanker), false, "exclusive well-tanker");
  const share = TOWN_EVENTS.find((e) => e.id === "well-share");
  s.month = 5;
  s.completedMonths = 4;
  s.metrics.water = 0;
  assert.equal(eventEligible(s, share), true, "well-share after repair");
  assert.equal(s.pending.length, 1);
  const restored = normalizeTown("son-kasaba", copy(s));
  assert.equal(restored.flags.townArcs["well-war"], "repair");
  const delay = TOWN_EVENTS.find((e) => e.id === "well-clock").choices[0].delay;
  const laterTr = TOWN_EVENTS.find((e) => e.id === "well-clock").choices[0].text[0];
  for (let i = 0; i < delay + 1; i++) advanceTown(restored);
  assert.equal(
    restored.history.filter((row) => row.type === "callback" && row.text[0] === laterTr).length,
    1,
  );

  const w = createTown();
  w.month = 4;
  w.completedMonths = 3;
  w.budget = 300000;
  w.metrics.jobs = 0;
  w.seenEvents = ["workshop-lease"];
  w.events = [{ id: "workshop-lease", status: "open", opened: 4, expires: 7 }];
  assert.equal(applyTownAction(w, "event:workshop-lease:act"), true);
  assert.equal(w.flags.townArcs.workshop, "lease");
  const close = TOWN_EVENTS.find((e) => e.id === "workshop-refuse");
  w.metrics.jobs = 0;
  assert.equal(eventEligible(w, close), false);
  const order = TOWN_EVENTS.find((e) => e.id === "workshop-order");
  w.month = 8;
  w.metrics.enterprise = 20;
  assert.equal(eventEligible(w, order), true);
  finiteTree(w.metrics);
  finiteTree(w.budget);
});

test("SON KÖY MANAGER: identity and institution gates are content-only", () => {
  const agri = TOWN_EVENTS.find((e) => e.id === "ident-agri-fair");
  const s = createTown();
  s.month = 18; // August: the fair is a harvest fair
  s.completedMonths = 17;
  s.metrics.agriculture = 80;
  s.identity = "crisis";
  assert.equal(eventEligible(s, agri), false);
  s.identity = "agriculture";
  assert.equal(eventEligible(s, agri), true);
  s.month = 12; // February
  assert.equal(eventEligible(s, agri), false, "no harvest fair in winter");

  const charter = TOWN_EVENTS.find((e) => e.id === "stage-charter-read");
  const t = createTown();
  t.month = 20;
  t.completedMonths = 19;
  t.progression.institutions = ["council"];
  assert.equal(eventEligible(t, charter), false);
  t.progression.institutions = ["council", "town-charter"];
  assert.equal(eventEligible(t, charter), true);

  const hotel = TOWN_EVENTS.find((e) => e.id === "hotel-beach");
  const h = createTown();
  h.month = 16; // June: children swim
  h.metrics.tourism = 40;
  h.investors.find((i) => i.id === "hotel").status = "unseen";
  assert.equal(eventEligible(h, hotel), false);
  h.investors.find((i) => i.id === "hotel").status = "accepted";
  assert.equal(eventEligible(h, hotel), true);
});

test("SON KÖY MANAGER: 20 campaigns stay bounded with extra content and varied finals", () => {
  const endings = new Set();
  const extras = new Set();
  const extraIds = new Set(TOWN_EXTRA.map((e) => e.id));
  for (let run = 0; run < 20; run++) {
    const s = createTown({ context: ["balanced", "industry", "rural"][run % 3] });
    if (run % 4 === 0) s.budget = 25000;
    if (run % 4 === 2) s.budget = 350000;
    for (let month = 0; month < 24; month++) {
      const civic =
        run % 4 === 0
          ? ["civic:loan", "civic:road", "repair:school"]
          : run % 4 === 1
            ? ["civic:housing", "civic:support", "civic:festival"]
            : run % 4 === 2
              ? ["civic:water", "civic:energy", "repair:clinic"]
              : ["civic:cleanup", "civic:road", "coalition:young:elders"];
      for (const cmd of civic) applyTownAction(s, cmd);
      for (const e of s.events.filter((x) => x.status === "open").slice(0, 1)) {
        applyTownAction(s, `event:${e.id}:${run % 3 ? "act" : "decline"}`);
        if (extraIds.has(e.id)) extras.add(e.id);
      }
      for (const offer of s.investors.filter((x) => x.status === "offered").slice(0, 1))
        applyTownAction(s, `investor:${offer.id}:${run % 3 === 0 ? "reject" : run % 3 === 1 ? "negotiate" : "accept"}`);
      advanceTown(s);
      assert.ok(validateTown(s));
      finiteTree(s.metrics);
      assert.ok(Number.isFinite(population(s)));
    }
    assert.equal(s.ended, true);
    assert.ok(JSON.stringify(s).length < 100000);
    assert.equal(s.ending.reasons.length >= 8, true);
    endings.add(s.ending.id);
    const leftover = copy(s);
    leftover.flags.townArcs = undefined;
    assert.ok(normalizeTown("son-kasaba", leftover));
  }
  assert.ok(endings.size >= 2, `endings ${[...endings]}`);
  assert.ok(endingFor(createTown()).reasons.length >= 8);
});

test("SON KÖY MANAGER: deterministic scheduling prevents expansion-event starvation", () => {
  const extraIds = new Set(TOWN_EXTRA.map((event) => event.id));
  let original = 0;
  let extra = 0;
  let campaignsWithExtra = 0;
  for (let run = 0; run < 24; run++) {
    const s = createTown({ context: ["balanced", "industry", "rural"][run % 3] });
    let seenThisCampaign = 0;
    for (let month = 0; month < 24; month++) {
      if (month === 0) applyTownAction(s, "talk:nermin");
      for (const event of s.events.filter((row) => row.status === "open").slice(0, 1)) {
        if (extraIds.has(event.id)) {
          extra++;
          seenThisCampaign++;
        } else original++;
        applyTownAction(s, `event:${event.id}:${run % 3 ? "act" : "decline"}`);
      }
      advanceTown(s);
    }
    if (seenThisCampaign) campaignsWithExtra++;
  }
  assert.ok(extra > 0, `original ${original}, extra ${extra}`);
  assert.ok(campaignsWithExtra >= 12, `campaigns with extra ${campaignsWithExtra}/24`);
  assert.ok(extra / Math.max(1, original + extra) >= 0.02, `extra share ${extra}/${original + extra}`);
});

test("SON KÖY MANAGER rename: canonical route, old alias, save key frozen", () => {
  const games = read("src/lib/games.ts");
  assert.match(games, /"son-koy-manager": "son-kasaba"/);
  assert.match(games, /title: "SON KÖY MANAGER"/);
  assert.match(games, /href: "\/oyna\/son-koy-manager"/);
  assert.match(games, /slug: "son-kasaba"/);
  assert.match(games, /"son-kasaba"/);
  const route = read("src/routes/oyna.$slug.tsx");
  assert.match(route, /canonicalPlaySlug/);
  const app = read("public/games/son-kasaba/app.js");
  assert.match(app, /bootGame\("son-kasaba"/);
  assert.match(app, /SON KÖY MANAGER/);
  assert.doesNotMatch(app, /Son Kasaba/);
  const html = read("public/games/son-kasaba/index.html");
  assert.match(html, /SON KÖY MANAGER/);
  assert.match(html, /data-game="son-kasaba"/);
  const credits = read("public/credits.html");
  assert.match(credits, /data-route="\/oyna\/son-koy-manager"/);
  assert.match(credits, /href="\/oyna\/son-koy-manager"/);
  const i18n = read("public/i18n/tlab-i18n.js");
  assert.match(i18n, /SON KÖY MANAGER/);
  assert.match(i18n, /href="\/oyna\/son-koy-manager"/);
  const docs = read("docs/README.md");
  assert.match(docs, /SON KÖY MANAGER/);
  assert.match(docs, /\/oyna\/son-koy-manager/);
  const sim = read("public/games/son-kasaba/sim.js");
  assert.match(sim, /id: "son-kasaba"/);
  const runtime = read("public/games/next-wave/shared/runtime.js");
  assert.match(runtime, /tariklab\.nextwave\./);
  assert.match(runtime, /\$\{id\}\.slot/);
});
