/* Çete Savaşları — kalıcı çevrimdışı.
 * İlk online ziyarette kabuk + asset cache'lenir. Sonra uçak modu çalışır.
 */
const CACHE = "cete-offline-v9";
const BUILD_ASSETS = /* TARIKLAB_BUILD_ASSETS */ [];
/* What the build knows of itself: one fingerprint for every game folder and one, "ortak", for what they share
 * (scripts/release-files.mjs). Without it (the source file, a plain static server) everything below works as before. */
const RELEASE = /* TARIKLAB_RELEASE */ null;
const SHELL = ["/", "/cete-savaslari", "/favicon.svg", "/manifest.webmanifest", "/i18n/tlab-i18n.js", "/i18n/deep-en.js", "/i18n/deep-en-final.js", "/i18n/boot.js", "/credits.html"].concat(BUILD_ASSETS);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL).catch(() => undefined))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      for (const key of keys.filter((key) => key.startsWith("cete-offline-"))) {
        const cache = await caches.open(key);
        for (const request of await cache.keys()) {
          const url = new URL(request.url);
          if (url.origin === self.location.origin && isRetiredJitem(url)) await cache.delete(request);
        }
      }
      await self.clients.claim();
    })(),
  );
});

function isRetiredJitem(url) {
  const archived = ["tc-sim-devlet", "kayip-telefon", "veto-h", "gett-oh", "satranc", "amiral-batti", "peg-solitaire", "labirent", "bukucu", "esik"];
  if (archived.some(slug => url.pathname === `/oyna/${slug}` || url.pathname === `/oyna/${slug}/` || url.pathname === `/games/${slug}` || url.pathname.startsWith(`/games/${slug}/`))) return true;
  return url.pathname === "/oyna/jitem-derin-ag" || url.pathname === "/oyna/jitem-derin-ag/" ||
    url.pathname === "/games/jitem-derin-ag" || url.pathname.startsWith("/games/jitem-derin-ag/");
}

function bypass(url) {
  const p = url.pathname;
  if (p.startsWith("/api/")) return true;
  if (p.startsWith("/auth/")) return true;
  return false;
}

function isAsset(url) {
  if (url.pathname.startsWith("/assets/")) return true;
  return /\.(?:js|css|png|jpe?g|svg|webp|woff2?|ico|webmanifest|gif)(?:$|\?)/.test(
    url.pathname,
  );
}

// Native ES module graph'lari: bir modulu eski cache'ten dondurmek, farkli
// deploy'lardan gelen parcalari karistirip render edilmis kontrolleri
// dinleyicisiz birakabiliyor. Bu oyunlar bu yuzden online'da tek tutarli
// deploy'dan yuklenir; cache yalniz cevrimdisi yedegidir.
const MODULE_GAME_PATHS = [
  "/games/tc-sim/",
  "/games/tc-sim-boardworld/",
  "/games/son-100-gun/",
  "/games/irrevocable/",
  "/games/clocked/",
  "/games/social-engine/",
  "/games/next-wave.js",
  "/games/next-wave/",
  "/games/shared/",
  "/games/apartman/",
  "/games/son-kasaba/",
  "/games/ihtilal/",
  "/games/hanedanian/",
  "/games/fetret/",
  "/i18n/",
];

function isModuleGameAsset(url) {
  return MODULE_GAME_PATHS.some((prefix) => url.pathname.startsWith(prefix));
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (bypass(url)) return;
  // Never revive the retired runtime or an old cached play wrapper, even offline.
  if (isRetiredJitem(url)) {
    event.respondWith(req.mode === "navigate"
      ? Response.redirect(new URL("/", self.location.origin).href, 302)
      : Promise.resolve(new Response("Bu oyun arşivlendi", {status: 410})));
    return;
  }
  // Retired products must not fall back to old runtime cache entries.
  if (url.pathname.startsWith("/games/darbe-h/") || url.pathname.startsWith("/atlas/")) {
    event.respondWith(Promise.resolve(new Response("Bu ürün kaldırıldı", {status: 410})));
    return;
  }

  if (RELEASE && groupOf(url)) {
    event.respondWith(fromRelease(event, req, url));
    return;
  }
  if (req.mode === "navigate") {
    event.respondWith(RELEASE ? patientPage(event, req) : networkFirst(req));
    return;
  }
  if (isModuleGameAsset(url)) {
    event.respondWith(networkFirst(req));
    return;
  }
  if (isAsset(url)) {
    event.respondWith(staleWhileRevalidate(req));
    return;
  }
  event.respondWith(networkFirst(req));
});

/* ------------------------------------------------------------------ a release on a weak line
 * Every file used to be asked for again at every opening. On a phone that meant forty to a hundred and forty questions
 * for a game that was already there: seconds of a blank screen on a weak line, and no game at all on a line that is up
 * but silent. Now one small question is asked, "which release is out?" (/surum.json). While the answer is the one the
 * phone has, its files are used as they are; another answer opens a new, empty store, so files of two releases never
 * meet in one. What goes into a store is first compared with the fingerprint the build wrote down for it. */
const STORE = "tariklab-yayin:";
const VERSIONS = "/surum.json";
/** So long the answer is waited for before the phone starts from what it has. */
const ANSWER = 1200;
/** So long a page of the site itself is waited for when a copy of it is there, and when only the empty shell is. */
const PAGE = 2500;
const SHELL_PAGE = 6000;
const SHARED_PATHS = ["/i18n/", "/brand/", "/vendor/", "/games/shared/", "/games/next-wave/", "/games/next-wave.js"];

const later = (ms, value) => new Promise((done) => setTimeout(() => done(value), ms));
const storeName = (group, version) => `${STORE}${group}:${version}`;

function groupOf(url) {
  if (SHARED_PATHS.some((path) => url.pathname.startsWith(path))) return "ortak";
  const slug = /^\/games\/([^/]+)\//.exec(url.pathname)?.[1];
  // HANEDANIAN's own worker keeps its package; this one must not hand it an old copy of that worker.
  if (!slug || url.pathname.endsWith("/sw.js")) return null;
  return Object.hasOwn(RELEASE, slug) ? slug : null;
}

let known = RELEASE;
let live = null;
let asked = null;
let askedAt = 0;
/** Pages that are open keep the release they started with. */
const pages = new Map();

async function ask() {
  const cache = await caches.open(CACHE);
  if (known === RELEASE) {
    const kept = await cache.match(VERSIONS).then((answer) => answer?.json()).catch(() => null);
    if (kept?.groups && kept.from === JSON.stringify(RELEASE)) known = kept.groups;
  }
  const answer = fetch(VERSIONS, { cache: "no-store" })
    .then((response) => (response.ok ? response.json() : null))
    .then((found) => {
      if (!found?.groups) return null;
      live = known = found.groups;
      const kept = JSON.stringify({ ...found, from: JSON.stringify(RELEASE) });
      void cache.put(VERSIONS, new Response(kept, { headers: { "content-type": "application/json" } })).catch(() => undefined);
      void forgetOldReleases().catch(() => undefined);
      return found.groups;
    })
    .catch(() => null);
  return (await Promise.race([answer, later(ANSWER, null)])) || known;
}

function release(anew) {
  const age = Date.now() - askedAt;
  if (!asked || age > 600000 || (anew && age > 3000)) {
    askedAt = Date.now();
    asked = ask();
  }
  return asked;
}

/** One release back stays, for a page that is still open and for a line that fails right after a release. */
async function forgetOldReleases() {
  const older = {};
  for (const key of await caches.keys()) {
    if (!key.startsWith(STORE)) continue;
    const group = key.slice(STORE.length, key.lastIndexOf(":"));
    if (live[group] && key !== storeName(group, live[group])) (older[group] ??= []).push(key);
  }
  for (const keys of Object.values(older)) for (const key of keys.slice(0, -1)) await caches.delete(key);
}

/** The address a file is kept under: index.html and its folder are one page. */
function keptAs(url) {
  const plain = new URL(url.href);
  plain.hash = "";
  if (plain.pathname.endsWith("/index.html")) plain.pathname = plain.pathname.slice(0, -"index.html".length);
  return plain.href;
}

const lists = new Map();
function listOf(group, version) {
  const key = storeName(group, version);
  if (!lists.has(key)) {
    const list = fetch(`/surum/${group}.json?v=${version}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((found) => (found?.version === version ? found.files : null))
      .catch(() => null);
    lists.set(key, list);
    void list.then((found) => found || lists.delete(key));
  }
  return lists.get(key);
}

/** Only a file that is byte for byte the one of this release is kept. */
async function keep(group, version, url, response) {
  const files = await listOf(group, version);
  const path = url.pathname.endsWith("/") ? `${url.pathname}index.html` : url.pathname;
  if (!files?.[path]) return;
  const headers = new Headers(response.headers);
  const bytes = await response.arrayBuffer();
  const print = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].slice(0, 6).map((byte) => byte.toString(16).padStart(2, "0")).join("");
  if (print !== files[path]) return;
  // The bytes are already unpacked; what described their packing would be wrong now.
  for (const name of ["content-encoding", "content-length", "transfer-encoding"]) headers.delete(name);
  await (await caches.open(storeName(group, version))).put(keptAs(url), new Response(bytes, { status: 200, headers }));
  // The copy from the time before the stores is not needed twice.
  await (await caches.open(CACHE)).delete(url.href);
}

/** The release before this one, when nothing newer can be reached. */
async function fromOlder(group, key) {
  for (const name of (await caches.keys()).reverse()) {
    if (!name.startsWith(`${STORE}${group}:`)) continue;
    const hit = await (await caches.open(name)).match(key);
    if (hit) return { hit, version: name.slice(`${STORE}${group}:`.length) };
  }
  return null;
}

async function fromRelease(event, req, url) {
  const group = groupOf(url);
  const key = keptAs(url);
  const page = req.mode === "navigate";
  let groups = (!page && pages.get(event.clientId)) || (await release(page));
  let hit = await (await caches.open(storeName(group, groups[group]))).match(key);
  if (!hit && page && groups !== live) {
    // No answer in time, and the last release known here was never opened: the one before it is whole.
    const older = await fromOlder(group, key);
    if (older) {
      hit = older.hit;
      groups = { ...groups, [group]: older.version };
    }
  }
  if (page && event.resultingClientId) {
    pages.set(event.resultingClientId, groups);
    if (pages.size > 40) pages.delete(pages.keys().next().value);
  }
  if (hit) return hit;
  let fresh;
  try {
    fresh = await fetch(req);
  } catch {
    const older = await fromOlder(group, key);
    return older ? older.hit : kept(req, await caches.open(CACHE));
  }
  if (fresh.status === 200 && fresh.type === "basic") event.waitUntil(keep(group, groups[group], url, fresh.clone()).catch(() => undefined));
  return fresh;
}

/** A page of the site: the new one, unless the line leaves us waiting although a copy is here. */
async function patientPage(event, req) {
  const fresh = networkFirst(req);
  event.waitUntil(fresh.then(() => undefined, () => undefined));
  const cache = await caches.open(CACHE);
  for (const [ms, address] of [[PAGE, req], [SHELL_PAGE - PAGE, "/cete-savaslari"]]) {
    const first = await Promise.race([fresh, later(ms, null)]);
    if (first) return first;
    const copy = await cache.match(address);
    if (copy) return navigationResponse(req, copy);
  }
  return fresh;
}

// A retained cache entry may have been written by an older worker before
// navigation responses were normalized. Preserve its payload and HTTP metadata,
// but do not return redirect history to a request with redirect mode "manual".
function navigationResponse(req, response) {
  if (req.mode !== "navigate" || !response.redirected) return response;
  return new Response(response.body, {
    status: response.status, statusText: response.statusText, headers: response.headers,
  });
}

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    const fresh = await fetch(req);
    if (fresh && fresh.ok) {
      const cached = navigationResponse(req, fresh.clone());
      // Cache persistence is optional; a full cache must not hide fresh HTML.
      await cache.put(req, cached).catch(() => undefined);
    }
    return fresh;
  } catch {
    return kept(req, cache);
  }
}

/** What the phone has when the line is gone. */
async function kept(req, cache) {
    const hit = await cache.match(req);
    if (hit) return navigationResponse(req, hit);
    if (req.mode === "navigate") {
      // Cloudflare canonicalizes game index.html URLs to their directory. Its
      // redirect may be followed outside this fetch handler, caching that URL.
      const canonical = new URL(req.url);
      if (canonical.pathname.startsWith("/games/") && canonical.pathname.endsWith("/index.html")) {
        canonical.pathname = canonical.pathname.slice(0, -"index.html".length);
        const game = await cache.match(canonical.href);
        if (game) return navigationResponse(req, game);
      }
      // The home page is written out by the server for its own address. Any other
      // address starts from the empty shell, which draws whatever page is asked for.
      const shell = (await cache.match("/cete-savaslari")) || (await cache.match("/"));
      if (shell) return navigationResponse(req, shell);
    }
    return new Response("Çevrimdışı", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  const fetching = fetch(req)
    .then((res) => {
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    })
    .catch(() => hit);
  return hit || fetching;
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = "/cete-savaslari";
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((list) => {
        for (const c of list) {
          if ("focus" in c) {
            c.focus();
            if ("navigate" in c) c.navigate(url);
            return;
          }
        }
        if (self.clients.openWindow) return self.clients.openWindow(url);
      }),
  );
});
