// The village that can be seen: where it stands, what the album keeps of a month, what
// people say in it, and the film it leaves. The pictures themselves are drawn and read in
// a real browser (scripts/son-kasaba-browser.mjs).
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const base = "../public/games/son-kasaba/";
const {
  createTown,
  normalizeTown,
  validateTown,
  applyTownAction,
  actionInfo,
  advanceTown,
  population,
  signingEffects,
  triage,
  VILLAGE_NAME,
  CIVIC_ACTIONS,
  PATCHES,
  VEHICLES,
} = await import(`${base}sim.js`);
const data = await import(`${base}data.js`);
const { BUILDINGS, EVENTS, INVESTORS, NPCS, ENDINGS } = data;
const { HELP_SECTIONS } = await import(`${base}help.js`);
const { HOUSES, HOUSEHOLD, PLACES, PROJECTS, SQUARE, ROADS, streamX, mainRoad } = await import(
  `${base}village/plan.js`
);
const { pageOf, readPage, sceneOf, homesFor, ensureAlbum } = await import(
  `${base}village/album.js`
);
const { boardsFor, filmTitle, monthName, newsKnown, pageNews, say } = await import(
  `${base}village/words.js`
);
const { placeOf, askerOf } = await import(`${base}village/where.js`);
const { VOICES, nextVoice } = await import(`${base}village/voices.js`);
const { filmPlan, filmEnd, lookOf, FILM_SIZES, FILM_LIMIT, ADDRESS } = await import(
  `${base}village/film.js`
);
const { futures } = await import(`${base}village/futures.js`);
const { isWet } = await import(`${base}village/light.js`);
const { NAV, deedOf, goalLine, monthStrip, pinsFor, townPanel } = await import(`${base}presentation.js`);
const { phoneHtml } = await import(`${base}phone.js`);

const copy = (value) => JSON.parse(JSON.stringify(value));
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const LANGS = ["tr", "en", "pl"];
/** Reads the screens as somebody does who has chosen a language. */
function reading(lang, look) {
  globalThis.window = { tlabI18n: { getLang: () => lang, phrase: (x) => x } };
  try {
    return look();
  } finally {
    delete globalThis.window;
  }
}
/** Everybody a campaign can order, as the buttons would send it. */
const orders = (s) => [
  ...CIVIC_ACTIONS.map((a) => `civic:${a.id}`),
  ...Object.keys(PATCHES).map((id) => `patch:${id}`),
  ...BUILDINGS.flatMap((b) => [`repair:${b.id}`, `toggle:${b.id}`]),
  ...NPCS.map((n) => `talk:${n.id}`),
  ...s.events
    .filter((e) => e.status === "open")
    .flatMap((e) => EVENTS.find((d) => d.id === e.id).choices.map((c) => `event:${e.id}:${c.id}`)),
  ...INVESTORS.flatMap((i) =>
    ["accept", "negotiate", "reject"].map((c) => `investor:${i.id}:${c}`),
  ),
  "coalition:workers:green",
  "coalition:young:elders",
  ...VEHICLES.flatMap((v) => [`buy:${v.id}`, `sell:${v.id}`]),
  "ticket",
];
/** A whole campaign with orders drawn from a seed; 0 gives no orders at all. */
function campaign(seed, { months = 24, each = () => {} } = {}) {
  const s = createTown({ context: ["balanced", "industry", "rural"][seed % 3] });
  let r = seed || 1;
  const next = () => (r = (r * 16807) % 2147483647) / 2147483647;
  while (!s.ended && s.completedMonths < months) {
    const list = orders(s);
    for (let i = 0; seed && i < 5; i++) {
      const order = list[Math.floor(next() * list.length)];
      if (!actionInfo(s, order).reason) applyTownAction(s, order);
    }
    advanceTown(s);
    each(s);
  }
  return s;
}

test("the village is called Dalıyarak everywhere it is not named by the player", () => {
  assert.equal(VILLAGE_NAME, "Dalıyarak");
  assert.equal(createTown().name, "Dalıyarak");
  assert.equal(createTown({ name: "   " }).name, "Dalıyarak");
  assert.equal(createTown({ name: " Aşağıova " }).name, "Aşağıova");
  for (const path of [
    "public/games/son-kasaba/app.js",
    "public/games/son-kasaba/sim.js",
    "public/games/son-kasaba/village/words.js",
    "src/components/portal/portal-home.tsx",
    "src/lib/i18n.ts",
  ])
    assert.doesNotMatch(read(path), /Çınarlı/, path);
  assert.match(read("src/components/portal/portal-home.tsx"), /Dalıyarak/);
});

test("every household has a plot of its own, clear of roads, water, square and buildings", () => {
  const homes = Object.values(HOUSES).flat();
  assert.ok(homes.length >= 110, `${homes.length} plots`);
  assert.equal(new Set(homes.map((h) => h.id)).size, homes.length);
  for (const [i, a] of homes.entries()) {
    for (const b of homes.slice(i + 1))
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 6, `houses ${a.id} and ${b.id} share ground`);
    assert.ok(Math.abs(a.x - streamX(a.y)) > 6, `house ${a.id} stands in the stream`);
    assert.ok(
      ((a.x - SQUARE.x) / SQUARE.rx) ** 2 + ((a.y - SQUARE.y) / SQUARE.ry) ** 2 > 1,
      `house ${a.id} stands on the square`,
    );
    assert.ok(Math.abs(a.y - mainRoad(a.x)) > 5, `house ${a.id} stands on the main road`);
    for (const [id, p] of Object.entries(PLACES))
      assert.ok(
        Math.abs(a.x - p.x) > p.w / 2 || Math.abs(a.y - p.y) > p.d / 2,
        `house ${a.id} stands in ${id}`,
      );
  }
  // Every building of the game and every investor has a place on the map.
  assert.deepEqual(Object.keys(PLACES).sort(), BUILDINGS.map((b) => b.id).sort());
  assert.deepEqual(Object.keys(PROJECTS).sort(), INVESTORS.map((i) => i.id).sort());
  assert.ok(ROADS.length > 3);
});

test("the album keeps one small page a month and a page reads back as the same village", () => {
  const s = campaign(5, {
    each(now) {
      const page = now.album[now.album.length - 1],
        kept = readPage(page.r);
      assert.equal(page.m, now.completedMonths);
      assert.equal(kept.population, population(now));
      for (const b of now.buildings) {
        assert.equal(kept.places[b.id].open, b.open, b.id);
        assert.ok(
          Math.abs(kept.places[b.id].condition - b.condition) <= 4,
          `${b.id}: ${kept.places[b.id].condition} for ${b.condition}`,
        );
      }
      assert.ok(Math.abs(kept.metrics.trust - now.metrics.trust) <= 2);
      assert.deepEqual(
        kept.signed.slice().sort(),
        now.investors
          .filter((o) => o.status === "accepted")
          .map((o) => o.id)
          .sort(),
      );
    },
  });
  assert.equal(s.album.length, 25);
  assert.deepEqual(
    s.album.map((p) => p.m),
    Array.from({ length: 25 }, (_, i) => i),
  );
  assert.equal(s.album[0].h, "start");
  assert.ok(JSON.stringify(s.album).length < 2600, `${JSON.stringify(s.album).length} letters`);
  assert.equal(pageOf(s), s.album[24].r);
});

test("the album is a record only: the rules never read it", () => {
  const with_ = createTown(),
    without = createTown();
  while (!with_.ended) {
    without.album = [];
    for (const s of [with_, without]) {
      applyTownAction(s, "civic:support");
      advanceTown(s);
    }
    const [a, b] = [copy(with_), copy(without)];
    delete a.album;
    delete b.album;
    assert.deepEqual(a, b);
  }
});

test("a save from before the album opens, plays on and is recorded from then on", () => {
  const old = campaign(7, { months: 9 });
  delete old.album;
  const back = normalizeTown("son-kasaba", copy(old));
  assert.ok(validateTown(back));
  assert.equal(back.name, old.name, "a village keeps the name it was given");
  assert.deepEqual(
    back.album.map((p) => p.m),
    [9],
  );
  while (!back.ended) advanceTown(back);
  assert.deepEqual(
    back.album.map((p) => p.m),
    Array.from({ length: 16 }, (_, i) => i + 9),
  );
  // The film starts where the record does.
  const plan = filmPlan(back);
  assert.equal(plan.months, 15);
  assert.equal(plan.shots[0].month, 10);
  assert.equal(filmTitle(plan.months, "tr"), "15 ayda köyüm");
  // A page nobody can read is left out; the campaign is not.
  for (const spoil of [
    (a) => (a[3].r = "?"),
    (a) => (a[3].r = 7),
    (a) => (a[3].m = 99),
    (a) => (a[3] = null),
    (a) => a.reverse(),
  ]) {
    const hurt = copy(back);
    spoil(hurt.album);
    const healed = normalizeTown("son-kasaba", hurt);
    assert.ok(healed && validateTown(healed));
    assert.equal(healed.album[healed.album.length - 1].m, 24);
    assert.ok(healed.album.every((p, i, all) => !i || p.m > all[i - 1].m));
    const once = copy(healed.album);
    assert.deepEqual(ensureAlbum(healed), once, "a second reading changes nothing");
  }
});

test("houses go dark when people leave, fall apart with time, and new ones rise when people come", () => {
  const [nobody, you] = futures();
  assert.equal(nobody.pages.length, 25);
  assert.equal(you.pages.length, 25);
  const at = (run, i) => sceneOf(run.pages.slice(0, i + 1), i + 1),
    count = (scene, is) => scene.homes.filter((h) => h.state.is === is).length;
  const first = at(nobody, 0),
    empty = at(nobody, 24),
    full = at(you, 24);
  assert.equal(first.population, 900);
  assert.ok(Math.abs(first.lit - 900 / HOUSEHOLD) <= 3, `${first.lit} lit windows for 900 people`);
  assert.ok(
    empty.population < 450 && empty.lit < first.lit / 1.7,
    `${empty.population} people, ${empty.lit} lit`,
  );
  assert.ok(count(empty, "empty") > 25);
  assert.ok(
    empty.homes.some((h) => h.state.is === "empty" && h.state.months > 9),
    "some have stood empty for long",
  );
  assert.ok(
    full.population > 1100 && full.lit > first.lit + 15,
    `${full.population} people, ${full.lit} lit`,
  );
  assert.equal(count(full, "empty"), 0);
  let rising = 0;
  for (let i = 1; i < 25; i++) rising += count(at(you, i), "new");
  assert.ok(rising > 12, `${rising} houses went up`);
  // Light and people always agree, whatever happens in between.
  const s = campaign(11);
  for (let i = 0; i < 25; i++) {
    const scene = sceneOf(s.album.slice(0, i + 1), i + 1),
      page = readPage(s.album[i].r);
    assert.equal(
      scene.lit,
      Object.values(page.people).reduce((sum, n) => sum + homesFor(n), 0),
      `month ${i}`,
    );
  }
});

test("whatever a month is remembered for can be told in three languages", () => {
  const ids = new Set();
  for (let seed = 1; seed <= 40; seed++)
    for (const p of campaign(seed).album) if (p.h) ids.add(p.h);
  assert.ok(ids.size > 40, `${ids.size} kinds of news`);
  for (const id of ids) {
    assert.ok(newsKnown(id), id);
    for (const lang of LANGS) {
      const text = pageNews(id, -4, lang);
      assert.ok(text.length > 5 && !/[{}]|undefined|null/.test(text), `${id} ${lang}: ${text}`);
    }
    assert.notEqual(pageNews(id, 0, "tr"), pageNews(id, 0, "en"), id);
  }
  assert.equal(pageNews("", 12, "tr"), "12 kişi köye geldi");
  assert.equal(pageNews("", -7, "en"), "7 people left");
  assert.equal(pageNews("", -1, "en"), "1 person left");
  assert.equal(pageNews("", 0, "pl"), "Nikt nie przyjechał, nikt nie wyjechał");
  assert.deepEqual(
    [1, 11, 12, 13, 24].map((m) => monthName(m, "tr")),
    ["Mart", "Ocak", "Şubat", "Mart", "Şubat"],
  );
  for (const lang of LANGS)
    for (const [id, text] of Object.entries(boardsFor("Iğdırlı İncik", lang)))
      assert.ok(text.length && !/[{}]/.test([text].flat().join()), `${id} ${lang}`);
  assert.match(
    boardsFor("Iğdırlı İncik", "tr").school,
    /IĞDIRLI İNCİK OKULU/,
    "capitals follow Turkish",
  );
});

test("every request stands at a door and is brought by somebody we know", () => {
  const places = new Map();
  for (const e of EVENTS) {
    const place = placeOf(e),
      who = askerOf(e);
    assert.ok(PLACES[place], `${e.id}: ${place}`);
    assert.ok(
      NPCS.some((n) => n.id === who),
      `${e.id}: ${who}`,
    );
    places.set(place, (places.get(place) || 0) + 1);
  }
  assert.equal(places.size, 13, "no building is left without a request");
  assert.ok(Math.max(...places.values()) < EVENTS.length / 3, "they are spread over the village");
});

test("people talk about what is really going on, in three languages", () => {
  assert.ok(VOICES.length >= 45);
  for (const [at, ...rest] of VOICES) {
    assert.ok(PLACES[at], at);
    const [tr, en, pl, when] = rest;
    for (const text of [tr, en, pl])
      assert.ok(typeof text === "string" && text.length > 8 && text.length < 72, `${at}: ${text}`);
    assert.notEqual(tr, en);
    assert.notEqual(en, pl);
    assert.ok(when === undefined || typeof when === "function");
  }
  assert.equal(new Set(VOICES.map((v) => v[1])).size, VOICES.length);
  const heardWhile = (s) => {
    const out = new Set();
    for (let i = 0; i < 1500; i++) out.add(nextVoice(s, { random: () => (i + 0.5) / 1500 }).row[0]);
    return out;
  };
  const closed = "Zil çalmayınca sabah olmuyor.",
    ball = "Top yine dereye kaçtı!",
    stork = "Bacada leylek var, içeride kimse yok.",
    s = createTown();
  assert.ok(heardWhile(s).has(ball) && !heardWhile(s).has(closed));
  assert.ok(heardWhile(s).has(stork), "storks are back in March, and the factory is closed");
  s.buildings.find((b) => b.id === "school").open = false;
  assert.ok(heardWhile(s).has(closed) && !heardWhile(s).has(ball));
  s.month = 11;
  assert.ok(!heardWhile(s).has(stork), "no storks in January");
  s.month = 2;
  s.buildings.find((b) => b.id === "factory").open = true;
  assert.ok(!heardWhile(s).has(stork), "no storks on a chimney that smokes");
  // Nobody talks over a request, and nobody repeats what was just said.
  for (let i = 0; i < 200; i++)
    assert.notEqual(nextVoice(s, { busy: ["cafe", "hall"], random: () => i / 200 }).at, "cafe");
  const heard = [];
  for (let i = 0; i < 12; i++) {
    const voice = nextVoice(s, { heard, random: () => 0.37 });
    assert.ok(!heard.includes(voice.index));
    heard.push(voice.index);
  }
});

test("the film tells the whole campaign in a quarter of a minute", () => {
  for (const seed of [0, 1, 2, 3, 4]) {
    const s = campaign(seed),
      { shots, people, start, now, months } = filmPlan(s);
    assert.equal(months, 24);
    assert.deepEqual([start, now], [900, population(s)]);
    assert.equal(people.length, 25);
    assert.equal(shots.length, 26);
    assert.equal(shots[0].kind, "title");
    assert.equal(shots[25].kind, "end");
    assert.deepEqual(
      shots.slice(1, 25).map((x) => x.month),
      Array.from({ length: 24 }, (_, i) => i + 1),
    );
    assert.deepEqual(
      shots.slice(1, 25).map((x) => x.upTo),
      Array.from({ length: 24 }, (_, i) => i + 1),
    );
    const told = shots.flatMap((x, i) => (x.news ? [i] : []));
    assert.ok(told.length >= 3 && told.length <= 7, `${told.length} pieces of news`);
    assert.ok(
      told.every((i, k) => !k || i - told[k - 1] > 1),
      "news has time to be read",
    );
    const seconds = shots.reduce((sum, x) => sum + x.delay, 0) / 1000;
    assert.ok(seconds > 11 && seconds < 18, `${seconds} seconds`);
  }
  // Four looks, one for each season, and it never rains in the film.
  const looks = Array.from({ length: 25 }, (_, i) => lookOf(i + 1));
  assert.equal(new Set(looks).size, 4);
  assert.ok(looks.every((m) => !isWet(m)));
  assert.deepEqual(looks.slice(0, 12), looks.slice(12, 24));
  // Mid-campaign it covers what has happened so far.
  const half = filmPlan(campaign(3, { months: 9 }));
  assert.equal(half.shots.length, 11);
  assert.equal(filmTitle(half.months, "en"), "My village in 9 months");
  assert.equal(filmTitle(24, "tr"), "24 ayda köyüm");
  assert.equal(filmTitle(1, "en"), "My village in 1 month");
  assert.deepEqual(
    [1, 3, 5, 12, 22, 24].map((n) => filmTitle(n, "pl").split(" ").pop()),
    ["miesiąc", "miesiące", "miesięcy", "miesięcy", "miesiące", "miesiące"],
  );
  assert.equal(filmEnd({ start: 900, now: 387 }, "tr"), "900 kişiydik, 387 kişi kaldık.");
  assert.equal(filmEnd({ start: 900, now: 1233 }, "tr"), "900 kişiydik, 1.233 kişi olduk.");
  assert.equal(filmEnd({ start: 900, now: 1233 }, "en"), "There were 900 of us. Now we are 1,233.");
  assert.ok(FILM_SIZES.every(([w, h]) => w * 5 === h * 4) && FILM_LIMIT <= 3_000_000);
  assert.equal(ADDRESS, "tariklab.com/oyna/son-koy-manager");
});

test("the encoder is the published gifenc, it is asked for only when a film is made, and everything stays on the device", () => {
  const code = readFileSync(
    new URL("../public/vendor/gifenc/gifenc-1.0.3.esm.js", import.meta.url),
  );
  assert.equal(
    createHash("sha256").update(code).digest("hex"),
    "217761244379253ba5815510d3048a4fb1f4c4dbe9fb51a5cfbfe26f34eec093",
  );
  assert.match(read("public/vendor/gifenc/LICENSE"), /MIT/);
  assert.match(read("docs/ip/THIRD_PARTY_NOTICES.md"), /gifenc/);
  const film = read("public/games/son-kasaba/village/film.js");
  assert.match(film, /await import\("\.\.\/\.\.\/\.\.\/vendor\/gifenc\/gifenc-1\.0\.3\.esm\.js"\)/);
  assert.doesNotMatch(film, /^import .*gifenc/m);
  assert.match(read("public/games/son-kasaba/app.js"), /await import\("\.\/village\/film\.js"\)/);
  for (const name of [
    "film",
    "village",
    "painting",
    "pins",
    "picture",
    "places",
    "homes",
    "nature",
    "projects",
    "album",
    "voices",
    "words",
  ])
    assert.doesNotMatch(
      read(`public/games/son-kasaba/village/${name}.js`),
      /fetch\(|XMLHttpRequest|sendBeacon|https?:\/\/(?!www\.w3\.org)/,
      `${name}.js asks nobody for anything`,
    );
});

const WORLD = ["vec", "gl", "glsl", "kit", "land", "homes", "places", "props", "rides", "green", "life", "hours", "camera", "world", "theatre"];
test("the 3D village is the game's own code: no library, no picture files, nobody is asked", () => {
  for (const name of WORLD) {
    const code = read(`public/games/son-kasaba/world/${name}.js`);
    assert.doesNotMatch(code, /fetch\(|XMLHttpRequest|sendBeacon|https?:\/\/|\.(?:png|jpe?g|glb|gltf|hdr|webp)["']/, name);
    assert.doesNotMatch(code, /from "(?!\.{1,2}\/)/, `${name} imports a package`);
  }
  // It is asked for only where there is a card for it; the painter only where there is none.
  const chooser = read("public/games/son-kasaba/village/village.js");
  assert.match(chooser, /await import\("\.\.\/world\/theatre\.js"\)/);
  assert.match(chooser, /await import\("\.\/painting\.js"\)/);
  assert.doesNotMatch(chooser, /^import .*(?:theatre|painting)/m);
});

test("the 3D village stays within what a desk and a phone can draw", async () => {
  const world = `${base}world/`,
    [{ Kit }, { buildHomes, PLOTS, homeId }, { buildPlaces, LAST_ID }, { buildLand }, land, { forest, TREES }, { LEVELS }] = await Promise.all(
      ["kit", "homes", "places", "props", "land", "green", "world"].map((name) => import(`${world}${name}.js`)),
    );
  assert.ok(LAST_ID <= 64, `${LAST_ID} numbers before the houses begin`);
  const homes = new Kit(),
    others = new Kit();
  buildHomes(homes);
  buildPlaces(others);
  buildLand(others);
  const lived = new Set(PLOTS.flatMap((home) => [homeId(home, "house"), homeId(home, "life")]));
  let standing = 0;
  for (let i = 0; i < homes.i.length; i += 3) if (lived.has(homes.o[homes.i[i]])) standing++;
  const faces = ({ index }) => index.length / 3,
    trees = (small, share) =>
      forest().reduce((sum, { near, low, high }, kind) => {
        const [close, far] = [faces(TREES[kind](!small)), faces(TREES[kind](false))];
        return sum + near.many * close + (low.many + high.many) * share * far;
      }, 0),
    all = (small, level) => standing + others.i.length / 3 + faces(land.nearLand(small ? 2.2 : 1.6)) + faces(land.farLand(small)) + faces(land.crops(small)) + trees(small, LEVELS[level].woods);
  const [desk, phone, weak] = [all(false, "high"), all(true, "medium"), all(true, "low")];
  assert.ok(desk < 750_000, `${Math.round(desk)} triangles on a desk`);
  assert.ok(phone < 370_000, `${Math.round(phone)} triangles on a phone`);
  // A weaker card gets thinner woods, smaller shadows and fewer points.
  assert.ok(weak < phone && phone < desk);
  for (const key of ["points", "shadow", "taps", "woods", "samples"]) assert.ok(LEVELS.low[key] < LEVELS.high[key], key);
});

test("the camera stands still for whoever asked for less motion, and keeps the village in the free part", async () => {
  const { createCamera, SHOTS, shotOf } = await import(`${base}world/camera.js`),
    camera = createCamera();
  camera.goTo(SHOTS.home, 0);
  camera.setFree({ x0: 0.1, y0: 0.1, x1: 0.68, y1: 0.86 }, true);
  camera.point(0.8, -0.6);
  const first = camera.step(0, 1.6, true);
  for (let i = 0; i < 40; i++) assert.deepEqual(camera.step(0.3, 1.6, true).eye, first.eye);
  // The point looked at lies in the middle of what the panels leave.
  assert.ok(Math.abs((1 - first.shift[0]) / 2 - 0.39) < 1e-9 && Math.abs((1 + first.shift[1]) / 2 - 0.48) < 1e-9);
  const moving = createCamera();
  moving.goTo(SHOTS.home, 0);
  const before = moving.step(0.1, 1.6).eye;
  for (let i = 0; i < 60; i++) moving.step(0.1, 1.6);
  assert.notDeepEqual(moving.step(0.1, 1.6).eye, before);
  for (const id of Object.keys(PLACES)) {
    const shot = shotOf(id);
    assert.ok(shot.far > 30 && shot.far < 130 && Math.abs(shot.yaw) <= 44, id);
  }
});

test("the months stand in one row, and the goal beside them", () => {
  const s = campaign(3, { months: 7 }),
    row = reading("tr", () => monthStrip(s));
  assert.equal(row.match(/<li /g).length, 24);
  assert.equal(row.match(/data-look=/g).length, 7);
  assert.equal(row.match(/is-now/g).length, 1);
  assert.match(reading("tr", () => goalLine(s)), /class="goal-marks"[^>]*aria-label="En iyi son için 6 hedeften \d tanesi tamam"/);
  assert.equal(reading("en", () => monthStrip(campaign(3))).match(/data-look=/g).length, 24);
});

test("the page asks for everything the first picture needs in one round", () => {
  const html = read("public/games/son-kasaba/index.html"),
    page = new URL("https://x/games/son-kasaba/index.html"),
    asked = [...html.matchAll(/<link rel="modulepreload" href="([^"]+)"/g)].map(
      (m) => new URL(m[1], page).pathname,
    ),
    needed = new Set();
  const walk = (path) => {
    if (needed.has(path)) return;
    needed.add(path);
    for (const m of read(`public${path}`).matchAll(
      /^(?:import|export)[^;]*?from\s+["'](\.[^"']+)["']/gms,
    ))
      walk(new URL(m[1], `https://x${path}`).pathname);
  };
  walk("/games/son-kasaba/app.js");
  const own = [...needed].filter(
    (path) => path.startsWith("/games/son-kasaba/") && !path.endsWith("/app.js"),
  );
  assert.deepEqual(
    own.filter((path) => !asked.includes(path)),
    [],
    "a module that is found late",
  );
  assert.deepEqual(
    asked.filter((path) => !needed.has(path)),
    [],
    "a module nobody needs yet",
  );
  assert.ok(!asked.some((path) => /film|gifenc/.test(path)));
  for (const [, file] of html.matchAll(/<link rel="preload" href="\.\/([^"]+)" as="font"/g))
    assert.match(
      read("public/games/son-kasaba/style.css"),
      new RegExp(`url\\("\\./${file.replace(/[.]/g, "\\.")}"\\)`),
      file,
    );
});

test("an offer on the table shows exactly what the signature does", () => {
  for (const { id } of INVESTORS)
    for (const negotiated of [false, true]) {
      const s = createTown();
      s.month = 12;
      s.progression.stage = "regional";
      Object.assign(
        s.investors.find((o) => o.id === id),
        { status: "offered", negotiated },
      );
      for (const key of Object.keys(s.metrics)) s.metrics[key] = 50;
      const shown = signingEffects(s, id),
        before = copy(s);
      assert.equal(actionInfo(s, `investor:${id}:accept`).reason, null, id);
      assert.ok(applyTownAction(s, `investor:${id}:accept`));
      assert.equal(s.budget - before.budget, shown.budget, `${id} grant`);
      for (const [key, value] of Object.entries(shown))
        if (key in before.metrics)
          assert.equal(
            s.metrics[key] - before.metrics[key],
            Math.max(-50, Math.min(50, value)),
            `${id} ${key}`,
          );
    }
});

test("the pins of the map carry the state of the thirteen buildings and the open requests", () => {
  const s = createTown(),
    pins = reading("tr", () => pinsFor(s));
  assert.deepEqual(pins.map((p) => p.id).sort(), BUILDINGS.map((b) => b.id).sort());
  assert.equal(pins.find((p) => p.id === "factory").tone, "closed");
  const open = s.events.filter((e) => e.status === "open");
  assert.equal(
    pins.filter((p) => p.request).length,
    new Set(open.map((e) => placeOf(EVENTS.find((d) => d.id === e.id)))).size,
  );
  for (const p of pins) assert.ok(p.icon.startsWith("<svg") && p.title.includes("/100"), p.id);
  assert.equal(
    reading("en", () => pinsFor(campaign(2))).filter((p) => p.request).length,
    0,
    "nobody waits at a door after the end",
  );
});

test("no screen prints a code instead of a name, whatever became of the village", () => {
  const codes = new RegExp(
    `(?<![\\w:/"'-])(?:${[...Object.keys(ENDINGS), "service-board", "market-desk", "planning-office", "social-council", "town-charter", "trades", "newcomers", "emergency", "municipal"].join("|")})(?![\\w-])`,
  );
  const seen = new Set();
  for (let seed = 0; seed <= 30; seed++) {
    const s = campaign(seed);
    seen.add(s.ending.id);
    for (const [screen] of [...NAV, ["place"]]) {
      s.ui.screen = screen;
      s.ui.place = "school";
      const words = reading("tr", () => townPanel(s)).replace(/<[^>]*>/g, " ");
      assert.doesNotMatch(words, codes, `${screen}: ${words.match(codes)?.[0]}`);
      assert.doesNotMatch(words, /undefined|NaN|\[object/, screen);
    }
    for (const app of [null, "messages", "contacts", "contacts:cem", "map", "bank", "market", "luck"])
      for (const month of [s, campaign(seed, { months: 3 })])
        for (const lang of ["tr", "en", "pl"]) {
          const words = reading(lang, () => phoneHtml({ ...month, vehicles: ["tractor"] }, app)).replace(/<[^>]*>/g, " ");
          assert.doesNotMatch(words, /undefined|NaN|\[object/, `phone ${app}`);
          if (lang === "tr") assert.doesNotMatch(words, codes, `phone ${app}`);
        }
    assert.match(
      reading("tr", () => townPanel({ ...s, ui: { screen: "report" } })),
      /class="final-file"[\s\S]*class="epilogue"[\s\S]*id="film-open"/,
    );
  }
  assert.ok(seen.size >= 3, [...seen].join());
});

test("what the map says about a decision is what the decision did, in three languages", () => {
  const dictionary = JSON.parse(read("public/i18n/pl/son-kasaba.json")).exact,
    known = new Set(Object.keys(PLACES));
  let told = 0;
  for (let seed = 1; seed <= 6; seed++)
    campaign(seed, {
      each(now) {
        for (const order of orders(now)) {
          if (order === "advance" || actionInfo(now, order).reason) continue;
          const after = copy(now);
          assert.equal(applyTownAction(after, `${order}@${now.month}`), true, order);
          const deed = reading("en", () => deedOf(order, now, after));
          assert.ok(known.has(deed.place), `${order}: ${deed.place}`);
          assert.ok(["work", "good", "word", "quiet"].includes(deed.mood), order);
          assert.ok(deed.lines.length <= 3);
          for (const { text } of deed.lines) {
            told++;
            assert.doesNotMatch(text, /undefined|NaN/, order);
            const name = text.replace(/ [+−-]?[\d.,]+$/, "");
            // These carry their Polish with them.
            assert.ok(["Trust", "Open", "Closed"].includes(name) || dictionary[name], `${order}: no Polish for "${name}"`);
          }
          if (order.startsWith("repair:")) {
            const id = order.slice(7),
              gain = Math.round(after.buildings.find((b) => b.id === id).condition - now.buildings.find((b) => b.id === id).condition);
            assert.equal(deed.place, id);
            if (gain) assert.match(deed.lines[0].text, new RegExp(`\\+${gain}$`));
          }
        }
      },
    });
  assert.ok(told > 500, `${told} lines`);
});

test("every sentence of the game has its Polish", () => {
  const dictionary = JSON.parse(read("public/i18n/pl/son-kasaba.json"));
  const context = {
    localStorage: { getItem: () => "en" },
    location: { pathname: "/games/son-kasaba/index.html" },
    fetch: async () => ({ ok: true, json: async () => dictionary }),
  };
  context.window = context;
  context.addEventListener = () => {};
  context.document = { currentScript: { getAttribute: () => "son-kasaba" }, addEventListener() {} };
  vm.runInNewContext(read("public/i18n/pl-body.js"), context);
  return context.tlabPlBody.ready().then(() => {
    const sentences = new Map(),
      add = (pair, where) =>
        Array.isArray(pair) &&
        pair.length === 2 &&
        pair.every((x) => typeof x === "string") &&
        /[A-Za-z]{2}/.test(pair[1]) &&
        sentences.set(pair[1], where),
      dig = (value, where, known = new Set()) => {
        if (!value || typeof value !== "object" || known.has(value)) return;
        known.add(value);
        add(value, where);
        for (const [key, x] of Object.entries(value)) dig(x, `${where}.${key}`, known);
      };
    dig({ ...data }, "data");
    dig(HELP_SECTIONS, "help");
    for (let seed = 1; seed <= 24; seed++) {
      const s = campaign(seed, {
        each(now) {
          for (const order of orders(now)) {
            const { label, reason } = actionInfo(now, order);
            add(label, order);
            add(reason, order);
          }
          const { urgent, invest } = triage(now);
          for (const x of [...urgent, ...invest]) {
            add(x.label, "triage");
            add(x.reason, "triage");
          }
        },
      });
      for (const row of [...s.history, ...s.openCases, ...s.pending]) add(row.text, "ledger");
      for (const n of s.npcs) for (const m of n.memory) add(m.text, "memory");
    }
    assert.ok(sentences.size > 1300, `${sentences.size} sentences`);
    const missing = [...sentences].filter(
      ([text]) => text !== "Hotel" && context.tlabPlBody.translate(text) == null,
    );
    assert.deepEqual(missing, []);
  });
});

test("say() fills its holes and never leaves one behind", () => {
  assert.equal(say(["{a} ve {b}", "{a} and {b}", "{a} i {b}"], { a: 1, b: 2 }, "pl"), "1 i 2");
  assert.equal(say(["Yalnız Türkçe"], {}, "pl"), "Yalnız Türkçe");
});
