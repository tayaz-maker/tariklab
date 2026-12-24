// TC SIM: Boardworld's city table: the maps it is drawn from, the moves it suggests and the
// rules of the screen around it. The WebGL scene itself is exercised in a real browser.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { buildTableThree, tableVendorPath, TABLE_THREE_EXPORTS } from "./boardworld-three-vendor.mjs";
import { sha256 } from "./three-vendor-build.mjs";
import { EVENTS } from "../public/games/tc-sim-boardworld/content.mjs";
import { DISTRICTS } from "../public/games/tc-sim-boardworld/expansion-geography.mjs";
import { titleOf } from "../public/games/tc-sim-boardworld/icons.mjs";
import { cityOf, readTablePrefs, saveTablePrefs } from "../public/games/tc-sim-boardworld/masa-scene.mjs";
import { clampView, distanceFor, freePart, NEAREST, placeLabels } from "../public/games/tc-sim-boardworld/masa/view.mjs";
import { advanceMove, openDecisions, suggestMoves } from "../public/games/tc-sim-boardworld/suggest.mjs";
import { chooseLanguage, translateText } from "../public/games/tc-sim-boardworld/i18n.mjs";
import { rowsOf } from "../public/games/tc-sim-boardworld/daramcik-ui.mjs";
import { AREAS, areaOf, PHONE_PAGES, pageName } from "../public/games/tc-sim-boardworld/masa-ui.mjs";
import { APPS, renderPhoneHome } from "../public/games/tc-sim-boardworld/phone.mjs";
import { careMoves, pulseOf, renderWatch, watchAlert } from "../public/games/tc-sim-boardworld/watch.mjs";
import { createGame, getActions, getClock, loadExpansionRuntime, resolveAction } from "../public/games/tc-sim-boardworld/engine.mjs";

const game = new URL("../public/games/tc-sim-boardworld/", import.meta.url);
const read = (name) => readFileSync(new URL(name, game), "utf8");
const cities = Object.fromEntries(
  await Promise.all(["istanbul", "ankara", "izmir"].map(async (id) => [id, (await import(new URL(`masa/geo-${id}.mjs`, game).href)).default])),
);
/** Rings are stored as a first point and steps from it, in tenths of a table unit. */
const decode = (ring) => {
  const out = [];
  let x = 0, y = 0;
  for (let i = 0; i < ring.length; i += 2) out.push([(x += ring[i]) / 10, (y += ring[i + 1]) / 10]);
  return out;
};
const inRing = (ring, x, y) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i], [c, d] = ring[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
};
const shapes = Object.fromEntries(
  Object.entries(cities).map(([city, geo]) => [city, Object.entries(geo.tiles).map(([id, tile]) => ({ id, name: tile.n, centre: tile.c, parts: tile.p.map((part) => part.map(decode)) }))]),
);
for (const district of Object.values(shapes).flat()) {
  const points = district.parts.flat(2), xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  district.box = [xs.reduce((a, b) => Math.min(a, b)), ys.reduce((a, b) => Math.min(a, b)), xs.reduce((a, b) => Math.max(a, b)), ys.reduce((a, b) => Math.max(a, b))];
}
const districtsAt = (city, x, y) =>
  shapes[city]
    .filter(({ box, parts }) => x >= box[0] && y >= box[1] && x <= box[2] && y <= box[3] && parts.some(([outer, ...holes]) => inRing(outer, x, y) && !holes.some((h) => inRing(h, x, y))))
    .map((d) => d.id);

test("every district of the game is drawn once, under its own name, in its own city", () => {
  const drawn = Object.entries(shapes).flatMap(([city, list]) => list.map((d) => ({ ...d, city })));
  assert.deepEqual(drawn.map((d) => d.id).sort(), DISTRICTS.map((d) => d.id).sort());
  for (const district of DISTRICTS) {
    const tile = drawn.find((d) => d.id === district.id), [w, h] = cities[tile.city].size;
    assert.equal(tile.city, district.cityId, district.id);
    assert.equal(cityOf(district.id), district.cityId, district.id);
    assert.equal(tile.name, district.name, district.id);
    assert.deepEqual(districtsAt(tile.city, ...tile.centre), [district.id], `${district.name}: the plate stands on its own ground`);
    for (const [x, y] of tile.parts.flat(2)) assert.ok(x >= -1 && y >= -1 && x <= w + 1 && y <= h + 1, `${district.name}: stays on the table`);
  }
});

test("neighbouring districts meet without covering each other", () => {
  for (const [city, geo] of Object.entries(cities)) {
    let land = 0, shared = 0;
    for (let x = 2; x < geo.size[0]; x += 5) for (let y = 2; y < geo.size[1]; y += 5) {
      const here = districtsAt(city, x, y).length;
      land += here > 0;
      shared += here > 1;
    }
    assert.ok(land > 1500, `${city}: districts cover the table`);
    assert.ok(shared / land < 0.002, `${city}: ${shared} of ${land} points belong to two districts`);
  }
});

test("landmarks stand in their real districts and at their real distances", () => {
  // Coordinates of the places themselves (WGS84), independent of the map data the table was drawn from.
  const places = {
    istanbul: { galata: ["istanbul:beyoglu", 41.02563, 28.97417], ayasofya: ["istanbul:fatih", 41.00858, 28.98016], topkapi: ["istanbul:fatih", 41.01152, 28.98338], kapalicarsi: ["istanbul:fatih", 41.01068, 28.96805], yedikule: ["istanbul:fatih", 40.99306, 28.92306], dolmabahce: ["besiktas", 41.0391, 29.00047], rumelihisari: ["istanbul:sariyer", 41.08472, 29.05611], kizkulesi: [null, 41.02108, 29.00412] },
    ankara: { anitkabir: ["ankara:cankaya", 39.92508, 32.83697], atakule: ["ankara:cankaya", 39.88588, 32.85602], kocatepe: ["ankara:cankaya", 39.91675, 32.86056], kulliye: ["ankara:yenimahalle", 39.93083, 32.79889], gar: ["ankara:altindag", 39.93639, 32.84361] },
    izmir: { saatkulesi: ["izmir:konak", 38.4189, 27.1287], kadifekale: ["izmir:konak", 38.41389, 27.14556], agora: ["izmir:konak", 38.41861, 27.13861] },
  };
  for (const [city, list] of Object.entries(places)) {
    const geo = cities[city], spots = [], middle = Object.values(list)[0][1];
    for (const [name, [district, lat, lon]] of Object.entries(list)) {
      const mark = geo.marks.find((m) => m[0] === name);
      assert.ok(mark, `${city}: ${name} is on the table`);
      assert.deepEqual(districtsAt(city, mark[1], mark[2]), district ? [district] : [], `${city}: ${name}`);
      spots.push({ name, x: mark[1] * geo.metres, y: mark[2] * geo.metres, east: lon * 111320 * Math.cos((middle * Math.PI) / 180), north: lat * 110950 });
    }
    for (const a of spots) for (const b of spots) if (a.name < b.name) {
      const drift = Math.hypot(b.x - a.x - (b.east - a.east), b.y - a.y + (b.north - a.north));
      assert.ok(drift < 130, `${city}: ${a.name} to ${b.name} is ${Math.round(drift)} m off`);
    }
  }
});

test("the straits are open water, crossed by three bridges and the ferry lines", () => {
  const { spans, ferry, size } = cities.istanbul;
  const bridges = spans.filter(([kind]) => kind.startsWith("kopru"));
  assert.equal(bridges.length, 3, "15 Temmuz, Fatih Sultan Mehmet and Yavuz Sultan Selim");
  for (const [kind, x1, y1, x2, y2] of bridges) {
    assert.deepEqual(districtsAt("istanbul", (x1 + x2) / 2, (y1 + y2) / 2), [], `${kind}: water under the middle`);
    assert.ok(Math.hypot(x2 - x1, y2 - y1) * cities.istanbul.metres > 650, `${kind}: reaches from shore to shore`);
  }
  assert.ok(ferry.length >= 8, "ferry lines are drawn");
  for (const line of ferry) for (let i = 0; i < line.length; i += 2)
    assert.ok(line[i] >= -400 && line[i + 1] >= -400 && line[i] <= size[0] * 10 + 400 && line[i + 1] <= size[1] * 10 + 400, "a ferry line leaves the table");
});

test("the camera stays over the table and labels never touch", () => {
  const table = { W: 1000, H: 736 }, free = { w: 390, h: 300 };
  for (const d of [1, 200, 900, 9000]) for (const x of [-4000, 0, 4000]) for (const z of [-4000, 0, 4000]) {
    const view = clampView({ d, x, z }, table, free);
    assert.ok(view.d >= NEAREST && view.d <= Math.max(NEAREST, distanceFor(table.W * 1.13, table.H * 1.22, free)) + 1e-6);
    assert.ok(Math.abs(view.x) <= table.W / 2 && Math.abs(view.z) <= table.H / 2);
  }
  const rows = Array.from({ length: 60 }, (_, i) => ({ x: 40 + ((i * 53) % 320), y: 40 + ((i * 37) % 240), w: 70, h: 24, weight: i % 7, distance: i }));
  const shown = [...placeLabels(rows, { left: 0, top: 0, right: 390, bottom: 300 })];
  assert.ok(shown.length > 3 && shown.length <= 14);
  for (const a of shown) for (const b of shown) if (a !== b)
    assert.ok(Math.abs(a.x - b.x) >= 70 || Math.abs(a.y - b.y) >= 24, "two names share a spot");
});

test("in a low gap the pin sinks so that its name plate still fits above it", () => {
  const phone = { w: 390, h: 632, left: 0, right: 0 };
  for (const [top, bottom] of [[91, 434], [91, 456], [150, 300]]) {
    const free = freePart({ ...phone, top, bottom }), middle = (top + phone.h - bottom) / 2;
    assert.ok(free.y >= middle && free.y <= middle + 16 && free.x === 195);
    // The plate is 27 px high and stands 15 px above the pin.
    const plate = { x: free.x, y: free.y - 15, w: 90, h: 27, weight: 1, distance: 0 };
    assert.equal(placeLabels([plate], { left: 4, top: top + 2, right: 386, bottom: phone.h - bottom - 4 }).size, 1, `${phone.h - bottom - top} px of map name the district`);
  }
  assert.equal(freePart({ ...phone, top: 100, bottom: 200 }).y, 266, "where there is room the pin stands in the middle");
});

test("a broken or unavailable browser store leaves the map on automatic", () => {
  const auto = { map: "auto", quality: "auto", motion: "auto" };
  assert.deepEqual(readTablePrefs({ getItem: () => "{broken" }), auto);
  assert.deepEqual(readTablePrefs({ getItem: () => { throw new Error("denied"); } }), auto);
  assert.deepEqual(readTablePrefs({ getItem: () => '{"map":"4d","quality":"low"}' }), { ...auto, quality: "low" });
  assert.doesNotThrow(() => saveTablePrefs(auto, { setItem: () => { throw new Error("full"); } }));
});

test("the vendored three.js subset is the build script's output and names every class the table uses", async () => {
  const used = new Set();
  for (const file of readdirSync(new URL("masa/", game)).filter((name) => /^(table|models|shaders|light)\.mjs$/.test(name)))
    for (const [, name] of read(`masa/${file}`).matchAll(/\bT\.([A-Z]\w+)/g)) used.add(name);
  assert.deepEqual([...used].filter((name) => !TABLE_THREE_EXPORTS.includes(name)), [], "missing from the subset");
  assert.equal(sha256(readFileSync(tableVendorPath(), "utf8")), sha256(await buildTableThree()));
  assert.match(readFileSync(fileURLToPath(new URL("masa/ARCHIVO-OFL.txt", game)), "utf8"), /SIL OPEN FONT LICENSE/i);
});

test("the rack stays out of stories and never doubles the big button", async () => {
  await loadExpansionRuntime();
  let state = createGame({ name: "Deniz", scenario: "newcomer", seed: 11, expansion: true, startingDistrict: "kadikoy", lifePath: "ordinary" });
  for (let move = 0; move < 60; move++) {
    const actions = getActions(state), { hour } = getClock(state), advance = advanceMove(actions, hour);
    const rack = suggestMoves(state, actions, { hour, besides: advance?.id });
    assert.ok(rack.length <= 3);
    assert.equal(new Set(rack.map((a) => a.id)).size, rack.length);
    for (const action of rack) {
      assert.ok(!action.disabled, action.id);
      assert.notEqual(action.id, advance?.id);
      assert.doesNotMatch(action.id, /^(story|systemic|society|event):|^(resign|career:notice)|^calendar:(accept|decline)/);
    }
    const next = actions.find((a) => !a.disabled && a.id.startsWith("event:")) || rack[0] || advance;
    if (!next) break;
    state = resolveAction(state, next.id).state;
  }
  assert.ok(getClock(state).day > 2, "following the rack moves a life forward");
});

test("only decisions that can be answered from here stop the big button", () => {
  const emergent = { events: [{ status: "active", actionIds: ["systemic:1:a"] }, { status: "active", actionIds: ["systemic:2:a"] }, { status: "resolved", actionIds: [] }] };
  const stories = [{ id: "roof", status: "active" }, { id: "table", status: "waiting" }];
  const here = [{ id: "systemic:1:a" }, { id: "story:roof:fix" }], elsewhere = [{ id: "story:roof:fix", disabled: true }, { id: "wait:60" }];
  assert.deepEqual(openDecisions({}, { emergent, stories, actions: here }), { events: 0, city: 1, stories: 1, offers: 0 });
  assert.deepEqual(openDecisions({}, { emergent, stories, actions: elsewhere }), { events: 0, city: 0, stories: 0, offers: 0 });
  assert.equal(advanceMove([{ id: "calendar:next", disabled: true }, { id: "wait:60" }], 12).id, "wait:60", "time can still move on");
});

test("a translated sentence never swallows the ones around it", async () => {
  await chooseLanguage("en");
  try {
    assert.equal(translateText("Karşı teklif var. Bu zaman, kabul edene kadar takviminde kesinleşmez."), "There is a counter-offer. This time is not fixed in your calendar until you accept it.");
    const story = translateText("Bakım payını üstlen. 360 TL; Leyla güven +6. Dört gün sonra işi kontrol etmen gerekir.");
    assert.doesNotMatch(story, /^Requires /);
    assert.doesNotMatch(story, /[ğışçöü]/i);
  } finally {
    await chooseLanguage("tr");
  }
});

test("answers, family moves, the ledger and save messages have words in every language", async () => {
  const world = await import(new URL("expansion-ui.mjs", game).href);
  const messages = [...read("persistence.mjs").matchAll(/"([^"\n]*[ıığşİĞŞ][^"\n]*\.)"/g)].map((m) => m[1]);
  assert.ok(messages.length >= 9, "the save module's messages are found");
  try {
    for (const language of ["en", "pl"]) {
      await chooseLanguage(language);
      for (const event of EVENTS) for (const choice of event.choices) {
        const told = translateText(`${event.name}: ${choice.label}.`);
        assert.equal(told, `${translateText(event.name)}: ${translateText(choice.label)}.`, `${language}: ${event.name}`);
        assert.notEqual(translateText(event.name), event.name);
        assert.notEqual(translateText(choice.label), choice.label);
      }
      for (const message of messages) assert.notEqual(translateText(message), message, `${language}: ${message}`);
      for (const line of ["Evlat edinme başvurusu", "Aile bütçesine 250 TL ayır", "Çocuk bakımı ve okul gideri", "Konut sözleşmesi · kira", "Emekli aylığı", "Ada ve Can boşandı.", "Kiracı konutu teslim etti."])
        assert.notEqual(world.localizeExpansionOutcome(line, language), line, `${language}: ${line}`);
      assert.doesNotMatch(world.localizeExpansionOutcome("Aile büyüğü ile zaman geçirip aile desteğini güçlendirdin.", language), /büyüğü/);
      // A first sentence the catalogue knows together with its title is not torn apart.
      assert.doesNotMatch(translateText("Bulundurma ruhsatı: 21 yaş, temiz sabıka, sağlık raporu ve 3.500 TL harç. Dairelerde tanıdığı olan daha kısa bekler."), /sabıka|bekler/);
    }
    assert.equal(titleOf("Beşiktaş · plac dzielnicy · idź").verb, "Idź", "Polish capitals carry no Turkish dot");
  } finally {
    await chooseLanguage("tr");
  }
  assert.equal(titleOf("Kadıköy · iş merkezi · git").title, "İş merkezi");
});
test("the page follows the phone: zoom allowed, no fixed heights, no sticky hover, no small print", () => {
  const html = read("index.html"), css = ["style.css", "table.css", "sections.css", "phone.css"].map(read).join("\n");
  assert.match(html, /viewport-fit=cover/);
  assert.doesNotMatch(html, /user-scalable\s*=\s*no|maximum-scale/);
  assert.equal(css.match(/\b100vh\b/g).length, css.match(/height: 100vh;\s+height: 100dvh;/g).length, "100vh only as the fallback before 100dvh");
  // Every hover style lives in a media query that asks for a pointer that can hover.
  let depth = 0, hoverMedia = -1;
  for (const line of css.split("\n")) {
    if (/@media[^{]*\(hover: hover\)/.test(line)) hoverMedia = depth;
    if (/:hover/.test(line)) assert.ok(hoverMedia >= 0, `hover outside its media query: ${line.trim()}`);
    depth += (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;
    if (hoverMedia >= 0 && depth <= hoverMedia) hoverMedia = -1;
  }
  for (const [rule, size, unit] of css.matchAll(/font-size:\s*([\d.]+)(px|rem)/g))
    assert.ok(Number(size) * (unit === "rem" ? 16 : 1) >= 12, `${rule} is below 12px`);
});

test("every page lies in one area, and every page of the phone has one icon and a name in each language", async () => {
  const pages = AREAS.flatMap(([, ids]) => ids);
  assert.equal(new Set(pages).size, pages.length, "no page lies in two areas");
  assert.deepEqual(APPS.map(([id]) => id).sort(), PHONE_PAGES.filter((id) => id !== "phone").sort());
  for (const id of pages) assert.ok(AREAS.find(([area]) => area === areaOf(id))[1].includes(id), id);
  assert.ok(AREAS.filter(([id]) => id !== "phone").every(([, ids]) => ids.length <= 5), "an area never needs a row of pages that scrolls");
  try {
    for (const language of ["tr", "en", "pl"]) {
      await chooseLanguage(language);
      const names = pages.map(pageName);
      assert.equal(new Set(names).size, names.length, `${language}: two pages share a name`);
      names.forEach((name, i) => assert.notEqual(name, pages[i], `${language}: ${pages[i]} has no name`));
    }
  } finally {
    await chooseLanguage("tr");
  }
});

test("the home screen tells at most three things, the most pressing first, and escapes them", () => {
  const notice = (title, urgent) => ({ tab: "stories", icon: "story", title, note: "", urgent });
  const html = renderPhoneHome({ notices: [notice("<b>bir</b>", true), notice("iki"), notice("üç"), notice("dört")], badges: { stories: 2 } });
  assert.equal(html.match(/class="phone-notice/g).length, 3 + 1, "three notices in one list");
  assert.ok(html.includes("&lt;b&gt;bir") && !html.includes("<b>bir") && !html.includes("dört"));
  assert.match(html, /data-tab="stories"[^>]*><i.*?<b class="count">2/s);
  assert.match(renderPhoneHome({ notices: [] }), /Yeni bildirim yok/);
});

test("bets and amounts share a row without losing or mixing a move", () => {
  const move = (id, label) => ({ action: { id }, label });
  const list = [move("a", "Kırmızı · 75 TL"), move("b", "Kırmızı · 1.500 TL"), move("c", "Siyah · 75 TL"), move("d", "kart çek"), move("e", "Rıza Usta · iş var mı?"), move("f", "Rıza Usta · Bir çay · 23 TL"), move("g", "Rıza Usta · Tost · 75 TL")];
  const rows = rowsOf(list);
  assert.deepEqual(rows.map((r) => r.items.map((i) => i.action.id).join("")), ["ab", "c", "d", "e", "f", "g"]);
  assert.deepEqual(rows[0].items.map((i) => i.amount), ["75 TL", "1.500 TL"]);
  assert.equal(rows[2].items[0].label, "kart çek");
});

test("the watch reads the pulse off the life itself: steady, plausible and with honest reasons", async () => {
  await loadExpansionRuntime();
  const life = createGame({ name: "Deniz", scenario: "newcomer", seed: 11, expansion: true, startingDistrict: "kadikoy", lifePath: "ordinary" });
  const before = structuredClone(life), change = (player, more = {}) => ({ ...life, ...more, player: { ...life.player, ...player } });
  const calm = pulseOf(life);
  assert.deepEqual(pulseOf(life), calm, "the same life has the same pulse");
  assert.ok(calm.pulse >= 58 && calm.pulse < 85 && !calm.reasons.length, `a fresh start is normal: ${calm.pulse}`);
  assert.ok(pulseOf(change({ stress: 90 })).pulse > calm.pulse + 15, "stress quickens it");
  assert.ok(pulseOf(life, { last: "exercise" }).pulse > calm.pulse + 30, "so does exercise");
  assert.ok(pulseOf(life, { last: "sleep", hour: 4 }).pulse < calm.pulse, "sleep slows it");
  assert.match(pulseOf(change({ health: 20 })).reasons.join(), /Sağlığın düşük/);
  assert.match(pulseOf(change({}, { daramcik: { body: { alkol: 60, high: {}, flu: 0 } } })).reasons.join(), /alkol/);
  for (const stress of [0, 100]) for (const health of [0, 100]) for (const energy of [0, 100]) for (const hunger of [0, 100]) for (const last of ["", "exercise", "sleep"]) {
    const { pulse } = pulseOf(change({ stress, health, energy, hunger }, { daramcik: { body: { alkol: 100, high: { kokain: 60 }, flu: 1e9 } } }), { last, hour: 3 });
    assert.ok(Number.isInteger(pulse) && pulse >= 46 && pulse <= 170, String(pulse));
  }
  assert.deepEqual(life, before, "looking at the watch changes nothing");
});

test("the watch offers only moves the engine offers, and warns only when the body does", async () => {
  await loadExpansionRuntime();
  const life = createGame({ name: "Deniz", scenario: "newcomer", seed: 11, expansion: true, startingDistrict: "kadikoy", lifePath: "ordinary" });
  assert.equal(watchAlert(life), "");
  assert.deepEqual(careMoves(life, getActions(life)), [], "nothing to mend, nothing suggested");
  const weary = { ...life, player: { ...life.player, hunger: 20, energy: 15, stress: 80 } }, offered = getActions(weary), moves = careMoves(weary, offered);
  assert.equal(moves.length, 2, "food and rest");
  for (const move of moves) assert.ok(offered.some((a) => a.id === move.id && !a.disabled), move.id);
  assert.notEqual(watchAlert(weary), "");
  const html = renderWatch({ state: weary, clock: getClock(weary), vitals: pulseOf(weary), slept: undefined, illness: { severity: 40, since: 3 }, blood: "<b>", next: "", moves, home: "life" });
  assert.ok(html.includes("40/100") && html.includes("&lt;b&gt;") && !/undefined|NaN/.test(html));
});
