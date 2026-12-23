/* One complete copy of the game is installed together, so a session never mixes
 * files of two versions. A failed install leaves the working copy in place. */
const VERSION = /* HANEDANIAN_BUILD_VERSION */ "hanedanian-package-dev-1";
const ROOT = "/games/hanedanian/";
const FILES = [
  "index.html",
  "style.css",
  "app.js",
  "describe.js",
  "engine.js",
  "events-data.js",
  "events.js",
  "gallery.js",
  "geometry.js",
  "gifenc-1.0.3.esm.js",
  "i18n.js",
  "icons.js",
  "map.js",
  "motion.js",
  "orders.js",
  "panels.js",
  "people.js",
  "portrait.js",
  "rivals.js",
  "rules.js",
  "save.js",
  "scenes.js",
  "share.js",
  "sheets.js",
  "state.js",
  "tamga.js",
  "text-en.js",
  "text-pl.js",
  "text-tr.js",
  "ui.js",
  "war.js",
  "world.js",
  "alegreya.woff2",
  "alegreya-italic.woff2",
  "alegreya-sans-regular.woff2",
  "alegreya-sans-medium.woff2",
  "alegreya-sans-bold.woff2",
  "alegreya-sans-extrabold.woff2",
  "icon.svg",
  "manifest.webmanifest",
].map((path) => ROOT + path);
// A file only the first edition of the game had.
const FIRST_EDITION = ROOT + "campaign.js";

const expectedType = (path) =>
  /\.m?js$/.test(path) ? /javascript/
  : path.endsWith(".css") ? /text\/css/
  : path.endsWith(".svg") ? /image\/svg\+xml/
  : path.endsWith(".woff2") ? /font\/woff2|application\/(?:font-woff2|octet-stream)/
  : path.endsWith(".webmanifest") ? /(?:manifest\+json|application\/json)/
  : /text\/html/;

const oldPackages = async () => (await caches.keys()).filter((key) => key.startsWith("hanedanian-package-") && key !== VERSION);
async function holdsFirstEdition(keys) {
  for (const key of keys) if (await (await caches.open(key)).match(FIRST_EDITION)) return true;
  return false;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const responses = await Promise.all(
        FILES.map(async (path) => {
          const response = await fetch(new Request(path, { cache: "reload" }));
          if (!response.ok) throw new Error(`Game package incomplete: ${path}`);
          const contentType = response.headers.get("content-type") || "";
          if (!expectedType(path).test(contentType)) throw new Error(`Invalid game module: ${path}`);
          // Fetch resolves at the headers. Finish each body before awaiting the
          // complete package, so install-time request limits can release slots.
          await response.clone().arrayBuffer();
          // Hosts may redirect index.html to the directory URL, and a reload cannot
          // use a cached redirected response. Keep the page, drop its redirect history.
          const cached = path.endsWith(".html") && response.redirected
            ? new Response(response.body, { status: response.status, statusText: response.statusText, headers: response.headers })
            : response;
          return [path, cached];
        }),
      );
      const cache = await caches.open(VERSION);
      await Promise.all(responses.map(([path, response]) => cache.put(path, response)));
      // Later versions wait until every open game is closed. The first edition is
      // a different game with files that no longer exist, so it is replaced at once.
      if (await holdsFirstEdition(await oldPackages())) await self.skipWaiting();
    })(),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const old = await oldPackages(),
        first = await holdsFirstEdition(old);
      await Promise.all(old.map((key) => caches.delete(key)));
      await self.clients.claim();
      if (!first) return;
      // Not awaited: the reload itself is answered by this worker, which only
      // starts answering once activation is over.
      for (const client of await self.clients.matchAll({ type: "window" })) {
        if (new URL(client.url).pathname.startsWith(ROOT)) client.navigate(client.url).catch(() => {});
      }
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin || !(url.pathname === ROOT || FILES.includes(url.pathname))) return;
  if (url.pathname === ROOT + "sw.js") return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(VERSION),
        path = url.pathname === ROOT ? ROOT + "index.html" : url.pathname,
        hit = await cache.match(path);
      return hit || fetch(event.request);
    })(),
  );
});
self.addEventListener("message", (event) => {
  if (event.data?.type !== "CACHE_HANEDANIAN") return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION),
        results = await Promise.all(FILES.map((path) => cache.match(path)));
      event.ports[0]?.postMessage({ type: "HANEDANIAN_OFFLINE_READY", ok: results.every(Boolean), version: VERSION });
    })(),
  );
});
