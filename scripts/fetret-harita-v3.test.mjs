// FETRET harita sürüm 3 (veri/harita-v3.json) testleri: oyunun bağlı olduğu her alan (il ve ülke kimlikleri, yolları,
// etiketler, şehirler, sınır parçaları, boğaz ve deniz yolları) sürüm 2 ile birebir aynı; il ve saray komşuluğu
// geometriden yeniden hesaplanınca oyun verisiyle aynı; çizim katmanı (sanat) eksiksiz ve oyun verisiyle hizalı; boyut
// bütçeleri tutuyor. Çizim scripts/fetret-harita-v3-uret.py ile üretilir.
// Dayanak: docs/fetret/BRIEF.md §11.4 (harita verisi sıkıştırılmış < 300 KB); veri/oyun_verisi.json (komsuluk, saraylar).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const KOK = fileURLToPath(new URL("..", import.meta.url));
const OYUN_KOK = join(KOK, "public/games/fetret");
const oku = (ad) => JSON.parse(readFileSync(join(OYUN_KOK, "veri", ad), "utf8"));
const V2 = oku("harita-v2.json");
const V3 = oku("harita-v3.json");
const OYUN = oku("oyun_verisi.json");

// Sürüm 3'te yalnız bunlar değişir: sürüm 2'nin çizim alanları (yerlerini sanat alır), sürüm numarası ve kaynak notu.
const V2_CIZIM = ["kiyi", "derinlik", "suCizgileri", "dalgalar", "dagAlani", "daglar", "adaciklar", "akarsular", "goller", "nehirler"];
const V3_EK = ["sanat", "surum", "kaynak"];

/** Göreli ya da mutlak M/L/Z yolunu halkalara çözer (onda bir birimlik tamsayı köşeler; ortak kenarlar eşleşsin). */
function yolCoz(yol) {
  const halkalar = [];
  let halka = null;
  let komut = null;
  let x = 0;
  let y = 0;
  const parca = yol.match(/[MmLlZz]|-?\d+(?:\.\d+)?/g) || [];
  for (let i = 0; i < parca.length; ) {
    const t = parca[i];
    if (/^[MmLlZz]$/.test(t)) {
      if (t === "z" || t === "Z") {
        halkalar.push(halka);
        halka = null;
      } else {
        if (t === "M" || t === "m") halka = [];
        komut = t;
      }
      i++;
      continue;
    }
    const a = Math.round(Number(t) * 10);
    const b = Math.round(Number(parca[i + 1]) * 10);
    i += 2;
    if (komut === "M" || komut === "L") [x, y] = [a, b];
    else [x, y] = [x + a, y + b];
    if (komut === "M") komut = "L";
    if (komut === "m") komut = "l";
    halka.push([x, y]);
  }
  return halkalar;
}

/** Ortak kenarı olan bölge çiftleri ("a~b", sıralı). */
function komsuCiftler(bolgeler) {
  const kenar = new Map();
  for (const [kimlik, yol] of Object.entries(bolgeler))
    for (const h of yolCoz(yol))
      for (let i = 0; i < h.length; i++) {
        const [p, q] = [h[i], h[(i + 1) % h.length]];
        if (p[0] === q[0] && p[1] === q[1]) continue;
        const k = p[0] < q[0] || (p[0] === q[0] && p[1] < q[1]) ? `${p}|${q}` : `${q}|${p}`;
        if (!kenar.has(k)) kenar.set(k, new Set());
        kenar.get(k).add(kimlik);
      }
  const ciftler = new Set();
  for (const s of kenar.values()) {
    const l = [...s].sort();
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) ciftler.add(`${l[i]}~${l[j]}`);
  }
  return ciftler;
}

test("oyun alanları: sürüm 3, sürüm 2'nin çizim dışındaki her alanını birebir taşır (kimlik, yol, etiket, sınır)", () => {
  const anahtar2 = Object.keys(V2).filter((k) => !V2_CIZIM.includes(k) && k !== "surum" && k !== "kaynak");
  const anahtar3 = Object.keys(V3).filter((k) => !V3_EK.includes(k));
  assert.deepEqual(anahtar3.sort(), anahtar2.sort());
  for (const k of anahtar2) assert.deepEqual(V3[k], V2[k], k);
  assert.equal(V3.surum, 3);
});

test("komşuluk: il-il ve saray-il komşuluğu sürüm 3 geometrisinden hesaplanınca oyun verisiyle birebir", () => {
  const bolgeler = {};
  for (const [k, v] of Object.entries(V3.iller)) bolgeler[k] = v.yol;
  for (const [k, v] of Object.entries(V3.ulkeler)) bolgeler[`ulke:${k}`] = v.yol;
  const ciftler = komsuCiftler(bolgeler);
  const iller = new Set(Object.keys(V3.iller));
  const ilIl = [...ciftler].filter((c) => c.split("~").every((x) => iller.has(x))).sort();
  assert.deepEqual(ilIl, OYUN.komsuluk.map((c) => [...c].sort().join("~")).sort());
  for (const [saray, s] of Object.entries(OYUN.saraylar)) {
    const geo = [...ciftler]
      .map((c) => c.split("~"))
      .filter((c) => c.includes(`ulke:${saray}`))
      .map((c) => c.find((x) => x !== `ulke:${saray}`))
      .filter((x) => iller.has(x))
      .sort();
    assert.deepEqual(geo, (s.komsu || []).filter((x) => !(s.denizle || []).includes(x)).sort(), saray);
  }
});

test("komşuluk: denetim bozulmayı yakalar (bir ili uzağa taşıyınca komşulukları kaybolur)", () => {
  const bolgeler = Object.fromEntries(Object.entries(V3.iller).map(([k, v]) => [k, v.yol]));
  bolgeler.edirne = "M10 10l5 0 0 5 -5 0z";
  const ciftler = komsuCiftler(bolgeler);
  assert.ok(!ciftler.has("edirne~gelibolu") && !ciftler.has("edirne~filibe"));
});

test("sanat: her çizim katmanı dolu; bant ve bölge yazısı oyun verisiyle hizalı", () => {
  const A = V3.sanat;
  for (const k of ["kiyi", "noktalar", "goller", "golIc", "akarsular"]) assert.ok(typeof A[k] === "string" && A[k].startsWith("M"), k);
  assert.equal(A.suCizgileri.length, 5);
  for (const k of ["dalgalar"]) assert.ok(A[k].length > 0, k);
  for (const k of ["hat", "tarama"]) assert.ok(A.daglar[k].startsWith("M"), `daglar.${k}`);
  for (const k of ["hat", "govde", "boya"]) assert.ok(A.ormanlar[k].startsWith("M"), `ormanlar.${k}`);
  const nehir = A.nehirler.map((n) => n.ad);
  for (const ad of ["Tuna", "Meriç", "Vardar", "Sakarya", "Kızılırmak", "Yeşilırmak", "Gediz", "Büyük Menderes"]) assert.ok(nehir.includes(ad), `ana nehir eksik: ${ad}`);
  assert.deepEqual(
    A.bogazlar.map((b) => b.ad).sort(),
    V3.bogazlar.map((b) => b.ad).sort(),
  );
  // Renk bandı: her sınır parçası için iki yan, her yanda dar ve geniş şerit.
  assert.equal(A.bantlar.length, V3.sinirlar.length);
  for (const b of A.bantlar) assert.ok(b.length === 2 && b.every((yan) => yan.length === A.bantUzaklik.length));
  // Bölge yazısı yayları: her ülkenin her etiketi için bir yay.
  for (const [k, u] of Object.entries(V3.ulkeler)) assert.equal(A.bolgeYazilari[k]?.length, (u.etiketler ?? [u.etiket]).length, k);
});

test("sanat: süs yerleri çerçevenin içinde; zemin raster dosyaları var ve bütçede", () => {
  const [gx, gy, gw, gh] = V3.gorunum;
  const S = V3.sanat.sus;
  const icinde = (x, y) => x >= gx && x <= gx + gw && y >= gy && y <= gy + gh;
  assert.ok(icinde(S.pusula.x, S.pusula.y) && icinde(S.pusula2.x, S.pusula2.y));
  assert.ok(icinde(S.kartus.x, S.kartus.y) && icinde(S.kartus.x + S.kartus.w, S.kartus.y + S.kartus.h));
  for (const g of S.gemiler) assert.ok(icinde(g.x, g.y) && ["kadirga", "yelkenli"].includes(g.tur), JSON.stringify(g));
  const z = V3.sanat.zemin;
  assert.ok(z.x <= gx && z.y <= gy && z.x + z.w >= gx + gw && z.y + z.h >= gy + gh, "zemin çerçeveyi örtmeli");
  const boyut = (d) => statSync(join(OYUN_KOK, d)).size;
  assert.ok(boyut(z.dosya) < 400_000, `${z.dosya}: ${boyut(z.dosya)} bayt`);
  assert.ok(boyut(z.kucuk) < 120_000, `${z.kucuk}: ${boyut(z.kucuk)} bayt`);
});

test("boyut: sıkıştırılmış harita verisi < 300 KB (BRIEF §11.4)", () => {
  const ham = readFileSync(join(OYUN_KOK, "veri/harita-v3.json"));
  assert.ok(gzipSync(ham, { level: 9 }).length < 300_000, `${gzipSync(ham).length} bayt`);
});
