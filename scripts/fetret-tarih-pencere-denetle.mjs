#!/usr/bin/env node
// FETRET: tarihî kartların açıldığı pencereyi (kosul.tarih ya da kosul.tur) dayandıkları kronoloji kaydının tarihiyle
// karşılaştırır (hafif denetim; test değildir). Uyuşmayanları döker; her biri elle değerlendirilir
// (docs/fetret/TARIH-DENETIM-SURUM-2.md). Kullanım: node scripts/fetret-tarih-pencere-denetle.mjs
import { readFileSync } from "node:fs";

const oku = (yol) => JSON.parse(readFileSync(new URL(`../${yol}`, import.meta.url), "utf8"));
const kr = Object.fromEntries(oku("docs/fetret/data/kronoloji.json").kayitlar.map((x) => [x.id, x]));
const { kartlar } = oku("public/games/fetret/veri/kartlar.json");
const uc = (s, son) => { const p = s.trim().split("-"); const y = +p[0], m = p[1] ? +p[1] : son ? 12 : 1, g = p[2] ? +p[2] : son ? new Date(y, m, 0).getDate() : 1; return Date.UTC(y, m - 1, g) / 864e5; };
const aralik = (d) => { const [a, b] = String(d).includes("..") ? String(d).split("..") : [d, d]; return [uc(a, false), uc(b, true)]; };
// tur n: mevsim başı. tur 1 = 1 Eylül 1402 (Güz), her tur 3 ay.
const turBas = (n) => Date.UTC(1402, 8 + 3 * (n - 1), 1) / 864e5;
const turSon = (n) => Date.UTC(1402, 8 + 3 * n, 0) / 864e5;
const yaz = (g) => new Date(g * 864e5).toISOString().slice(0, 7);
let n = 0; const cik = [];
for (const c of kartlar) {
  if (!c.tarihRef?.length || !c.kosul) continue;
  let p = null;
  if (c.kosul.tarih) p = [uc(c.kosul.tarih[0], false), uc(c.kosul.tarih[1] ?? c.kosul.tarih[0], true)];
  else if (c.kosul.tur) p = [turBas(c.kosul.tur[0]), turSon(c.kosul.tur[1] ?? 44)];
  if (!p) continue;
  n++;
  // Kartın "asıl" olayı: pencereye en yakın, oyun içi kayıt.
  const adaylar = c.tarihRef.map((r) => kr[r]).filter(Boolean).filter((x) => x.kapsam !== "oyun_oncesi");
  if (c.tarihRef.some((r) => !kr[r])) cik.push([c.id, "KAYIT YOK: " + c.tarihRef.filter((r) => !kr[r]).join(",")]);
  if (!adaylar.length) continue;
  const uzak = (x) => { const [e0, e1] = aralik(x.tarih.deger); return p[1] < e0 ? e0 - p[1] : p[0] > e1 ? p[0] - e1 : 0; };
  const enYakin = adaylar.slice().sort((a, b) => uzak(a) - uzak(b))[0];
  const [e0] = aralik(enYakin.tarih.deger);
  const d = uzak(enYakin);
  if (d > 0) cik.push([c.id, c.etiket ?? "", (c.kosul.akis ?? c.kosul.mod ?? ""), `kart ${yaz(p[0])}..${yaz(p[1])}`, `${enYakin.id} ${enYakin.tarih.deger}`, p[1] < e0 ? `kart ${Math.round(d)} gün ÖNCE kapanıyor` : `kart ${Math.round(d)} gün SONRA açılıyor`]);
}
console.log("pencereli tarihRef kartı:", n, "uyuşmayan:", cik.length);
for (const s of cik.sort((a, b) => a[0] < b[0] ? -1 : 1)) console.log(s.join(" | "));
