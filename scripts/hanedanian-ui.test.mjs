// The screens without a browser: every panel, board and window is drawn for
// many different moments of a campaign and read as markup. Layout, touch and
// the canvas are checked in scripts/hanedanian-browser.mjs.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";

let lang = "tr";
globalThis.localStorage = { getItem: () => lang, setItem() {}, removeItem() {} };
const base = "../public/games/hanedanian/";
const { createGame, dispatch, optionsOf, check, free, PLAYER } = await import(`${base}engine.js`);
const { ilsOf, person } = await import(`${base}state.js`);
const { allTexts, num } = await import(`${base}i18n.js`);
const { RAID_SURPRISE } = await import(`${base}rules.js`);
const panels = await import(`${base}panels.js`);
const sheets = await import(`${base}sheets.js`);
const { heroSVG } = await import(`${base}scenes.js`);
const { stream } = await import(`${base}world.js`);
const { randomGenes } = await import(`${base}portrait.js`);
const { playYear } = await import("./hanedanian-campaign-probe.mjs");

const folder = new URL(base, import.meta.url);
const read = (name) => readFileSync(new URL(name, folder), "utf8");
const modules = readdirSync(folder).filter((n) => n.endsWith(".js") && n !== "sw.js");
const html = read("index.html"),
  css = read("style.css"),
  app = read("app.js");
const LANGS = ["tr", "en", "pl"];
const VOID = new Set(["area", "br", "col", "hr", "img", "input", "link", "meta", "wbr"]);

/** A small strict reader: tags must close in order, attributes must be quoted. */
function parse(markup, where) {
  const nodes = [],
    stack = [];
  let at = 0;
  const token = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>/y;
  while (at < markup.length) {
    const next = markup.indexOf("<", at);
    const text = markup.slice(at, next < 0 ? markup.length : next);
    assert.doesNotMatch(text, />/, `${where}: loose > near "${text.slice(0, 60)}"`);
    if (stack.length) stack.at(-1).text += text;
    if (next < 0) break;
    token.lastIndex = next;
    const m = token.exec(markup);
    assert.ok(m, `${where}: broken tag at "${markup.slice(next, next + 90)}"`);
    at = token.lastIndex;
    const [, close, tag, raw, self] = m;
    if (close) {
      const open = stack.pop();
      assert.equal(open?.tag, tag, `${where}: </${tag}> closes <${open?.tag}>`);
      if (stack.length) stack.at(-1).text += open.text;
      continue;
    }
    const attrs = Object.fromEntries([...raw.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map((a) => [a[1], a[2] ?? ""]));
    const node = { tag, attrs, text: "", inside: stack.map((n) => n.tag) };
    nodes.push(node);
    if (!self && !VOID.has(tag)) stack.push(node);
  }
  assert.deepEqual(stack.map((n) => n.tag), [], `${where}: tags left open`);
  return nodes;
}
const actions = new Set([...app.slice(app.indexOf("const ACTIONS = {"), app.indexOf('document.addEventListener("click"')).matchAll(/^ {2}(?:"([\w-]+)"|(\w+))(?=[:,])/gm)].map((m) => m[1] || m[2]));

function inspect(markup, where) {
  assert.doesNotMatch(markup, /undefined|NaN|\[object|\bnull\b/, `${where}: ${markup.match(/.{0,60}(?:undefined|NaN|\[object|\bnull\b).{0,60}/)?.[0]}`);
  const nodes = parse(markup, where),
    ids = nodes.map((n) => n.attrs.id).filter(Boolean),
    keys = nodes.map((n) => n.attrs["data-key"]).filter(Boolean);
  assert.equal(new Set(ids).size, ids.length, `${where}: repeated id ${ids.find((id, i) => ids.indexOf(id) !== i)}`);
  assert.equal(new Set(keys).size, keys.length, `${where}: repeated key ${keys.find((k, i) => keys.indexOf(k) !== i)}`);
  for (const n of nodes) {
    for (const name of Object.keys(n.attrs)) assert.doesNotMatch(name, /^on/, `${where}: inline handler`);
    if (n.tag === "button") {
      assert.ok(["button", "submit"].includes(n.attrs.type), `${where}: button without a type`);
      assert.ok(n.text.trim() || n.attrs["aria-label"], `${where}: button without a name (${n.attrs["data-action"]})`);
      assert.ok(!n.inside.includes("button"), `${where}: button inside a button`);
      assert.ok(n.attrs["data-action"] || n.attrs["data-load"] || n.attrs.type === "submit", `${where}: button that does nothing`);
    }
    if (n.attrs["data-action"]) assert.ok(actions.has(n.attrs["data-action"]), `${where}: no handler for ${n.attrs["data-action"]}`);
    if (n.tag === "img") assert.ok("alt" in n.attrs, `${where}: picture without a description`);
    if (n.tag === "svg") assert.ok(n.attrs["aria-hidden"] || n.attrs["aria-label"] || n.attrs.role, `${where}: drawing neither hidden nor named`);
    if (["input", "textarea"].includes(n.tag) && n.attrs.type !== "hidden") assert.ok(n.attrs["aria-label"] || n.inside.includes("label"), `${where}: field without a name`);
  }
  for (const [, key] of markup.matchAll(/>((?:news|saga|council|il|house|person|family|houses|realm|sheet|event|end|menu|create|help|actions|skills|traits|fx|no|did|top|nav|dialog|map)\.[\w.]+)</g)) assert.fail(`${where}: text key on the screen: ${key}`);
  return nodes;
}

const freshUi = () => ({ panel: { type: "council" }, open: false, board: null, window: null, mode: null, actor: null, battles: [], result: null, peek: false, last: null, feed: [], hideQuests: false, sortName: false });
/** Everything a player could open at this moment. */
function drawAll(s, where, step) {
  const ui = freshUi(),
    say = (name, make) => {
      for (lang of LANGS) inspect(make(), `${where} ${lang} ${name}`);
      lang = "tr";
    };
  say("council", () => panels.councilPanel(s, ui));
  say("hand", () => panels.handCards(s, ui));
  say("family", () => panels.familyBoard(s));
  say("houses", () => panels.housesBoard(s));
  say("realm", () => panels.realmBoard(s, ui));
  say("saga", () => panels.sagaBoard(s));
  for (let k = 0; k < 4; k++) say(`province ${(step * 5 + k * 11) % 42}`, () => panels.ilPanel(s, (step * 5 + k * 11) % 42));
  for (const h of Object.values(s.houses).filter((o) => o.alive && o.id !== PLAYER).slice(step % 3, (step % 3) + 2)) say(`house ${h.id}`, () => panels.housePanel(s, h.id));
  const kin = Object.values(s.people).filter((p) => p.house === PLAYER);
  for (const p of [kin[step % kin.length], person(s, s.houses[PLAYER].ruler)].filter(Boolean)) say(`person ${p.name}`, () => panels.personPanel(s, p.id));
  if (s.pending.length) say(`event ${s.pending[0].id}`, () => sheets.eventSheet(s).body);
  if (s.battles.length) say("battle", () => sheets.battleSheet(s, s.battles[0]).body);
  const grown = kin.find((p) => p.at === "home" && !p.died && s.year - p.born >= 16);
  if (grown) say("marriage", () => sheets.marriageSheet(s, grown.id).body);
  const home = ilsOf(s, PLAYER)[0]?.id ?? 0,
    foe = Object.values(s.houses).find((h) => h.alive && h.id !== PLAYER);
  if (!s.pending.length)
    for (const [i, draft] of [{ type: "war", to: (step * 7) % 42 }, { type: "woo", il: (step * 3) % 42 }, { type: "build", il: home, what: "fort" }, { type: "calm", il: home }, { type: "teach" }, { type: "grant", who: kin.find((p) => p.at === "home" && !p.died && p.blood)?.id }, { type: "hire" }, { type: "call" }, ...(foe ? [...["gift", "peace", "ally", "vassal", "pledge", "break"].map((what) => ({ type: "envoy", house: foe.id, what })), ...["steal", "discord", "revolt", "kill"].map((what) => ({ type: "plot", house: foe.id, what }))] : [])].entries())
      if (i % 3 === step % 3) say(`paper ${draft.type} ${draft.what || ""}`, () => sheets.orderSheet(s, { ...draft }).body);
}

test("every panel, board and window is sound markup in three languages, all campaign long", () => {
  const kinds = new Set();
  for (let k = 0; k < 3; k++) {
    const s = createGame({ seed: `TL-SCREEN-${k}`, founder: ["akinci", "hatip", "golge"][k], difficulty: ["easy", "normal", "hard"][k], sex: k % 2 ? "f" : "m" }),
      random = stream(`screen${k}`),
      log = { orders: 0, choices: 0, refused: 0 };
    let step = 0;
    while (!s.result && s.year <= 100) {
      if (s.pending.length) {
        kinds.add(s.pending[0].id);
        inspect(sheets.eventSheet(s).body, `event ${s.pending[0].id}`);
        const o = optionsOf(s, s.pending[0]).filter((x) => x.ok),
          out = dispatch(s, { type: "choose", option: o[Math.floor(random() * o.length)].id });
        if (out.result) inspect(sheets.resultSheet(s, { ...out, title: "x" }).body, `result ${out.id}`);
        continue;
      }
      if (s.year % 12 === 1) drawAll(s, `${s.seed} year ${s.year}`, step++);
      playYear(s, k === 1 ? "random" : "human", random, log);
      if (!s.pending.length && !s.result) dispatch(s, { type: "endYear" });
    }
    assert.ok(s.result);
    drawAll(s, `${s.seed} end`, step);
    for (lang of LANGS) inspect(sheets.endSheet(s).body, `end ${s.result.type}`);
    lang = "tr";
  }
  assert.ok(kinds.size >= 10, `only ${kinds.size} events drawn`);
});

test("the odds paper adds up, and the province panel names the very same defence", () => {
  const s = createGame({ seed: "TL-SUM", founder: "akinci" }),
    random = stream("sum"),
    log = { orders: 0, choices: 0, refused: 0 },
    seen = { free: 0, rival: 0, raid: 0, help: 0, levy: 0 };
  while (!s.result && s.year < 70) {
    if (s.pending.length) {
      dispatch(s, { type: "choose", option: optionsOf(s, s.pending[0]).find((o) => o.ok).id });
      continue;
    }
    const who = free(s)[0]?.id;
    if (who && s.year % 3 === 0)
      for (const il of s.ils.filter((x) => x.owner !== PLAYER))
        for (const raid of [false, true]) {
          const order = check(s, { type: "war", who, to: il.id, share: 1, raid });
          if (!order.ok) continue;
          const { plan: p } = order,
            body = sheets.orderSheet(s, { type: "war", who, to: il.id, share: 1, raid }).body;
          assert.equal(p.attack, Math.round((p.men + p.levy) * (1 + p.command)));
          assert.equal(p.defence, Math.round(Math.max(12, (p.guard + p.pool + p.help) * (1 + p.ground) * (raid ? RAID_SURPRISE : 1))));
          for (const n of [p.men, p.levy, p.attack, p.guard, p.pool, p.help, p.defence]) if (n) assert.ok(body.includes(num(n)), `${num(n)} is not on the paper`);
          assert.equal(body.includes("baskın"), raid);
          if (!raid) assert.ok(panels.ilPanel(s, il.id).includes(`<b>${num(p.defence)}</b>`), "the panel shows another defence");
          seen[il.owner ? "rival" : "free"]++;
          if (raid) seen.raid++;
          if (p.help) seen.help++;
          if (p.levy) seen.levy++;
        }
    playYear(s, "human", random, log);
    if (!s.pending.length && !s.result) dispatch(s, { type: "endYear" });
  }
  for (const [kind, n] of Object.entries(seen)) assert.ok(n > 0, `never seen: ${kind} ${JSON.stringify(seen)}`);
});

test("the windows outside a campaign: new house, help, menu, saves, texts to carry", () => {
  const form = { name: "Yazhan", founderName: "Umay", sex: "f", founder: "hatip", tamga: "ocak", color: "#b3412f", difficulty: "normal", seed: "", genes: randomGenes(stream("form")) };
  const s = createGame({ seed: "TL-WINDOWS" });
  for (lang of LANGS) {
    const create = inspect(sheets.createSheet(form, { replacing: true }).body, "create");
    for (const name of ["name", "founderName", "seed"]) assert.ok(create.some((n) => n.tag === "input" && n.attrs.name === name), name);
    for (const name of ["sex", "founder", "tamga", "color", "difficulty"]) assert.equal(create.filter((n) => n.attrs.name === name && "checked" in n.attrs).length, name === "color" ? create.filter((n) => n.attrs.name === "color" && n.attrs.value === form.color && "checked" in n.attrs).length : 1, name);
    inspect(sheets.helpSheet().body, "help");
    for (const playing of [true, false]) inspect(sheets.menuSheet({ playing, offline: playing }).body, "menu");
    for (const step of [1, 2, 3]) inspect(sheets.introSheet(step, s).body, `intro ${step}`);
    inspect(sheets.savesSheet(null).body, "saves loading");
    inspect(sheets.savesSheet({}).body, "no saves");
    inspect(sheets.savesSheet({ auto: { slot: "auto", valid: true, savedAt: 1e12, seed: "x", year: 4, house: "Yazhan", over: false }, previous: { slot: "previous", valid: false, code: "corrupt", message: "?" }, manual: null, journal: null }).body, "saves");
    inspect(sheets.exportSheet('{"a":"<b>"}').body, "export");
    inspect(sheets.importSheet().body, "import");
    inspect(heroSVG(), "hero");
  }
  lang = "tr";
});

test("the page has every hook, one of each id, and works in the site frame", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ["game", "welcome", "world-map", "dialog", "dialog-notice", "panel", "board", "hand", "turn", "tabs", "topbar", "toast", "live"]) assert.ok(ids.includes(id), id);
  assert.match(app, /id="menu-button"/);
  for (const [, action] of html.matchAll(/data-action="([^"]+)"/g)) assert.ok(actions.has(action), action);
  assert.match(html, /tlab-embedded", window\.self !== window\.top/);
  assert.match(css, /html\.tlab-embedded a\[href="\/"\]/);
  assert.match(html, /<a href="\/" target="_top"/);
  assert.match(html, /<noscript>/);
  assert.match(html, /Tarık Halil Ayaz/);
  for (const [, key] of html.matchAll(/data-t(?:-label)?="([^"]+)"/g)) for (const l of LANGS) assert.ok(allTexts(l).has(key), `${l} ${key}`);
  for (const [, key] of app.matchAll(/\bt(?:x)?\("([\w.]+)"/g)) assert.ok(allTexts("tr").has(key), key);
});

test("handlers and buttons match: nothing on the screen is dead and no handler is forgotten", () => {
  const source = modules.map(read).join("\n") + html;
  const used = new Set([...source.matchAll(/data-action="([\w-]+)"/g), ...source.matchAll(/\baction: "([\w-]+)"/g)].map((m) => m[1]));
  // Chosen inside a template: the council tab and the other boards.
  used.add("council").add("board");
  for (const name of actions) assert.ok(used.has(name) || new RegExp(`action(?:=|: ).{0,60}["'\`]${name}["'\`]`).test(source) || source.includes(`"${name}"`), `handler without a button: ${name}`);
});

test("the simulation uses no clock, no chance of its own and no page", () => {
  for (const name of ["engine.js", "state.js", "orders.js", "people.js", "war.js", "events.js", "rivals.js", "rules.js", "events-data.js", "world.js", "geometry.js", "portrait.js"]) {
    const code = read(name).replace(/\/\*[^]*?\*\/|\/\/[^\n]*/g, "");
    assert.doesNotMatch(code, /Math\.random|Date\b|performance\b|\bdocument\b|\bwindow\b|localStorage|\bfetch\b/, name);
  }
});

test("silent, self-contained and without borrowed scripts", () => {
  for (const name of modules) {
    const code = read(name);
    assert.doesNotMatch(code, /\bnew Audio\b|AudioContext|\.vibrate\(|\beval\(|new Function\(|document\.write/, name);
    assert.doesNotMatch(code.replace(/http:\/\/www\.w3\.org\/\d+\/svg/g, ""), /https?:\/\//, `${name} reaches outside`);
  }
  assert.doesNotMatch(css.replaceAll("http://www.w3.org/2000/svg", ""), /@import|https?:/);
  for (const [, file] of css.matchAll(/url\("?\.\/([^")]+)"?\)/g)) assert.ok(readdirSync(folder).includes(file), file);
  assert.match(read("OFL.txt"), /SIL OPEN FONT LICENSE Version 1\.1/);
  // One library, exactly as its author published it, and only for whoever wants the film.
  assert.equal(createHash("sha256").update(readFileSync(new URL("gifenc-1.0.3.esm.js", folder))).digest("hex"), "217761244379253ba5815510d3048a4fb1f4c4dbe9fb51a5cfbfe26f34eec093");
  assert.match(read("gifenc-LICENSE.txt"), /MIT License[^]*Matt DesLauriers/);
  for (const name of modules) {
    const code = read(name);
    if (!["share.js", "gifenc-1.0.3.esm.js"].includes(name)) assert.ok(!code.includes("gifenc"), `${name} loads the encoder`);
    if (name !== "gallery.js") assert.ok(!code.includes('"./share.js"'), `${name} loads the pictures before anybody asked`);
  }
  assert.match(read("share.js"), /await import\("\.\/gifenc-1\.0\.3\.esm\.js"\)/);
  assert.match(read("gallery.js"), /await import\("\.\/share\.js"\)/);
  const manifest = JSON.parse(read("manifest.webmanifest"));
  assert.equal(manifest.start_url, "/games/hanedanian/index.html");
  assert.ok(manifest.icons.length);
});

test("on a phone nothing stays lit, nothing flashes grey, no button text is selected and zooming is free", () => {
  const mouse = [...css.matchAll(/@media \(hover: hover\) and \(pointer: fine\) \{\n([^]*?)\n\}/g)].map((m) => m[1]).join("\n"),
    count = (text) => (text.match(/:hover/g) || []).length;
  assert.ok(count(mouse) > 15);
  assert.equal(count(css.replace(/\/\*[^]*?\*\//g, "")), count(mouse), "a hover rule outside the mouse block stays lit after a tap");
  assert.match(css, /html \{[^}]*-webkit-tap-highlight-color: transparent/);
  assert.match(css, /\nbutton,[^{}]*\{ user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; \}/);
  assert.doesNotMatch(css, /\n(?:html|body|\*)[^{}]*\{[^}]*user-select: none/, "the texts of the story stay copyable");
  assert.match(css, /button:active:not\(:disabled, \[aria-disabled="true"\]\)[^{}]*\{ transform: /, "without the grey flash the press needs its own look");
  assert.match(app, /addEventListener\("touchstart", \(\) => \{\}, \{ passive: true \}\)/, "Safari needs a touch listener to show :active");
  const viewport = html.match(/<meta name="viewport" content="([^"]+)"/)[1];
  assert.match(viewport, /viewport-fit=cover/);
  assert.doesNotMatch(viewport + app, /user-scalable|maximum-scale|gesturestart/, "zooming is never blocked");
});

test("everything that moves is something a slow phone keeps up with, and every scene can be ended", () => {
  const motion = read("motion.js"),
    names = (frames) => [...frames.matchAll(/(?:^|[{;,])\s*([a-zA-Z-]+):/g)].map((m) => m[1]);
  const keyframes = [...css.matchAll(/@keyframes [\w-]+ \{((?:[^{}]*\{[^{}]*\})+)\s*\}/g)];
  assert.equal(keyframes.length, css.match(/@keyframes/g).length);
  for (const [whole, body] of keyframes) for (const name of names(body)) assert.ok(["transform", "opacity"].includes(name), `${name} in ${whole}`);
  // Colours may fade on a button; sizes and places never run.
  for (const [, list] of css.matchAll(/[;{]\s*transition: ([^;]+);/g))
    for (const part of list.replace(/\([^)]*\)/g, "").split(",")) assert.ok(["transform", "opacity", "visibility", "background", "background-color", "border-color"].includes(part.trim().split(" ")[0]), part);
  const scenes = [...motion.matchAll(/this\.play\([^[]+(\[[^]*?\]), \{ duration/g)];
  assert.ok(scenes.length >= 9);
  for (const [, frames] of scenes) for (const name of names(frames)) assert.ok(["transform", "opacity", "offset", "easing"].includes(name), `${name} in ${frames}`);
  // One door for all of them, so that clear() ends every one.
  assert.equal(motion.match(/\.animate\(/g).length, 1);
  assert.doesNotMatch(app, /\.animate\(/);
  assert.match(motion, /clear\(\) \{\s*for \(const a of this\.running\) a\.cancel\(\);/);
});

test("the style respects reduced motion, focus and the notch", () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /safe-area-inset-bottom/);
  // Text colours against the paper and against the dark frame, by the WCAG formula.
  const token = (name) => css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"))?.[1];
  const light = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [x, y] = [light(a), light(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  for (const [ground, words] of Object.entries({ paper: ["ink", "ink2", "good", "warn", "bad", "madder"], paper2: ["ink", "ink2", "good", "bad"], felt: ["cream", "cream-soft", "good-d", "bad-d", "saffron"], felt2: ["cream", "cream-soft", "good-d", "bad-d"], felt3: ["cream", "cream-soft"] }))
    for (const word of words) {
      assert.ok(token(ground) && token(word), `${word} on ${ground} is not a named colour`);
      const ratio = contrast(token(ground), token(word));
      assert.ok(ratio >= 4.5, `${word} on ${ground}: ${ratio.toFixed(2)}`);
    }
});
