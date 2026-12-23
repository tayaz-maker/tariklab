#!/usr/bin/env node
// FETRET: görsellerin yerleşim denetimi. "Her resim doğru yerde mi, her yerin resmi var mı?"
//   - her kartın `gorsel` alanı iki boyda da var olan bir olay sahnesini gösterir
//   - kişi ve dış güç portre eşlemesi (arayuz/v2/portre.js) gerçek aktörleri ve var olan portreleri gösterir
//   - şehzadelerin portreleri üç boyda da vardır
//   - panel başlık resimleri ve simge takımı yerindedir
//   - "kullanma" listesindeki dosyalar (kullanıcı talimatı) yayında yoktur
// Hiçbir karta bağlı olmayan sahneler hata değildir; bilgi olarak dökülür.
// Kullanım: node scripts/fetret-yerlesim-denetle.mjs  (sorun varsa çıkış kodu 1)
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const KOK = fileURLToPath(new URL("..", import.meta.url));
const OYUN = join(KOK, "public/games/fetret");
const oku = (yol) => readFileSync(join(OYUN, yol), "utf8");

/**
 * Kullanıcının "kullanma" listesi: ham adlarıyla. Yayındaki dosya adlarında bu kökler aranır.
 * Liste ilk partilerdeki asılları kasteder (ham5 madalyonu, ham7 arayüz parçaları). PARTİ 17'de (ham9) gelen yeniden
 * çizimlerden denetimi geçenler başka adla yayındadır ve kaynakları dönüşüm kayıtlarında yazılıdır: madalyon
 * `tahtta-3.webp` (YENIDEN-DENETIM.md) ve mühür `muhur.webp` (ARAYUZ-DENETIM.md §5).
 */
export const KULLANMA = ["minyatur.tahtta.3", "panel.cerceve.1", "dugme.1", "dugme.2", "doku.ipek_lacivert", "doku.ceviz", "muhur.2"];

export function yerlesimDenetle() {
  const sorunlar = [];
  const var_ = (yol) => existsSync(join(OYUN, yol));
  const { kartlar } = JSON.parse(oku("veri/kartlar.json"));
  const oyun = JSON.parse(oku("veri/oyun_verisi.json"));

  // 1) Kart → olay sahnesi
  const kullanilan = new Set();
  for (const k of kartlar) {
    if (!k.gorsel) {
      sorunlar.push(`kart ${k.id}: gorsel alanı yok`);
      continue;
    }
    kullanilan.add(k.gorsel);
    for (const ek of ["", "~sm"]) if (!var_(`varlik/olay/${k.gorsel}${ek}.webp`)) sorunlar.push(`kart ${k.id}: varlik/olay/${k.gorsel}${ek}.webp yok`);
  }
  const sahneler = readdirSync(join(OYUN, "varlik/olay")).filter((f) => f.endsWith(".webp") && !f.includes("~")).map((f) => f.slice(0, -5));
  const bosta = sahneler.filter((s) => !kullanilan.has(s));

  // 2) Kişi ve dış güç portreleri
  const portre = oku("arayuz/v2/portre.js");
  const govde = portre.match(/const KISI_PORTRESI = Object\.freeze\(\{([\s\S]*?)\}\);/)?.[1];
  if (!govde) sorunlar.push("portre.js: KISI_PORTRESI okunamadı");
  const esleme = [...(govde ?? "").matchAll(/([a-z0-9_]+): "([^"]+)"/g)].map((m) => [m[1], m[2]]);
  const aktorler = new Set((Array.isArray(oyun.aktorler) ? oyun.aktorler : Object.values(oyun.aktorler)).map((a) => a.id));
  const sehzadeler = Array.isArray(oyun.sehzadeler) ? oyun.sehzadeler.map((s) => s.id) : Object.keys(oyun.sehzadeler);
  for (const [id, dosya] of esleme) {
    if (!aktorler.has(id) && !sehzadeler.includes(id)) sorunlar.push(`portre eşlemesi: ${id} oyun verisinde aktör ya da şehzade değil`);
    for (const ek of ["", "~sm", "~xs"]) if (!var_(`varlik/portre/${dosya}${ek}.webp`)) sorunlar.push(`portre eşlemesi ${id}: varlik/portre/${dosya}${ek}.webp yok`);
  }
  // Aynı tip portresi birden çok kişiye verilmez (iki kişi aynı yüzle görünmesin).
  const sayim = new Map();
  for (const [id, dosya] of esleme) sayim.set(dosya, [...(sayim.get(dosya) ?? []), id]);
  for (const [dosya, kimler] of sayim) if (kimler.length > 1) sorunlar.push(`portre ${dosya} birden çok kişide: ${kimler.join(", ")}`);
  const portresiz = [...aktorler].filter((id) => !esleme.some(([e]) => e === id));

  // 3) Şehzade portreleri
  for (const id of sehzadeler) for (const ek of ["", "~sm", "~xs"]) if (!var_(`varlik/portre/kisi.${id}${ek}.webp`)) sorunlar.push(`şehzade ${id}: varlik/portre/kisi.${id}${ek}.webp yok`);

  // 4) Arayüz resimleri: kodun istediği başlık resimleri
  const istenenBanner = new Set();
  for (const f of ["sekme.js", "pencere.js"]) {
    const metin = oku(`arayuz/v2/${f}`);
    for (const m of metin.matchAll(/bant: "arayuz\/banner\.([a-z]+)"/g)) istenenBanner.add(m[1]);
    for (const m of metin.matchAll(/banner\.([a-z]+)~sm\.webp/g)) istenenBanner.add(m[1]);
  }
  for (const ad of istenenBanner) for (const ek of ["", "~sm"]) if (!var_(`varlik/arayuz/banner.${ad}${ek}.webp`)) sorunlar.push(`başlık resmi: varlik/arayuz/banner.${ad}${ek}.webp yok`);
  for (const f of ["ikonlar.webp", "ikonlar~altin.webp", "ikonlar~kucuk~altin.webp", "muhur.webp"]) if (!var_(`varlik/arayuz/${f}`)) sorunlar.push(`varlik/arayuz/${f} yok`);

  // 5) "Kullanma" listesi yayında yok
  const hepsi = [];
  const gez = (klasor) => {
    for (const ad of readdirSync(join(OYUN, klasor), { withFileTypes: true })) {
      if (ad.isDirectory()) gez(`${klasor}/${ad.name}`);
      else hepsi.push(`${klasor}/${ad.name}`);
    }
  };
  gez("varlik");
  for (const yasak of KULLANMA) for (const f of hepsi) if (f.split("/").pop().startsWith(`${yasak}.`) || f.split("/").pop().startsWith(`${yasak}@`)) sorunlar.push(`kullanma listesindeki dosya yayında: ${f}`);

  return { sorunlar, bilgi: { kart: kartlar.length, sahne: sahneler.length, kullanilanSahne: kullanilan.size, bostaSahne: bosta, portreEslemesi: esleme.length, portresizAktor: portresiz, baslikResmi: [...istenenBanner].sort() } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { sorunlar, bilgi } = yerlesimDenetle();
  console.log(`${bilgi.kart} kart → ${bilgi.kullanilanSahne} sahne (toplam ${bilgi.sahne}); karta bağlı olmayan: ${bilgi.bostaSahne.join(", ") || "yok"}`);
  console.log(`portre eşlemesi ${bilgi.portreEslemesi} kişi; portresi olmayan aktör: ${bilgi.portresizAktor.join(", ") || "yok"}`);
  console.log(`başlık resimleri: ${bilgi.baslikResmi.join(", ")}`);
  if (sorunlar.length) {
    console.error(`${sorunlar.length} sorun:\n- ${sorunlar.join("\n- ")}`);
    process.exit(1);
  }
  console.log("Yerleşim denetimi temiz.");
}
