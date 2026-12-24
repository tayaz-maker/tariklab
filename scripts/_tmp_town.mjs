import { createRequire } from "node:module";
import { townBrowser } from "./son-kasaba-browser.mjs";
const { chromium } = createRequire("/opt/npm-tools/node_modules/")("playwright");
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader"] });
const lang = process.argv[2];
const c = await b.newContext(); await c.addInitScript((l) => localStorage.setItem("tariklab.language", l), lang);
const page = await c.newPage(); page.on("pageerror", (e) => console.log("PAGEERR", e.message));
await page.goto("http://127.0.0.1:8123/_w.html", { waitUntil: "networkidle" });
const surface = await (await page.locator("iframe").elementHandle()).contentFrame();
await surface.locator("#menu-new").click(); await surface.locator("#confirm-start").click(); await page.waitForTimeout(800);
try { await townBrowser(page, surface, "son-kasaba", lang, "/tmp/w/br"); console.log(lang, "BROWSER OK"); }
catch (e) { console.log(lang, String(e.stack).slice(0, 1500)); }
await b.close();
