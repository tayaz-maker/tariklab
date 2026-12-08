// FETRET harita sürüm 3 (veri/harita-v3.json) testleri: oyunun bağlı olduğu her alan (il ve ülke kimlikleri, yolları,
// etiketler, şehirler, sınır parçaları, boğaz ve deniz yolları) sürüm 2 ile birebir aynı; il ve saray komşuluğu
// geometriden yeniden hesaplanınca oyun verisiyle aynı; çizim katmanı (sanat) eksiksiz ve oyun verisiyle hizalı; boyut
// bütçeleri tutuyor. Çizim scripts/fetret-harita-v3-uret.py ile üretilir.
// Dayanak: docs/fetret/BRIEF.md §11.4 (harita verisi sıkıştırılmış < 300 KB); veri/oyun_verisi.json (komsuluk, saraylar).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { adKaydi, cmapKodlari, woff2Tablolari } from "./fetret-yazi-oku.mjs";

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
  // Dağ ve orman: Grok damgaları (vektör tarama yerine); her damganın çizimi tanımlı.
  assert.ok(A.damgalar.dag.length >= 50 && A.damgalar.orman.length >= 8, "damga sayısı");
  for (const d of [...A.damgalar.dag, ...A.damgalar.orman, ...A.damgalar.kara]) assert.ok(A.susResimleri.damga[d.r] && d.w > 0 && d.h > 0, JSON.stringify(d));
  // Kara süsleri (PARTİ 13 ve 16): az ve dağınık; kutuları (6 birim payla) birbirine değmez, aynı çizim iki kez
  // kullanılmaz. Sınır ve nehirle çakışmayı scripts/fetret-harita-tuval.test.mjs denetler.
  const kara = A.damgalar.kara;
  assert.ok(kara.length >= 5 && kara.length <= 12, `kara süsü sayısı ${kara.length}`);
  assert.equal(new Set(kara.map((d) => d.r)).size, kara.length, "aynı kara süsü iki kez");
  for (const a of kara)
    for (const b of kara)
      if (a !== b) assert.ok(a.x + a.w + 6 <= b.x || b.x + b.w + 6 <= a.x || a.y + a.h + 6 <= b.y || b.y + b.h + 6 <= a.y, `${a.ad} ~ ${b.ad}`);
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
  for (const g of S.gemiler) assert.ok(icinde(g.x, g.y) && ["kadirga", "yelkenli"].includes(g.tur) && (!g.resim || V3.sanat.susResimleri.gemi[g.resim]), JSON.stringify(g));
  // Kadırga artık Grok çizimi (PARTİ 16); kodla çizim yalnız yedektir.
  assert.ok(V3.sanat.susResimleri.gemi.kadirga, "kadırga çizimi");
  for (const h of S.hayvanlar) assert.ok(icinde(h.x - h.w / 2, h.y - h.h / 2) && icinde(h.x + h.w / 2, h.y + h.h / 2), JSON.stringify(h));
  const z = V3.sanat.zemin;
  assert.ok(z.x <= gx && z.y <= gy && z.x + z.w >= gx + gw && z.y + z.h >= gy + gh, "zemin çerçeveyi örtmeli");
  const boyut = (d) => statSync(join(OYUN_KOK, d)).size;
  assert.ok(boyut(z.dosya) < 400_000, `${z.dosya}: ${boyut(z.dosya)} bayt`);
  assert.ok(boyut(z.kucuk) < 120_000, `${z.kucuk}: ${boyut(z.kucuk)} bayt`);
});

test("sanat (M5, PARTİ 13 ve 16): Grok süs çizimleri var, WebP, bütçede ve dönüşüm kaydında (PR #389, #392 ve #403, SHA-256)", () => {
  const R = V3.sanat.susResimleri;
  const dosyalar = [R.kose.dosya, R.kartus.dosya, R.kartus.kucuk, R.pusula.dosya, R.pusula.kucuk, R.yelkenli.dosya, R.hayvan.dosya, ...Object.values(R.hayvanlar ?? {}).map((d) => d.dosya), R.serit.dosya, R.serit.kucuk, ...Object.values(R.gemi).map((d) => d.dosya), ...Object.values(R.damga).map((d) => d.dosya), ...Object.values(R.sehir).map((d) => d.dosya)];
  const kayit = JSON.parse(readFileSync(join(OYUN_KOK, "varlik/harita/sus/DONUSUM.json"), "utf8"));
  const kayit5 = JSON.parse(readFileSync(join(OYUN_KOK, "varlik/harita/sus/DONUSUM-ham5.json"), "utf8"));
  const kayit8 = JSON.parse(readFileSync(join(OYUN_KOK, "varlik/harita/sus/DONUSUM-ham8.json"), "utf8"));
  // PARTİ 14 yeniden çizimi (PR #401, ham6/yeniden): deniz canavarı; ikinci deniz süsünde deniz yılanının yerine geçti.
  const kayitY = JSON.parse(readFileSync(join(OYUN_KOK, "varlik/harita/sus/DONUSUM-yeniden.json"), "utf8"));
  assert.match(kayitY.kaynak, /PR #401/);
  assert.deepEqual(kayitY.susler.map((x) => x.kaynak), ["hayvan.deniz.1.png"]);
  assert.deepEqual(V3.sanat.sus.hayvanlar.map((v) => v.resim ?? null), [null, "deniz-canavari"]);
  for (const v of V3.sanat.sus.hayvanlar) if (v.resim) assert.ok(R.hayvanlar[v.resim] && v.alan[0] >= v.w && v.alan[1] >= v.h, `${v.ad}: resim ve ayrılmış alan`);
  assert.match(kayit.kaynak, /PR #389/);
  assert.match(kayit5.kaynak, /PR #392/);
  assert.match(kayit8.kaynak, /PR #403/);
  // PARTİ 16'da kullanıcının yasakladığı dört çizim çevrilmez; çevrilen her dosya haritada kullanılır (ölü dosya yok).
  const YASAK = ["dag.kume.5.png", "dag.kume.7.png", "dalga.kume.8.png", "sehir.han.2.png"];
  assert.deepEqual(kayit8.kullanilmaz, YASAK);
  for (const x of kayit8.susler) {
    assert.ok(!YASAK.includes(x.kaynak), `${x.kaynak}: yasak çizim çevrilmiş`);
    for (const c of x.cikti) assert.ok(dosyalar.includes(c.dosya), `${c.dosya}: çevrilmiş ama haritada kullanılmıyor`);
  }
  for (const x of kayitY.susler) for (const c of x.cikti) assert.ok(dosyalar.includes(c.dosya), `${c.dosya}: çevrilmiş ama haritada kullanılmıyor`);
  const cikti = new Map([...kayit.susler, ...kayit5.susler, kayit5.serit, ...kayit8.susler, ...kayitY.susler].flatMap((x) => x.cikti.map((c) => [c.dosya, { ...c, kaynak: x.kaynak, sha256: x.sha256 }])));
  // Şerit: yatay tekrar birimi; dikey kenar aynı resmin döndürülmüşü (Grok'un dikey şeridi piksel piksel aynı).
  assert.deepEqual(kayit5.serit.tekrar, [340, 490, 2902, 695]);
  assert.match(kayit5.serit.dikey.sha256, /^[0-9a-f]{64}$/);
  for (const d of dosyalar) {
    const ham = readFileSync(join(OYUN_KOK, d));
    assert.equal(ham.toString("latin1", 8, 12), "WEBP", d);
    assert.ok(ham.length < (d === R.serit.dosya ? 80_000 : 60_000), `${d}: ${ham.length} bayt`);
    const c = cikti.get(d);
    assert.ok(c, `${d}: dönüşüm kaydında yok`);
    assert.equal(c.bayt, ham.length, `${d}: kayıttaki boyut`);
    assert.match(c.sha256, /^[0-9a-f]{64}$/);
  }
  // Büyük şehir çizimleri yalnız il şehirlerinde; Konya (Karaman başkenti) güç kaydında.
  for (const [il, r] of Object.entries(V3.sanat.sehirResimleri)) assert.ok(V3.iller[il] && R.sehir[r], `${il}: ${r}`);
  // Liman adları (portolan usulü, kıyıya dik): çerçevede, açı ±50° içinde; önemli limanlar ayrı.
  const [gx, gy, gw, gh] = V3.gorunum;
  for (const l of V3.sanat.limanlar) assert.ok(l.nokta[0] > gx && l.nokta[0] < gx + gw && l.nokta[1] > gy && l.nokta[1] < gy + gh && Math.abs(l.aci) <= 50, l.ad);
  assert.ok(V3.sanat.limanlar.filter((l) => l.onem).length >= 6);
  // Rumbalar üç takım: ana (mürekkep), yarım (yeşil), çeyrek (kızıl).
  for (const k of ["ana", "yarim", "ceyrek"]) assert.ok(V3.sanat.rumbalar[k].startsWith("M"), `rumbalar.${k}`);
});

// --- Renk ayrımı (M6): CIEDE2000, parşömen üstünde yıkama; renk körlüğü benzetimi (Machado 2009, tam şiddet) ---
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const srgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const PARSOMEN = [0.918, 0.862, 0.722];
const yikamaRgb = (h) => [1, 3, 5].map((i, k) => PARSOMEN[k] * ((parseInt(h.slice(i, i + 2), 16) / 255) * 0.58 + 0.42));
const CVD = {
  n: [1, 0, 0, 0, 1, 0, 0, 0, 1],
  p: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  d: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  t: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
};
function lab(rgb, m) {
  const l = rgb.map(lin);
  const c = [0, 1, 2].map((i) => Math.min(1, Math.max(0, srgb(m[3 * i] * l[0] + m[3 * i + 1] * l[1] + m[3 * i + 2] * l[2])))).map(lin);
  const X = [0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2], 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], 0.0193 * c[0] + 0.1192 * c[1] + 0.9505 * c[2]];
  const [fx, fy, fz] = [X[0] / 0.95047, X[1], X[2] / 1.08883].map((t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116));
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
function de2000([L1, a1, b1], [L2, a2, b2]) {
  const r = Math.PI / 180;
  const Cm = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const [a1p, a2p] = [(1 + G) * a1, (1 + G) * a2];
  const [C1, C2] = [Math.hypot(a1p, b1), Math.hypot(a2p, b2)];
  const h = (b, a) => ((Math.atan2(b, a) / r) % 360 + 360) % 360;
  const [h1, h2] = [h(b1, a1p), h(b2, a2p)];
  let dh = h2 - h1;
  if (C1 * C2 === 0) dh = 0;
  else if (dh > 180) dh -= 360;
  else if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(C1 * C2) * Math.sin((dh / 2) * r);
  const Lm = (L1 + L2) / 2;
  const Cmp = (C1 + C2) / 2;
  let hm = h1 + h2;
  if (C1 * C2 !== 0) hm = Math.abs(h1 - h2) <= 180 ? (h1 + h2) / 2 : h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2;
  const T = 1 - 0.17 * Math.cos((hm - 30) * r) + 0.24 * Math.cos(2 * hm * r) + 0.32 * Math.cos((3 * hm + 6) * r) - 0.2 * Math.cos((4 * hm - 63) * r);
  const Rc = 2 * Math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7));
  const RT = -Math.sin(2 * 30 * Math.exp(-(((hm - 275) / 25) ** 2)) * r) * Rc;
  const SL = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2);
  const [SC, SH] = [1 + 0.045 * Cmp, 1 + 0.015 * Cmp * T];
  return Math.sqrt(((L2 - L1) / SL) ** 2 + ((C2 - C1) / SC) ** 2 + (dH / SH) ** 2 + RT * ((C2 - C1) / SC) * (dH / SH));
}

test("güçler (M6): her güç ayrı renk; komşu iki güç normal görüşte ayrışır (ΔE2000 ≥ 8) ve deseni farklıdır", () => {
  const G = V3.sanat.gucler;
  const SEHZADE = Object.fromEntries(OYUN.sehzadeler.map((x) => [x.id, x.renk]));
  const renk = (g) => G[g].renk ?? SEHZADE[g];
  // Her ülke ve ada sahibi bir güçtür; renkler birbirinden ayrı; şehzade desenleri öteki güçlerinkiyle karışmaz.
  for (const id of [...Object.keys(V3.ulkeler), ...V3.adalar.map((a) => a.sahip).filter(Boolean)]) assert.ok(G[id]?.renk && G[id].desen, id);
  for (const p of Object.keys(SEHZADE)) assert.ok(G[p]?.desen && !G[p].renk, p);
  const renkler = Object.keys(G).map(renk);
  assert.equal(new Set(renkler).size, renkler.length, "iki güç aynı renkte");
  const sehzadeDesen = Object.keys(SEHZADE).map((p) => G[p].desen);
  assert.equal(new Set(sehzadeDesen).size, 4);
  for (const [g, k] of Object.entries(G)) if (!SEHZADE[g]) assert.ok(!sehzadeDesen.includes(k.desen), g);
  // Komşuluk: yabancı-yabancı (gucKomsu: sınır ve ada kıyısı), yabancı-şehzade (yabancı bir ile komşuysa her şehzade
  // o ili tutabilir), şehzade-şehzade.
  const kenar = new Set(V3.sanat.gucKomsu.map(([a, b]) => `${a}~${b}`));
  for (const s of V3.sinirlar) {
    const [u, il] = V3.ulkeler[s.a] && V3.iller[s.b] ? [s.a, s.b] : V3.ulkeler[s.b] && V3.iller[s.a] ? [s.b, s.a] : [];
    if (u && il) for (const p of Object.keys(SEHZADE)) kenar.add([u, p].sort().join("~"));
  }
  for (const a of Object.keys(SEHZADE)) for (const b of Object.keys(SEHZADE)) if (a < b) kenar.add(`${a}~${b}`);
  let enAz = Infinity;
  for (const k of kenar) {
    const [a, b] = k.split("~");
    assert.notEqual(G[a].desen, G[b].desen, `${k}: komşu güçlerin deseni aynı`);
    if (SEHZADE[a] && SEHZADE[b]) continue; // şehzade renkleri oyun verisinde sabit; ayrımı desen ve ad yapar
    const d = de2000(lab(yikamaRgb(renk(a)), CVD.n), lab(yikamaRgb(renk(b)), CVD.n));
    enAz = Math.min(enAz, d);
    assert.ok(d >= 8, `${k}: ΔE2000 ${d.toFixed(2)} < 8`);
  }
  assert.ok(Number.isFinite(enAz));
  // Renk körlüğünde renk yakınlaşabilir; ikinci kanal desendir (yukarıda her komşu çift için farklı). Bilgi için en
  // yakın çiftin uzaklığı da sınırın altına düşmemeli (benzetim hatası sınırı: ΔE2000 ≥ 2).
  for (const k of kenar) {
    const [a, b] = k.split("~");
    for (const t of ["p", "d", "t"]) assert.ok(de2000(lab(yikamaRgb(renk(a)), CVD[t]), lab(yikamaRgb(renk(b)), CVD[t])) >= 2, `${k} ${t}`);
  }
});

test("güçler (M6): sancak ve madalyon dosyaları var; başkentler çerçevede; il momentleri her il için", () => {
  const G = V3.sanat.gucler;
  const [gx, gy, gw, gh] = V3.gorunum;
  const md = JSON.parse(readFileSync(join(OYUN_KOK, "varlik/harita/madalyon/DONUSUM.json"), "utf8"));
  assert.match(md.kaynak, /PR #392/);
  // PARTİ 17 yeniden çizimi (PR #404, ham9/yeniden): üçüncü madalyon.
  const mdY = JSON.parse(readFileSync(join(OYUN_KOK, "varlik/harita/madalyon/DONUSUM-yeniden.json"), "utf8"));
  assert.match(mdY.kaynak, /PR #404/);
  const madalyon = { ...md.madalyonlar, ...mdY.madalyonlar };
  // Sarıklı: şehzadeler ve Müslüman beylikler; tahtta taçlı: Bizans; sedirde inci çemberli: Sırbistan ve Eflak.
  assert.match(G.bizans.madalyon, /tahtta-2\.webp$/);
  for (const id of ["sirbistan", "eflak"]) assert.match(G[id].madalyon, /tahtta-3\.webp$/, id);
  for (const id of ["suleyman", "mehmed", "musa", "isa", "germiyan", "candar", "karaman", "aydin"]) assert.match(G[id].madalyon, /tahtta-1\.webp$/, id);
  for (const [id, g] of Object.entries(G)) {
    if (g.sancak) assert.ok(existsSync(join(OYUN_KOK, `varlik/simge/sancak.${g.sancak}.svg`)), `${id}: sancak`);
    if (g.madalyon) {
      assert.ok(existsSync(join(OYUN_KOK, g.madalyon)), `${id}: madalyon`);
      // PARTİ 13 ve 17 tahttaki hükümdar minyatürü (PR #392, #404): sarıklı, taçlı ya da inci çemberli.
      const ad = g.madalyon.split("/").pop().replace(".webp", "");
      assert.ok(/^minyatur\.tahtta\.[123]\.png$/.test(madalyon[ad]?.kaynak ?? ""), `${id}: madalyon kaynağı`);
      assert.equal(madalyon[ad].cikti.dosya, g.madalyon);
      assert.equal(statSync(join(OYUN_KOK, g.madalyon)).size, madalyon[ad].cikti.bayt);
    }
    if (g.baskent) assert.ok(g.baskent.nokta[0] > gx && g.baskent.nokta[0] < gx + gw && g.baskent.nokta[1] > gy && g.baskent.nokta[1] < gy + gh, `${id}: başkent`);
  }
  assert.deepEqual(Object.keys(V3.sanat.ilMoment).sort(), Object.keys(V3.iller).sort());
  for (const m of Object.values(V3.sanat.ilMoment)) assert.ok(m.length === 6 && m[0] > 0);
});

test("harita yazısı: Fondamento'dan WOFF2 (ayrılmış ad taşınmaz), OFL yanında, Türkçe ve Lehçe harfler var", () => {
  const YAZI = join(OYUN_KOK, "varlik/yazi/harita");
  const ham = readFileSync(join(YAZI, "fetret-harita.woff2"));
  // scripts/fetret-harita-yazi-uret.py çıktısı (google/fonts@ea38d571 ofl/fondamento; fontTools 4.69.1, brotli 1.2.1).
  assert.equal(createHash("sha256").update(ham).digest("hex"), "adad3228d4dc9d4cc4f72f5c84a5938114963a9603937657f1b9a1e0734cd786");
  // OFL.txt kaynaktakiyle bayt bayt aynı; ayrılmış ad "Fondamento".
  const ofl = readFileSync(join(YAZI, "OFL.txt"));
  assert.equal(createHash("sha256").update(ofl).digest("hex"), "382232d1add5623ba5b06394afa071f4eeecccb6d2b2bd02cfecff4a8a45065a");
  assert.match(ofl.toString("utf8"), /Reserved Font Names "Fondamento"/);
  const tablo = woff2Tablolari(ham);
  const kodlar = cmapKodlari(tablo.cmap);
  const eksik = [..."ğĞıİşŞçÇöÖüÜâÂîÎûÛąĄćĆęĘłŁńŃóÓśŚźŹżŻ–—‘’“”„…·×%«»0123456789"].filter((c) => !kodlar.has(c.codePointAt(0)));
  assert.deepEqual(eksik, []);
  // OFL koşul 3: biçimi değişen sürüm ayrılmış adı birincil ad olarak taşımaz; telif bildirimi ve lisans kalır.
  for (const id of [1, 4, 6, 16]) assert.doesNotMatch(adKaydi(tablo.name, id) ?? "", /fondamento/i, `ad kaydı ${id}`);
  assert.equal(adKaydi(tablo.name, 1), "Fetret Harita");
  assert.match(adKaydi(tablo.name, 0) ?? "", /Astigmatic[\s\S]*Reserved\s+Font Name "Fondamento"/);
  assert.match(adKaydi(tablo.name, 13) ?? "", /SIL Open Font License/);
  // Klasörde yalnız bu iki dosya; biçem yalnız WOFF2'yi gösterir; font-display: swap; dış adres yok.
  assert.deepEqual(readdirSync(YAZI).sort(), ["OFL.txt", "fetret-harita.woff2"]);
  const css = readFileSync(join(OYUN_KOK, "arayuz/harita-v3.css"), "utf8");
  const yuzler = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1]);
  assert.equal(yuzler.length, 1);
  assert.match(yuzler[0], /font-family: "Fetret Harita"/);
  assert.match(yuzler[0], /src: url\("\.\.\/varlik\/yazi\/harita\/fetret-harita\.woff2"\) format\("woff2"\)/);
  assert.match(yuzler[0], /font-display: swap/);
  // Yorumlar kaynak yazıyı anabilir; hiçbir bildirim ayrılmış adı yazı ailesi olarak kullanmaz.
  assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ""), /Fondamento/i);
  assert.doesNotMatch(css.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, ""), /https?:\/\//);
});

test("boyut: sıkıştırılmış harita verisi < 300 KB (BRIEF §11.4)", () => {
  const ham = readFileSync(join(OYUN_KOK, "veri/harita-v3.json"));
  assert.ok(gzipSync(ham, { level: 9 }).length < 300_000, `${gzipSync(ham).length} bayt`);
});
