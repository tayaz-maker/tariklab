// Shared liveliness layer (public/games/shared/canlilik): parsing helpers, the
// eight game profiles, their page wiring and the TR/EN/PL completeness of every
// line a player can read. The layer is presentation-only; this keeps it so.
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync, readdirSync } from "node:fs";

const DIR = new URL("../public/games/shared/canlilik/", import.meta.url);
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const motorSource = readFileSync(new URL("motor.js", DIR), "utf8");
const css = readFileSync(new URL("canlilik.css", DIR), "utf8");

// Game slug -> page that loads the layer, with the relative prefix it uses.
const PAGES = {
  apartman: ["../public/games/apartman/index.html", "../shared/canlilik/"],
  "son-kasaba": ["../public/games/son-kasaba/index.html", "../shared/canlilik/"],
  racon: ["../public/games/racon/index.html", "../shared/canlilik/"],
  "tc-sim": ["../public/games/tc-sim/index.html", "../shared/canlilik/"],
  "tc-sim-boardworld": ["../public/games/tc-sim-boardworld/index.html", "../shared/canlilik/"],
  fetret: ["../public/games/fetret/arayuz/v2/index.html", "../../../shared/canlilik/"],
  "social-engine": ["../src/games/social-engine/ui/index.html", "../shared/canlilik/"],
};

/** Loads motor.js and one profile into a minimal fake browser and returns what start() received. */
function load(profileFile) {
  let started = null;
  const element = () => ({
    setAttribute() {},
    removeAttribute() {},
    getAttribute: () => null,
    append() {},
    appendChild() {},
    remove() {},
    style: { setProperty() {} },
    classList: { add() {}, remove() {}, toggle() {} },
  });
  const document = {
    readyState: "loading",
    documentElement: { lang: "tr", ...element() },
    createElement: element,
    addEventListener() {},
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  const window = {
    document,
    location: { pathname: "/cete-savaslari" },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener() {},
    setTimeout() {},
    clearTimeout() {},
    localStorage: { getItem: () => null },
  };
  window.window = window;
  const context = vm.createContext({
    window,
    document,
    Intl,
    Math,
    Date,
    Number,
    String,
    Array,
    Object,
    RegExp,
    JSON,
    console,
  });
  vm.runInContext(motorSource, context, { filename: "motor.js" });
  const real = window.TarikCanlilik.start;
  window.TarikCanlilik.start = (profile) => {
    started = profile;
    return real(profile);
  };
  window.TarikCanlilik.prepare = (profile) => {
    started = profile;
  };
  if (profileFile)
    vm.runInContext(readFileSync(new URL(profileFile, DIR), "utf8"), context, {
      filename: profileFile,
    });
  return { C: window.TarikCanlilik, profile: started, window };
}

test("numbers are read the way TR, EN and PL HUDs print them", () => {
  const { C } = load();
  const cases = [
    ["₺12.000", 12000],
    ["Kasa ₺1.650", 1650],
    ["0,5", 0.5],
    ["12,5", 12.5],
    ["12.5", 12.5],
    ["−3 akçe", -3],
    ["82 / 76", 82],
    ["160.000 TL", 160000],
    ["1 200 zł", 1200],
    ["12,000.50", 12000.5],
    ["Korku3", 3],
    ["DOSYA 40%", 40],
    ["no number", null],
  ];
  for (const [text, value] of cases) assert.equal(C.parseNumber(text), value, text);
});

test("dates are read from Turkish, English, Polish and ISO stamps", () => {
  const { C } = load();
  const same = (actual, expected, label) =>
    assert.equal(JSON.stringify(actual), JSON.stringify(expected), label);
  same(C.dateParts("1 Ocak 2027 · H1"), { y: 2027, m: 1, d: 1 });
  same(C.dateParts("8 January 2027"), { y: 2027, m: 1, d: 8 });
  same(C.dateParts("8 stycznia 2027"), { y: 2027, m: 1, d: 8 });
  same(C.dateParts("18 Nisan 2017 · Salı"), { y: 2017, m: 4, d: 18 });
  same(C.dateParts("1 Eylül 1402"), { y: 1402, m: 9, d: 1 });
  same(C.dateParts("1 października 1410"), { y: 1410, m: 10, d: 1 });
  same(C.dateParts("2027-03-15 · 2"), { y: 2027, m: 3, d: 15 });
  assert.equal(C.dateParts("Gün 3 · 14:00"), null);
  assert.ok(C.seeded(4) >= 0 && C.seeded(4) < 1);
  assert.equal(C.seeded(4), C.seeded(4), "weather is stable for the same week");
});

const profileFiles = readdirSync(DIR).filter(
  (name) => name.endsWith(".js") && name !== "motor.js" && name !== "sahne.js",
);

// ADDICTED and HANEDANIAN draw and animate everything themselves.
test("eight game profiles, one per game that uses the layer", () => {
  assert.deepEqual(
    profileFiles.map((name) => name.replace(/\.js$/, "")).sort(),
    [...Object.keys(PAGES), "cete-savaslari"].sort(),
  );
});

for (const file of profileFiles) {
  const slug = file.replace(/\.js$/, "");
  test(`${slug}: profile is well formed and every readable line has TR, EN and PL`, () => {
    const { profile } = load(file);
    assert.ok(profile, "profile calls TarikCanlilik.start");
    assert.equal(profile.id, slug);
    assert.ok(["dark", "light", "parchment"].includes(profile.theme));
    assert.ok(
      Array.isArray(profile.metrics) && profile.metrics.length > 0,
      "at least one HUD number answers changes",
    );
    const texts = [];
    const add = (value, where) => {
      if (value == null) return;
      if (typeof value === "string") return;
      texts.push([value, where]);
    };
    if (profile.turn) {
      add(profile.turn.kicker, "turn.kicker");
      if (typeof profile.turn.label !== "function") add(profile.turn.label, "turn.label");
    }
    if (profile.pulse) {
      add(profile.pulse.title, "pulse.title");
      assert.ok(profile.pulse.lines.length >= 12, "enough lines not to repeat in a session");
      profile.pulse.lines.forEach((line, index) => {
        texts.push([line, `pulse.lines[${index}]`]);
        assert.ok(line.icon, `pulse.lines[${index}] has an icon`);
      });
    }
    if (profile.bubbles) {
      assert.ok(profile.bubbles.lines.length >= 9, "enough bubble lines");
      profile.bubbles.lines.forEach((line, index) => texts.push([line, `bubbles.lines[${index}]`]));
      for (const source of profile.bubbles.from)
        assert.ok(source.sel || source.scene, "bubble source");
    }
    for (const [value, where] of texts) {
      for (const lang of ["tr", "en", "pl"]) {
        assert.equal(typeof value[lang], "string", `${where}.${lang}`);
        assert.ok(value[lang].trim().length > 2, `${where}.${lang} is empty`);
        assert.doesNotMatch(
          value[lang],
          /undefined|TODO|\{(?!(?:name|n)\})[a-z]+\}/,
          `${where}.${lang}`,
        );
      }
      assert.notEqual(value.en, value.tr, `${where}: English is not a copy of Turkish`);
      assert.notEqual(value.pl, value.en, `${where}: Polish is not a copy of English`);
    }
    for (const scene of profile.scenes || []) {
      assert.ok(["village", "estate", "street", "city"].includes(scene.type), scene.type);
      assert.equal(typeof scene.host, "string");
      assert.equal(typeof scene.state, "function");
    }
    for (const layer of profile.ambient || []) {
      assert.ok(
        /^(rain|snow|leaf|petal|mote|firefly|star|smoke|cloud|mist|birds|sweep|lightning|flicker|neon|vignette|tint)$/.test(
          layer.kind,
        ),
        layer.kind,
      );
    }
  });
}

test("every page that hosts a game loads the stylesheet, the engine and then its own profile", () => {
  for (const [slug, [page, prefix]] of Object.entries(PAGES)) {
    const html = read(page);
    const cssAt = html.indexOf(`href="${prefix}canlilik.css"`);
    const motorAt = html.indexOf(`<script src="${prefix}motor.js" defer></script>`);
    const profileAt = html.indexOf(`<script src="${prefix}${slug}.js" defer></script>`);
    // Boardworld's production HTML carries exactly one stylesheet; the engine adds its own there.
    if (slug === "tc-sim-boardworld")
      assert.equal(cssAt, -1, `${slug}: keeps a single stylesheet link`);
    else assert.ok(cssAt > 0, `${slug}: stylesheet`);
    assert.ok(motorAt > 0, `${slug}: engine`);
    assert.ok(profileAt > motorAt, `${slug}: profile after the engine`);
    assert.ok(html.indexOf("</head>") > profileAt, `${slug}: loaded from the head`);
  }
  const committed = read("../public/games/social-engine/index.html");
  assert.ok(
    committed.includes('<script src="../shared/canlilik/social-engine.js" defer></script>'),
    "SOCIAL ENGINE build carries the layer",
  );
  const route = read("../src/routes/cete-savaslari.tsx");
  assert.match(route, /\/games\/shared\/canlilik\/motor\.js/);
  assert.match(route, /\/games\/shared\/canlilik\/cete-savaslari\.js/);
  assert.match(
    route,
    /TarikCanlilik\?\.stop\?\.\(\)/,
    "Çete stops the layer when the page unmounts",
  );
  assert.match(read("../src/components/game/hud.tsx"), /data-cl-day=\{player\.gun\}/);
});

test("a page without the stylesheet link gets it from the engine before the layer starts", () => {
  assert.match(
    motorSource,
    /const SELF = \(D\.currentScript && D\.currentScript\.src\) \|\| ["']{2}/,
  );
  assert.match(motorSource, /SELF\.replace\(\/motor\\\.js/);
  assert.match(motorSource, /const begin = \(\) => withStyles\(\(\) => start\(profile\)\)/);
});

test("the layer stays out of the way: no input, no text in the page, no storage of game data, no audio", () => {
  assert.match(css, /\.cl-root,\s*\n\.cl-root \* \{\s*\n\s*pointer-events: none !important;/);
  assert.match(
    css,
    /\.cl-region-inside,\s*\n\.cl-region-inside \* \{\s*\n\s*pointer-events: none !important;/,
  );
  assert.match(css, /content: attr\(data-cl-text\)/, "labels are generated content, not page text");
  const textWrites = [...motorSource.matchAll(/([\w.]+)\.textContent\s*=(?!=)/g)].map((m) => m[1]);
  assert.deepEqual(
    [...new Set(textWrites)].sort(),
    ["STATE.amb", "tone"],
    "text is only written into the layer's own nodes",
  );
  assert.doesNotMatch(motorSource, /\.(?:innerHTML|outerHTML)\s*\+?=|insertAdjacentHTML/);
  assert.doesNotMatch(motorSource, /\bnew Audio\b|AudioContext|\.play\(/, "audio stays disabled");
  assert.doesNotMatch(motorSource, /fetch\(|XMLHttpRequest|sendBeacon/, "no network");
  const writes = motorSource.match(/localStorage\.(setItem|removeItem)\([^)]*\)/g) || [];
  assert.ok(
    writes.every((call) => call.includes("KILL_KEY")),
    "only the on/off switch is stored",
  );
  assert.match(motorSource, /setAttribute\(["']aria-hidden["'], ["']true["']\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.doesNotMatch(
    motorSource,
    /Math\.random\(/,
    "games own Math.random; the layer has its own stream",
  );
  for (const file of profileFiles) {
    const source = readFileSync(new URL(file, DIR), "utf8");
    assert.doesNotMatch(
      source,
      /localStorage|fetch\(|\.innerHTML\s*\+?=|insertAdjacentHTML|new Audio|eval\(/,
      `${file} stays read-only`,
    );
  }
  const sceneSource = readFileSync(new URL("sahne.js", DIR), "utf8");
  assert.doesNotMatch(
    sceneSource,
    /Math\.random\(|localStorage|fetch\(|XMLHttpRequest|\.innerHTML|textContent\s*=|querySelector|AudioContext|new Audio/,
    "scenes only paint their own canvas",
  );
  assert.match(sceneSource, /registerScene\(/);
});

test("on a phone the news card takes the nearest free ground, narrower if it must, or none", () => {
  const { window } = load("racon.js");
  const { freePlace } = window.TarikCanlilik;
  const screen = { w: 390, h: 844 };
  const sizes = [
    { w: 300, h: 54 },
    { w: 160, h: 90 },
  ];
  const home = { left: 74, top: 774 };
  const box = (left, top, right, bottom) => ({ left, top, right, bottom });
  const clear = (place, busy) =>
    busy.every(
      (b) =>
        b.right <= place.left - 4 ||
        b.left >= place.left + place.w + 4 ||
        b.bottom <= place.top - 4 ||
        b.top >= place.top + place.h + 4,
    );
  const at = (busy) => {
    const place = freePlace(sizes, home, busy, screen);
    if (place) {
      assert.ok(clear(place, busy), JSON.stringify(place));
      assert.ok(place.left >= 12 && place.top >= 12);
      assert.ok(place.left + place.w <= 378 && place.top + place.h <= 832);
    }
    return place && { left: place.left, top: place.top, w: place.w };
  };
  assert.deepEqual(at([]), { left: 74, top: 774, w: 300 }, "an empty screen keeps the corner");
  // A menu along the bottom edge: the card stands right above it.
  assert.deepEqual(at([box(0, 786, 390, 844)]), { left: 74, top: 728, w: 300 });
  // Everything full but a gap on the left that only the narrow card fits.
  const full = [box(0, 0, 390, 500), box(190, 500, 390, 844), box(0, 620, 190, 844)];
  assert.deepEqual(at(full).w, 160);
  // No gap at all: no card.
  assert.equal(at([box(0, 0, 390, 844)]), null);
  assert.equal(at([box(0, 60, 390, 844)]), null, "a strip lower than the card is no room");
  // Many small boxes, spread as a page spreads them: whatever is found is really free.
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let found = 0;
  for (let round = 0; round < 200; round++) {
    const busy = Array.from({ length: 24 }, () => {
      const left = next() * 330;
      const top = next() * 820;
      return box(left, top, left + 20 + next() * 120, top + 14 + next() * 30);
    });
    if (at(busy)) found++;
  }
  assert.ok(found > 60, `${found} of 200`);
});

test("the search for free ground is for phones only; a placed card leaves when the page moves", () => {
  assert.match(
    motorSource,
    /const PHONE = "\(max-width: 640px\), \(pointer: coarse\) and \(max-height: 500px\)";/,
  );
  assert.match(
    motorSource,
    /if \(onPhone\(\) && !settlePulse\(card\)\) \{\s*card\.remove\(\);\s*return false;/,
  );
  assert.match(motorSource, /listen\(W, "scroll", [^;]*dropPulse\(\)/);
  assert.match(motorSource, /listen\(W, "resize", [^;]*dropPulse\(\)/);
});

test("entrances only fade: no transform that would move a measured box", () => {
  const keyframes = css.match(/@keyframes cl-in \{[^@]*?\n\}/)[0];
  assert.doesNotMatch(keyframes, /translate|transform|scale/);
});
