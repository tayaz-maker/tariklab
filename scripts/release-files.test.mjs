import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { injectRelease, releaseFiles, versionsOf, writeRelease } from "./release-files.mjs";

const ORIGIN = "https://example.test";
const source = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");

/** A small site on disk: two games and what they share. */
function site(change = {}) {
  const root = mkdtempSync(join(tmpdir(), "yayin-"));
  const files = {
    "games/a/index.html": "<a one>", "games/a/app.js": "a one", "games/a/lib.js": "lib one", "games/b/index.html": "<b>", "games/b/sw.js": "own worker",
    "games/shared/kit.js": "kit", "games/next-wave/x.js": "x", "games/next-wave.js": "nw", "i18n/boot.js": "boot", "brand/og.webp": "og", "vendor/v.js": "v", "sw.js": source, ...change,
  };
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(root, name, ".."), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  return root;
}

/** The built worker on a phone: a net that can be good, silent or gone, and stores that outlive a restart of the worker. */
function phone(root, stores = new Map()) {
  const net = { root, state: "good", log: [], spoil: null };
  const href = (r) => new URL(typeof r === "string" ? r : r.url, ORIGIN).href;
  const store = (map) => ({
    match: async (r) => map.get(href(r))?.clone(),
    put: async (r, v) => void map.set(href(r), v),
    delete: async (r) => map.delete(href(r)),
    keys: async () => [...map.keys()].map((url) => ({ url })),
    addAll: async () => {},
  });
  const start = () => {
    const handlers = {};
    const context = vm.createContext({
      URL, Response, Headers, crypto: globalThis.crypto, Uint8Array, Date,
      // a second of waiting is a millisecond here
      setTimeout: (done, ms) => setTimeout(done, ms / 50),
      caches: {
        open: async (name) => store(stores.get(name) ?? stores.set(name, new Map()).get(name)),
        keys: async () => [...stores.keys()],
        delete: async (name) => stores.delete(name),
      },
      fetch: (r) => {
        const url = new URL(href(r));
        net.log.push(url.pathname);
        if (net.state === "gone") return Promise.reject(new Error("offline"));
        if (net.state === "silent") return new Promise(() => {});
        const file = join(net.root, url.pathname.endsWith("/") ? `${url.pathname}index.html` : url.pathname);
        const answer = existsSync(file) ? new Response(net.spoil?.[url.pathname] ?? readFileSync(file), { status: 200, headers: { "content-type": "text/plain", "content-encoding": "br" } }) : new Response("", { status: 404 });
        Object.defineProperty(answer, "type", { value: "basic" });
        return Promise.resolve(answer);
      },
      self: { addEventListener: (name, handler) => (handlers[name] = handler), location: { origin: ORIGIN } },
    });
    vm.runInContext(readFileSync(join(root, "sw.js"), "utf8"), context);
    return handlers;
  };
  let handlers = start();
  let clients = 0;
  const ask = async (path, mode, id) => {
    let answer;
    const waiting = [];
    handlers.fetch({ request: { url: ORIGIN + path, method: "GET", mode }, clientId: mode === "navigate" ? "" : id, resultingClientId: mode === "navigate" ? id : "", respondWith: (value) => (answer = value), waitUntil: (value) => waiting.push(value) });
    const response = await answer;
    const text = await response.text();
    if (net.state === "good") await Promise.all(waiting);
    return text;
  };
  return {
    net, stores,
    restart: () => (handlers = start()),
    /** Opens a game as a page does: the document, then its scripts, one after the other. */
    open: async (game, scripts = ["app.js", "lib.js"], between = () => {}) => {
      const id = `page-${++clients}`;
      net.log.length = 0;
      const seen = [await ask(`/games/${game}/index.html`, "navigate", id)];
      for (const script of scripts) {
        await between();
        seen.push(await ask(`/games/${game}/${script}`, "cors", id));
      }
      return seen;
    },
    ask,
  };
}

const ONE = ["<a one>", "a one", "lib one"];
const NEXT = { "games/a/index.html": "<a two>", "games/a/app.js": "a two", "games/a/lib.js": "lib two" };
const TWO = Object.values(NEXT);

test("a release names every shipped file, and one changed byte changes only its own folder", () => {
  const before = releaseFiles(site());
  assert.deepEqual(Object.keys(before), ["ortak", "a", "b"]);
  assert.deepEqual(Object.keys(before.a.files), ["/games/a/app.js", "/games/a/index.html", "/games/a/lib.js"]);
  assert.deepEqual(Object.keys(before.b.files), ["/games/b/index.html"], "a game's own worker updates by itself");
  assert.equal(Object.keys(before.ortak.files).length, 6);
  const after = releaseFiles(site({ "games/a/lib.js": "lib onE" }));
  assert.notEqual(after.a.version, before.a.version);
  assert.equal(after.b.version, before.b.version);
  assert.equal(after.ortak.version, before.ortak.version);
  assert.throws(() => injectRelease("no marker", {}), /exactly one/);
});

test("what is on the phone opens without asking for one file again; only the question which release is out goes out", async () => {
  const root = site();
  writeRelease(root);
  const p = phone(root);
  assert.deepEqual(await p.open("a"), ONE);
  p.restart();
  assert.deepEqual(await p.open("a"), ONE);
  assert.deepEqual(p.net.log, ["/surum.json"]);
});

test("a line that is up but silent, or gone, opens the game from the phone", async () => {
  const root = site();
  writeRelease(root);
  const p = phone(root);
  await p.open("a");
  for (const state of ["silent", "gone"]) {
    p.net.state = state;
    p.restart();
    assert.deepEqual(await p.open("a"), ONE, state);
  }
});

test("a new release is taken at once, and its files never meet the old ones", async () => {
  const first = site(), second = site(NEXT);
  writeRelease(first);
  writeRelease(second);
  const p = phone(first);
  await p.open("a");
  p.net.root = second;
  p.restart();
  assert.deepEqual(await p.open("a"), TWO, "the very first opening after a release is the new one");
  p.net.state = "gone";
  p.restart();
  assert.deepEqual(await p.open("a"), TWO, "and it stays when the line goes");
});

test("right after a release a silent line opens the whole old game, not a mixture", async () => {
  const first = site(), second = site(NEXT);
  writeRelease(first);
  writeRelease(second);
  const p = phone(first);
  await p.open("a");
  // The new release was heard of while another game was opened; its files were never fetched.
  p.net.root = second;
  p.restart();
  await p.open("b", []);
  p.net.state = "silent";
  p.restart();
  assert.deepEqual(await p.open("a"), ONE);
});

test("a page that is open when a release goes out keeps reading the release it started with", async () => {
  const first = site(), second = site(NEXT);
  writeRelease(first);
  writeRelease(second);
  const p = phone(first);
  await p.open("a");
  let step = 0;
  const seen = await p.open("a", undefined, async () => {
    if (step++) return;
    p.net.root = second;
    await p.open("b", []);
  });
  assert.deepEqual(seen, ONE);
});

test("a file that is not byte for byte the one of the release is shown but never kept", async () => {
  const root = site();
  writeRelease(root);
  const p = phone(root);
  p.net.spoil = { "/games/a/app.js": "a page of an operator" };
  assert.equal((await p.open("a"))[1], "a page of an operator");
  p.net.spoil = null;
  p.restart();
  assert.deepEqual(await p.open("a"), ONE, "the next opening asks for it again");
  assert.deepEqual(p.net.log.filter((path) => path.startsWith("/games/")), ["/games/a/app.js"]);
});

test("at most the release before this one stays on the phone, and a kept file is unpacked", async () => {
  const roots = [1, 2, 3, 4].map((n) => site({ "games/a/app.js": `a ${n}` }));
  roots.forEach(writeRelease);
  const last = roots.at(-1);
  const q = phone(last);
  for (const [n, root] of roots.entries()) {
    q.net.root = root;
    q.restart();
    assert.equal((await q.open("a"))[1], `a ${n + 1}`);
  }
  await new Promise((done) => setTimeout(done, 20));
  const kept = [...q.stores.keys()].filter((name) => name.startsWith("tariklab-yayin:a:"));
  assert.equal(kept.length, 2);
  assert.ok(kept.includes(`tariklab-yayin:a:${versionsOf(releaseFiles(last)).a}`));
  assert.equal(q.stores.get(kept.at(-1)).get(`${ORIGIN}/games/a/app.js`).headers.get("content-encoding"), null);
});

test("a page of the site that has a copy is not waited for without end", async () => {
  const root = site();
  writeRelease(root);
  const p = phone(root, new Map([["cete-offline-v9", new Map([[`${ORIGIN}/`, new Response("home, kept")], [`${ORIGIN}/cete-savaslari`, new Response("empty shell")]])]]));
  p.net.state = "silent";
  assert.equal(await p.ask("/", "navigate", "h"), "home, kept");
  assert.equal(await p.ask("/oyna/a", "navigate", "s"), "empty shell");
});

test("the built site: the last step saw the files that are shipped, Boardworld's packed ones too", () => {
  if (!existsSync(".output/public/surum.json")) return;
  const shipped = releaseFiles(".output/public");
  const { groups } = JSON.parse(readFileSync(".output/public/surum.json", "utf8"));
  assert.deepEqual(groups, versionsOf(shipped));
  for (const [name, group] of Object.entries(shipped)) assert.deepEqual(JSON.parse(readFileSync(`.output/public/surum/${name}.json`, "utf8")), group, name);
  assert.ok(readFileSync(".output/public/sw.js", "utf8").includes(`const RELEASE = ${JSON.stringify(groups)};`));
});

test("the list of files is the very last step of a build, after everything that packs them", () => {
  const steps = JSON.parse(readFileSync("package.json", "utf8")).scripts.build.split(" && ");
  assert.deepEqual(steps, ["vite build", "node scripts/boardworld-build-assets.mjs --root .output/public", "node scripts/fetret-build-assets.mjs", "node scripts/release-files.mjs --root .output/public"]);
});
