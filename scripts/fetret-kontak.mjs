// FETRET: bir klasördeki ham görsellerden kontak sayfası (küçük görünümler) çıkarır; gözle denetim içindir.
// Kullanım: node scripts/fetret-kontak.mjs --ham <klasör> --cikti <png> [--on ikon.] [--sutun 8] [--kutu 180] [--zemin "#777"]
import { readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const arg = (ad, v) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : v;
};
const ham = path.resolve(arg("ham"));
const onEkler = arg("on", "").split(",");
const sutun = Number(arg("sutun", 8));
const kutu = Number(arg("kutu", 180));
const dosyalar = readdirSync(ham).filter((d) => /\.(png|webp)$/.test(d) && onEkler.some((o) => d.startsWith(o))).sort();
const html = `<body style="margin:0;background:${arg("zemin", "#6b6b6b")};font:11px sans-serif;color:#fff"><div style="display:grid;grid-template-columns:repeat(${sutun},${kutu}px);gap:6px;padding:6px">${dosyalar
  .map((d) => `<figure style="margin:0"><img src="${pathToFileURL(path.join(ham, d)).href}" style="width:${kutu}px;height:${kutu}px;object-fit:contain;display:block"><figcaption>${d.replace(/\.(png|webp)$/, "")}</figcaption></figure>`)
  .join("")}</div></body>`;
const t = await chromium.launch();
const s = await t.newPage({ viewport: { width: sutun * (kutu + 6) + 6, height: 600 } });
// Yerel dosyalar yalnız dosya kökenli sayfadan yüklenir: sayfa ham klasörün yanına geçici olarak yazılır.
const gecici = path.join(ham, ".kontak.html");
writeFileSync(gecici, html);
await s.goto(pathToFileURL(gecici).href, { waitUntil: "load" });
rmSync(gecici);
await s.screenshot({ path: path.resolve(arg("cikti")), fullPage: true });
await t.close();
console.log(`${dosyalar.length} görsel`);
