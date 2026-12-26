// Minimal static server for local play and the browser bot: serves public/ on 127.0.0.1.
import http from "node:http";
import { once } from "node:events";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.env.SE_ROOT ? resolve(process.env.SE_ROOT) : resolve(import.meta.dirname, "../../public");
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json" };
// A local tour owns its listener. A busy fixed port must never silently select a different checkout.
export async function serve(port = 0) {
  const server = http.createServer(async (req, res) => {
    try {
      let file = resolve(root, "." + decodeURIComponent(new URL(req.url, "http://x").pathname));
      if (!file.startsWith(root + sep)) throw new Error("outside root");
      if ((await stat(file)).isDirectory()) file = resolve(file, "index.html");
      res.writeHead(200, { "content-type": mime[extname(file)] || "application/octet-stream", "cache-control": "no-store" });
      res.end(await readFile(file));
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  }).listen(port, "127.0.0.1");
  await once(server, "listening");
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = await serve(Number(process.env.SE_PORT || 8098));
  console.log(`http://127.0.0.1:${server.address().port}/games/social-engine/`);
}
